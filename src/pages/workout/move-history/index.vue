<template>
  <view class="page">
    <view :style="{ height: `${statusBarHeight}px` }" />

    <view class="nav">
      <view class="nav__back" @click="goBack">
        <view class="nav__back-icon" />
      </view>
      <view class="nav__main">
        <view class="nav__title-row">
          <text class="nav__title">{{ movement.name || '动作历史' }}</text>
          <text class="nav__badge">动作历史</text>
        </view>
        <view v-if="tags.length" class="nav__tags">
          <text
            v-for="(tag, ti) in tags"
            :key="ti"
            class="nav__tag"
            :class="tag.tone ? `nav__tag--${tag.tone}` : ''"
          >{{ tag.text }}</text>
        </view>
      </view>
    </view>

    <scroll-view class="body" scroll-y :show-scrollbar="false">
      <view v-if="summary.count" class="summary">
        <view class="summary__item">
          <text class="summary__value">{{ summary.count }}</text>
          <text class="summary__label">训练次数</text>
        </view>
        <view class="summary__item">
          <text class="summary__value">{{ summary.bestValue }}</text>
          <text class="summary__label">{{ summary.bestLabel }}</text>
        </view>
        <view class="summary__item">
          <text class="summary__value">{{ summary.totalValue }}</text>
          <text class="summary__label">{{ summary.totalLabel }}</text>
        </view>
      </view>

      <view v-if="loading" class="state">
        <text class="state__desc">正在加载历史记录…</text>
      </view>

      <template v-else>
        <view v-for="rec in records" :key="rec.id" class="card">
          <view class="card__head">
            <view class="card__left">
              <text class="card__date">{{ rec.dateText }}</text>
              <text class="card__title">{{ rec.title || '训练' }}</text>
            </view>
            <text class="card__extra">{{ rec.extraText }}</text>
          </view>
          <view class="card__sets">
            <view
              v-for="(set, si) in rec.sets"
              :key="si"
              class="set"
              :class="{ 'set--warm': set.warm, 'set--undone': set.undone }"
            >
              <text class="set__no">{{ set.warm ? '热' : set.no }}</text>
              <text class="set__text">{{ set.text }}</text>
            </view>
          </view>
        </view>

        <view v-if="!records.length" class="state state--empty">
          <view class="state__icon">
            <view class="state__icon-bar state__icon-bar--1" />
            <view class="state__icon-bar state__icon-bar--2" />
            <view class="state__icon-bar state__icon-bar--3" />
          </view>
          <text class="state__title">还没有动作历史</text>
          <text class="state__desc">完成训练后，这里会显示该动作的历次记录</text>
        </view>
      </template>

      <view class="tail" />
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad, onUnload } from '@dcloudio/uni-app'
import { getCatalogTagsOf } from '@/shared/utils/catalogView'
import type { MovementKind } from '@/shared/constant/officialMovementType'
import { getCachedHistory, loadHistory, type HistoryData } from '@/shared/utils/historySource'
import { buildMoveHistory, type MoveHistoryQuery, type MoveHistoryRecordView, type MoveHistorySummary } from '@/shared/utils/moveHistory'

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0

const movement = ref<MoveHistoryQuery>({ key: '', name: '', unit: '', kind: 'weight' })
const loading = ref(false)
const records = ref<MoveHistoryRecordView[]>([])
const summary = ref<MoveHistorySummary>({
  count: 0,
  bestLabel: '最高重量',
  bestValue: '--',
  totalLabel: '累计容量',
  totalValue: '--',
})

let alive = true
let requestSeq = 0

const tags = ref<{ text: string; tone?: string }[]>([])

const buildTags = (query: MoveHistoryQuery) => {
  const info = getCatalogTagsOf(query.key)
  const kind = query.kind
  const list: { text: string; tone?: string }[] = []
  if (info.part) list.push({ text: info.part, tone: 'part' })
  else if (kind === 'cardio') list.push({ text: '全身', tone: 'part' })
  if (info.sub && info.sub !== info.part) list.push({ text: info.sub })
  if (info.equip) list.push({ text: info.equip })
  list.push(
    kind === 'cardio'
      ? { text: '有氧', tone: 'cardio' }
      : kind === 'record'
        ? { text: '计时', tone: 'record' }
        : { text: '力量' }
  )
  if (query.unit) list.push({ text: query.unit })
  return list
}

