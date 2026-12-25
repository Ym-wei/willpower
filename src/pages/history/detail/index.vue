<template>
  <view class="wrapper" :style="[themeVarsRef]">
    <common-nav-bar title="训练详情" />

    <view v-if="error" class="notice">
      <text class="notice__text">{{ error }}</text>
    </view>

    <scroll-view class="body" scroll-y :show-scrollbar="false">
      <view v-for="(train, index) in trains" :key="train.id || index" class="train">
        <view class="train__head">
          <text class="train__title">{{ train.title || '训练' }}</text>
        </view>

        <view class="stats">
          <view class="stat">
            <text class="stat__value">{{ train.calorie ? `${train.calorie}大卡` : '--' }}</text>
            <text class="stat__label">热量消耗</text>
          </view>
          <view class="stat">
            <text class="stat__value">{{ train.volume ? `${train.volume}kg` : '--' }}</text>
            <text class="stat__label">容量</text>
          </view>
          <view class="stat">
            <text class="stat__value">{{ durationText(train) }}</text>
            <text class="stat__label">{{ timeRange(train) }}</text>
          </view>
          <view class="stat">
            <text class="stat__value">{{ dayText }}</text>
            <text class="stat__label">{{ yearText }}</text>
          </view>
        </view>

        <view v-for="movement in train.movements" :key="movement.key" class="move">
          <view class="move__head">
            <view class="move__thumb" :class="{ 'move__thumb--none': !thumbOf(movement) }">
              <image
                v-if="thumbOf(movement)"
                class="move__img"
                :src="srcOf(thumbOf(movement))"
                mode="aspectFit"
                lazy-load
              />
              <text v-else class="move__initial">{{ movement.name.slice(0, 1) }}</text>
            </view>
            <text class="move__name">{{ movement.name }}</text>
          </view>
          <view v-if="movement.sets.length" class="sets">
            <view v-for="(set, setIndex) in movement.sets" :key="setIndex" class="set">
              <text class="set__index">{{ setIndex + 1 }}</text>
              <text class="set__value">{{ fmtSet(set, movement.unit) }}</text>
            </view>
          </view>
          <text v-else class="move__none">{{ movement.cardio ? '按时间记录，无组数明细' : '未记录组数' }}</text>
        </view>

        <view v-if="train.note" class="train__note">
          <text class="train__note-label">备注</text>
          <text class="train__note-text">{{ train.note }}</text>
        </view>
      </view>

      <view v-if="!trains.length && !error" class="empty">
        <text class="empty__text">当天没有训练记录</text>
      </view>

      <view class="footer" />
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { EXERCISES, themeVarsRef } from '@/shared'
import { assetSrc, scanCachedAssets } from '@/shared/utils/xunjiAsset'
import { loadHistory, type HistorySet, type HistoryTrain } from '@/shared/utils/historySource'

const date = ref('')
const trains = ref<HistoryTrain[]>([])
const error = ref('')
/** 缓存扫描完成后自增，触发缩略图地址重算 */
const cachedTick = ref(0)

/** 动作名 -> 动作库动图，用于详情页缩略图（数据里没绑定时兜底按名称匹配） */
const fileMap = new Map(EXERCISES.map((item) => [item.name, item.file]))
const fileOf = (name: string) => fileMap.get(name) || ''

/** 优先用数据里绑定好的动图路径 */
const thumbOf = (movement: { name: string; file?: string }) => movement.file || fileOf(movement.name)

const srcOf = (file: string) => {
  void cachedTick.value
  return file ? assetSrc(file) : ''
}

const dayText = computed(() => {
  const [, month, day] = date.value.split('-')
  return `${Number(month)}月${Number(day)}日`
})

const yearText = computed(() => date.value.slice(0, 4))

const pad = (value: number) => String(value).padStart(2, '0')

const durationText = (train: HistoryTrain) => {
  if (!train.duration) return '--'
  const minutes = Math.round(train.duration / 60)
  if (minutes >= 1) return `${minutes}分钟`
  return `${train.duration}秒`
}