const apply = (query: MoveHistoryQuery, data: HistoryData | null) => {
  const built = buildMoveHistory(query, data)
  records.value = built.records
  summary.value = built.summary
}

const loadData = async (query: MoveHistoryQuery) => {
  const seq = ++requestSeq
  const cached = getCachedHistory()
  if (cached) {
    loading.value = false
    apply(query, cached)
    return
  }
  loading.value = true
  try {
    const data = await loadHistory()
    if (!alive || seq !== requestSeq) return
    apply(query, data)
  } catch {
    if (!alive || seq !== requestSeq) return
    apply(query, null)
  }
  if (alive && seq === requestSeq) loading.value = false
}

const decode = (value: unknown) => {
  const raw = String(value || '')
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}

onLoad((options) => {
  const query: MoveHistoryQuery = {
    key: decode(options?.key),
    name: decode(options?.name),
    unit: decode(options?.unit),
    kind: (['weight', 'cardio', 'record'].includes(String(options?.kind || ''))
      ? String(options?.kind)
      : 'weight') as MovementKind,
  }
  movement.value = query
  tags.value = buildTags(query)
  uni.setNavigationBarTitle({ title: query.name ? `${query.name} · 动作历史` : '动作历史' })
  void loadData(query)
})

onUnload(() => {
  alive = false
  requestSeq++
})

const goBack = () => {
  // eslint-disable-next-line no-undef
  if (getCurrentPages().length > 1) uni.navigateBack()
  else uni.redirectTo({ url: '/pages/template/index' })
}
</script>

<style lang="scss" scoped>
$commonPadding: 24rpx;

.page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: linear-gradient(180deg, #f7fafd 0%, #f4f6f9 300rpx, #f4f6f9 100%);
  box-sizing: border-box;
}