const timeRange = (train: HistoryTrain) => {
  if (!train.start) return dayText.value
  const start = new Date(train.start)
  const end = train.end ? new Date(train.end) : null
  return `${pad(start.getHours())}:${pad(start.getMinutes())}${
    end ? `~${pad(end.getHours())}:${pad(end.getMinutes())}` : ''
  }`
}

const fmtSet = (set: HistorySet, unit: string) => {
  if (set.w) return `${set.w} ${unit} × ${set.r}`
  if (set.r) return `${set.r} 次`
  if (set.tl) return set.tl
  return '--'
}

onLoad(async (options) => {
  date.value = String(options?.date || '')
  try {
    const data = await loadHistory()
    trains.value = data.trains.filter((train) => train.date === date.value)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '历史数据加载失败'
  }
  await scanCachedAssets()
  cachedTick.value++
})
</script>

<style lang="scss" scoped>
.wrapper {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: $color-bg;
  box-sizing: border-box;
}

.body {
  flex: 1;
  min-height: 0;
}

.notice {
  flex-shrink: 0;
  margin: 0 24rpx 12rpx;
  padding: 16rpx 22rpx;
  border-radius: $smallRadius;
  background: rgba(255, 159, 67, 0.12);
  border: 1rpx solid rgba(255, 159, 67, 0.3);

  &__text {
    font-size: 22rpx;
    color: $text-secondary;
  }
}

.train {
  padding: 24rpx 28rpx 8rpx;
  background: $color-bg;

  & + & {
    border-top: 16rpx solid $color-surface-soft;
  }

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__title {
    font-size: 38rpx;
    font-weight: 600;
    color: $text-title;
    line-height: 1.3;
  }

  &__note {
    display: flex;
    margin: 20rpx 0 12rpx;
    padding-top: 16rpx;
    border-top: 1rpx dashed $color-border;
  }

  &__note-label {
    flex-shrink: 0;
    margin-right: 12rpx;
    font-size: 21rpx;
    color: $text-weak;
  }

  &__note-text {
    flex: 1;
    font-size: 22rpx;
    color: $text-secondary;
    line-height: 1.5;
  }
}

.stats {
  display: flex;
  margin: 20rpx 0 8rpx;
}

.stat {
  flex: 1;

  &__value {
    display: block;
    font-size: 30rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__label {
    display: block;
    margin-top: 6rpx;
    font-size: 20rpx;
    color: $text-muted;
  }
}

.move {
  padding: 24rpx 0;
  border-bottom: 1rpx solid $color-border;

  &:last-child {
    border-bottom: none;
  }

  &__head {
    display: flex;
    align-items: center;
  }

  &__thumb {
    width: 72rpx;
    height: 72rpx;
    margin-right: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 10rpx;
    background: #ffffff;
    overflow: hidden;

    &--none {
      background: $color-surface-soft;
      border: 1rpx solid $color-border;
    }
  }

  &__img {
    width: 68rpx;
    height: 68rpx;
  }

  &__initial {
    font-size: 28rpx;
    color: $text-weak;
  }

  &__name {
    flex: 1;
    font-size: 30rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__none {
    display: block;
    margin-top: 12rpx;
    font-size: 22rpx;
    color: $text-weak;
  }
}

.sets {
  margin-top: 12rpx;
  padding-left: 88rpx;
}

.set {
  display: flex;
  align-items: center;
  height: 52rpx;

  &__index {
    width: 60rpx;
    text-align: right;
    font-size: 22rpx;
    color: $text-weak;
  }

  &__value {
    flex: 1;
    margin-left: 28rpx;
    font-size: 26rpx;
    color: $text-muted;
  }
}

.empty {
  padding: 120rpx 0;
  text-align: center;

  &__text {
    font-size: 24rpx;
    color: $text-weak;
  }
}

.footer {
  height: 60rpx;
}
</style>