.nav {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding: 18rpx $commonPadding 24rpx;

  &__back {
    width: 68rpx;
    height: 68rpx;
    flex-shrink: 0;
    margin-right: 20rpx;
    border-radius: 50%;
    background: #ffffff;
    border: 1rpx solid rgba(15, 23, 42, 0.045);
    box-shadow: 0 6rpx 18rpx rgba(15, 23, 42, 0.055);
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;

    &:active {
      background: #f2f4f8;
      transform: scale(0.96);
    }
  }

  &__back-icon {
    width: 16rpx;
    height: 16rpx;
    margin-left: 6rpx;
    border-left: 4rpx solid #3a3d45;
    border-bottom: 4rpx solid #3a3d45;
    transform: rotate(45deg);
  }

  &__main {
    flex: 1;
    min-width: 0;
  }

  &__title-row {
    display: flex;
    align-items: center;
    min-width: 0;
  }

  &__title {
    font-size: 38rpx;
    font-weight: 600;
    color: #1c1c1e;
    letter-spacing: 0.2rpx;
    line-height: 1.3;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__badge {
    flex-shrink: 0;
    margin-left: 14rpx;
    padding: 4rpx 14rpx;
    border-radius: 999rpx;
    background: #e8f2ff;
    color: #3b82f6;
    font-size: 20rpx;
    font-weight: 500;
    line-height: 1.4;
  }

  &__tags {
    display: flex;
    flex-wrap: wrap;
    margin-top: 10rpx;
    gap: 8rpx;
  }

  &__tag {
    padding: 3rpx 12rpx;
    border-radius: 999rpx;
    background: rgba(15, 23, 42, 0.045);
    color: #7a7f89;
    font-size: 20rpx;
    line-height: 1.45;

    &--part {
      background: #e8f2ff;
      color: #3b82f6;
    }

    &--cardio {
      background: #e9f7ef;
      color: #3b9a68;
    }

    &--record {
      background: #fff4e5;
      color: #d4882a;
    }
  }
}

.body {
  flex: 1;
  min-height: 0;
  padding: 0 $commonPadding;
  box-sizing: border-box;
}

.summary {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
  padding: 26rpx 0;
  border-radius: 28rpx;
  background: #ffffff;
  border: 1rpx solid rgba(15, 23, 42, 0.035);
  box-shadow:
    0 2rpx 4rpx rgba(15, 23, 42, 0.02),
    0 10rpx 26rpx rgba(15, 23, 42, 0.045);

  &__item {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0 10rpx;
    box-sizing: border-box;
    border-right: 1rpx solid #eef0f4;

    &:last-child {
      border-right: none;
    }
  }

  &__value {
    max-width: 100%;
    font-size: 32rpx;
    font-weight: 600;
    color: #1c1c1e;
    line-height: 1.3;
    font-variant-numeric: tabular-nums;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__label {
    margin-top: 6rpx;
    font-size: 21rpx;
    color: #9298a3;
    letter-spacing: 0.2rpx;
  }
}

.card {
  padding: 24rpx;
  margin-bottom: 16rpx;
  border-radius: 28rpx;
  background: #ffffff;
  border: 1rpx solid rgba(15, 23, 42, 0.035);
  box-shadow:
    0 2rpx 4rpx rgba(15, 23, 42, 0.02),
    0 10rpx 24rpx rgba(15, 23, 42, 0.04);

  &__head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 18rpx;
  }

  &__left {
    flex: 1;
    min-width: 0;
  }

  &__date {
    display: block;
    font-size: 28rpx;
    font-weight: 600;
    color: #1c1c1e;
    line-height: 1.35;
    font-variant-numeric: tabular-nums;
  }

  &__title {
    display: block;
    margin-top: 5rpx;
    font-size: 22rpx;
    color: #9298a3;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__extra {
    flex-shrink: 0;
    margin-left: 16rpx;
    padding-top: 2rpx;
    font-size: 23rpx;
    color: #6d7685;
    font-variant-numeric: tabular-nums;
  }

  &__sets {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10rpx;
  }
}

.set {
  display: flex;
  align-items: center;
  min-height: 56rpx;
  padding: 0 14rpx;
  border-radius: 14rpx;
  background: #f5f7fa;
  box-sizing: border-box;

  &__no {
    width: 32rpx;
    flex-shrink: 0;
    font-size: 20rpx;
    color: #9aa1ad;
    font-variant-numeric: tabular-nums;
  }

  &__text {
    flex: 1;
    min-width: 0;
    font-size: 24rpx;
    color: #3b4049;
    line-height: 1.35;
    font-variant-numeric: tabular-nums;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &--warm {
    background: #fff7ec;

    .set__no {
      color: #e39a36;
    }
  }

  &--undone {
    opacity: 0.46;
  }
}

.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 40rpx 60rpx;
  text-align: center;

  &--empty {
    margin-top: 24rpx;
    padding: 88rpx 40rpx 96rpx;
    border-radius: 28rpx;
    background: #ffffff;
    border: 1rpx solid rgba(15, 23, 42, 0.035);
    box-shadow: 0 10rpx 24rpx rgba(15, 23, 42, 0.035);
  }

  &__icon {
    width: 96rpx;
    height: 96rpx;
    margin-bottom: 28rpx;
    border-radius: 28rpx;
    background: #f2f6fc;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    padding-bottom: 24rpx;
    gap: 10rpx;
    box-sizing: border-box;
  }

  &__icon-bar {
    width: 10rpx;
    border-radius: 999rpx;
    background: #c5d6ee;

    &--1 {
      height: 22rpx;
    }

    &--2 {
      height: 36rpx;
    }

    &--3 {
      height: 28rpx;
    }
  }

  &__title {
    font-size: 30rpx;
    font-weight: 500;
    color: #5e6673;
  }

  &__desc {
    margin-top: 12rpx;
    font-size: 24rpx;
    line-height: 1.6;
    color: #9aa1ad;
  }
}

.tail {
  height: 60rpx;
}
</style>
