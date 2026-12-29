<template>
  <view class="page">
    <view :style="{ height: `${statusBarHeight}px` }" />

    <!-- 顶部：关闭 / 多条圆点 / 存为模版 -->
    <view class="topbar">
      <view class="topbar__close" @click="goBack"><text>✕</text></view>
      <view class="topbar__dots">
        <view
          v-for="(item, idx) in list"
          :key="item.id || idx"
          class="topbar__dot"
          :class="{ 'topbar__dot--on': idx === current }"
          @click="current = idx"
        />
      </view>
      <view class="topbar__save" @click="saveAsTemplate"><text>存为模版</text></view>
    </view>

    <scroll-view
      v-if="train"
      class="body"
      scroll-y
      :show-scrollbar="false"
      @touchstart="onTouchStart"
      @touchend="onTouchEnd"
    >
      <!-- 标题 + 设置颜色 -->
      <view class="title-row">
        <text class="title-row__title">{{ train.title || '训练' }}</text>
        <view class="title-row__color" @click="colorOpen = true"><text>设置颜色</text></view>
      </view>

      <!-- 四格统计 -->
      <view class="stats">
        <view v-for="(item, idx) in stats" :key="idx" class="stat">
          <text class="stat__value">{{ item.value }}</text>
          <text class="stat__label">{{ item.label }}</text>
        </view>
      </view>

      <!-- 动作明细 -->
      <view v-for="(movement, mi) in train.movements" :key="movement.key + '-' + mi" class="move">
        <view class="move__head">
          <view class="move__thumb">
            <image v-if="srcOf(movement)" class="move__img" :src="srcOf(movement)" mode="aspectFit" lazy-load />
            <text v-else class="move__initial">{{ movement.name.slice(0, 1) }}</text>
          </view>
          <text class="move__name">{{ movement.name }}</text>
        </view>

        <view v-if="movement.sets.length" class="move__sets">
          <view v-for="(set, si) in movement.sets" :key="si" class="setrow">
            <text class="setrow__index">{{ si + 1 }}{{ set.warm ? '(热)' : '' }}</text>
            <template v-if="kindOf(movement) === 'weight'">
              <text class="setrow__val">{{ set.w || 0 }} {{ movement.unit || 'kg' }} × {{ set.r || 0 }}</text>
            </template>
            <template v-else-if="kindOf(movement) === 'record' || isTimeOnlySet(set)">
              <text class="setrow__time setrow__time--main">用时 {{ timeTextOf(set) || '未填' }}</text>
            </template>
            <template v-else>
              <text v-if="cardioMetricOf(set)" class="setrow__val">{{ cardioMetricOf(set) }}</text>
              <text v-if="cardioMetricOf(set)" class="setrow__unit">{{ movement.unit || 'km' }}</text>
              <text v-if="timeTextOf(set)" class="setrow__time">用时 {{ timeTextOf(set) }}</text>
            </template>
            <text v-if="set.note" class="setrow__note">{{ set.note }}</text>
          </view>
        </view>
        <text v-else class="move__none">{{ emptyTextOf(movement) }}</text>
      </view>

      <!-- 心得 -->
      <view v-if="train.note" class="train-note">
        <text class="train-note__label">心得</text>
        <text class="train-note__text">{{ train.note }}</text>
      </view>

      <view v-if="error" class="notice"><text class="notice__text">{{ error }}</text></view>
      <view class="tail" />
    </scroll-view>

    <view v-else class="empty">
      <text class="empty__text">{{ error || '当天没有训练记录' }}</text>
    </view>

    <!-- 底部按钮栏 -->
    <view v-if="train" class="bar">
      <view class="bar__btn bar__btn--primary" @click="editData"><text>编辑数据</text></view>
      <view class="bar__btn" @click="copyToday"><text>复制到今天</text></view>
      <picker class="bar__picker" mode="date" :value="train.date" @change="onCopyToDate">
        <view class="bar__btn bar__btn--full"><text>复制到</text></view>
      </picker>
      <view class="bar__btn" @click="moreOpen = true"><text>更多</text></view>
    </view>

    <!-- 更多菜单 -->
    <view v-if="moreOpen && train" class="more-mask" @click="moreOpen = false">
      <view class="more-panel" @click.stop>
        <view class="more-item" @click="runMore('share')">
          <text class="more-item__ico">📤</text><text class="more-item__label">生成分享图</text>
        </view>
        <view class="more-item" @click="runMore('checkAll')">
          <text class="more-item__ico">✔️</text><text class="more-item__label">一键打勾</text>
        </view>
        <picker class="more-picker" mode="date" :value="train.date" @change="onMoveDate">
          <view class="more-item more-item--picker">
            <text class="more-item__ico">📅</text><text class="more-item__label">移动到某天</text>
          </view>
        </picker>
        <view class="more-item" @click="runMore('note')">
          <text class="more-item__ico">📝</text><text class="more-item__label">编辑心得</text>
        </view>
        <view class="more-item" @click="runMore('import')">
          <text class="more-item__ico">📥</text><text class="more-item__label">导入个人模版</text>
        </view>
        <view class="more-item" @click="runMore('addStrength')">
          <text class="more-item__ico">➕</text><text class="more-item__label">新增力量训练</text>
        </view>
        <view class="more-item" @click="runMore('addCardio')">
          <text class="more-item__ico">➕</text><text class="more-item__label">新增有氧训练</text>
        </view>
        <view class="more-item" @click="runMore('addRest')">
          <text class="more-item__ico">➕</text><text class="more-item__label">新增休息日</text>
        </view>
        <view class="more-item more-item--danger" @click="runMore('delete')">
          <text class="more-item__ico">✖️</text><text class="more-item__label">删除</text>
        </view>
      </view>
    </view>

    <!-- 设置颜色 -->
    <view v-if="colorOpen" class="sheet-mask" @click="colorOpen = false">
      <view class="color-sheet" @click.stop>
        <view class="color-sheet__head">
          <text class="color-sheet__title">设置颜色</text>
          <view class="color-sheet__clear" @click="setColor('')"><text>清空颜色</text></view>
        </view>
        <view class="color-sheet__grid">
          <view
            v-for="value in PALETTE"
            :key="value"
            class="color-sheet__dot"
            :class="{ 'color-sheet__dot--on': train.color === value }"
            :style="{ background: value }"
            @click="setColor(value)"
          />
        </view>
        <text class="color-sheet__hint">颜色会显示在历史日历的训练色块上</text>
      </view>
    </view>

    <!-- 编辑心得 -->
    <view v-if="noteOpen" class="note-mask">
      <view class="note-card">
        <text class="note-card__title">编辑心得</text>
        <textarea
          v-model="noteDraft"
          class="note-card__input"
          placeholder="写点今天的感悟或注意事项"
          placeholder-class="note-card__ph"
          :maxlength="-1"
        />
        <view class="note-card__actions">
          <view class="note-card__btn" @click="noteOpen = false"><text>取消</text></view>
          <view class="note-card__btn note-card__btn--primary" @click="saveNote"><text>保存</text></view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import { getExerciseMedia } from '@/shared/utils/exerciseMedia'
import { scanCachedAssets } from '@/shared/utils/xunjiAsset'
import { resolveMovementKind } from '@/shared/constant/officialMovementType'
import {
  copyTrainToDate,
  deleteLocalTrain,
  getCachedHistory,
  loadHistory,
  upsertLocalTrain,
  type HistoryMovement,
  type HistorySet,
  type HistoryTrain,
} from '@/shared/utils/historySource'
import { saveTemplate } from '@/shared/utils/templateStore'
import {
  formatDuration,
  formatVolume,
  getActiveSession,
  trainToTemplate,
} from '@/shared/utils/workoutSession'

const PALETTE = [
  '#e7fca8',
  '#a4ebeb',
  '#96ace2',
  '#fdc5b2',
  '#fcb3b7',
  '#cbb1f0',
  '#4c8bf5',
  '#f6c344',
  '#f97316',
  '#ef4444',
  '#22c55e',
  '#111111',
]

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0

const date = ref('')
const focusId = ref('')
const list = ref<HistoryTrain[]>([])
const current = ref(0)
const error = ref('')
const cachedTick = ref(0)

const moreOpen = ref(false)
const colorOpen = ref(false)
const noteOpen = ref(false)
const noteDraft = ref('')

const train = computed<HistoryTrain | null>(() => list.value[current.value] || null)

const pad = (value: number) => String(value).padStart(2, '0')

const todayKey = () => {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

const labelOfDate = (value: string) => {
  const [, month, day] = value.split('-')
  return `${Number(month)}月${Number(day)}日`
}

const cleanTime = (tl: string) => {
  const raw = String(tl || '').trim()
  if (/^\d+(\.\d+)?s?$/i.test(raw)) return formatDuration(parseInt(raw, 10) || 0)
  return raw.replace(/s$/i, '')
}

/** 兼容 tl（如 120s）、time（秒）与 trained_seconds（秒）三种计时字段 */
const timeTextOf = (set: HistorySet) => {
  const raw = String((set as HistorySet & { tl?: string | number }).tl ?? '').trim()
  if (raw) return cleanTime(raw)
  const rawSeconds = (set as HistorySet & { time?: number; trained_seconds?: number }).trained_seconds
    ?? (set as HistorySet & { time?: number }).time
  const seconds = Number(rawSeconds)
  return Number.isFinite(seconds) && seconds > 0 ? formatDuration(seconds) : ''
}

/** 有氧主指标（距离 / 次数 / 楼层）；为 0 时表示只记录了时间 */
const cardioMetricOf = (set: HistorySet) => {
  const w = Number(set.w || 0)
  const r = Number(set.r || 0)
  const value = w > 0 ? w : r > 0 ? r : 0
  if (!value) return ''
  return Number.isInteger(value) ? String(value) : String(Math.round(value * 100) / 100)
}

/** 这一组是否只有时间（例如动感单车只记用时、平板支撑计时） */
const isTimeOnlySet = (set: HistorySet) => {
  const w = Number(set.w || 0)
  const r = Number(set.r || 0)
  return w <= 0 && r <= 0 && !!timeTextOf(set)
}

/** 历史动作与官方目录共用 key，直接取精确官方素材；未知动作按组数据类型兜底识别计时 */
const kindOf = (movement: HistoryMovement) => {
  const kind = resolveMovementKind({ key: movement.key, exetype: movement.exetype, cardio: movement.cardio })
  if (kind !== 'weight') return kind
  const sets = movement.sets || []
  if (sets.length && sets.every((set) => isTimeOnlySet(set))) return 'record'
  return 'weight'
}

const emptyTextOf = (movement: HistoryMovement) => {
  const kind = kindOf(movement)
  if (kind === 'weight') return '未记录组数'
  return kind === 'record' ? '按时间记录，无组数明细' : '有氧记录，无组数明细'
}

const srcOf = (movement: { key?: string }) => {
  void cachedTick.value
  return getExerciseMedia(movement.key).image
}

const dayText = computed(() => {
  const t = train.value
  const source = t?.date || date.value
  if (!source) return ''
  const [, month, day] = source.split('-')
  return `${Number(month)}月${Number(day)}日`
})

const yearText = computed(() => (train.value?.date || date.value || '').slice(0, 4))

const timeRange = (t: HistoryTrain) => {
  if (!t.start) return ''
  const start = new Date(t.start)
  if (!t.end) return `${pad(start.getHours())}:${pad(start.getMinutes())}`
  const end = new Date(t.end)
  return `${pad(start.getHours())}:${pad(start.getMinutes())}~${pad(end.getHours())}:${pad(end.getMinutes())}`
}

const stats = computed(() => {
  const t = train.value
  if (!t) return []
  const items: Array<{ value: string; label: string }> = []
  if (t.calorie) items.push({ value: `${Math.round(t.calorie)}大卡`, label: '热量消耗' })
  if ((t.volume || 0) > 0) items.push({ value: `${formatVolume(t.volume || 0)}kg`, label: '容量' })
  const seconds = Math.round(t.duration || 0)
  const range = timeRange(t)
  if (seconds >= 60) items.push({ value: `${Math.round(seconds / 60)}分钟`, label: range || '训练时长' })
  else if (seconds > 0) items.push({ value: `${seconds}秒`, label: range || '训练时长' })
  else if (range) items.push({ value: range, label: '' })
  items.push({ value: dayText.value, label: yearText.value })
  return items
})

/** ===== 数据加载 ===== */
const loadTrains = () => {
  const trains = getCachedHistory()?.trains || []
  if (focusId.value) {
    const found = trains.find((item) => item.id === focusId.value)
    if (found) {
      date.value = found.date
      const index = trains.filter((item) => item.date === date.value).findIndex((item) => item.id === focusId.value)
      if (index >= 0) current.value = index
      focusId.value = ''
    }
  }
  list.value = trains
    .filter((item) => item.date === date.value)
    .slice()
    .sort((a, b) => (a.start || 0) - (b.start || 0))
  if (current.value >= list.value.length) current.value = Math.max(0, list.value.length - 1)
}

const patchTrain = (next: HistoryTrain) => {
  upsertLocalTrain(next)
  loadTrains()
}

/** ===== 顶部操作 ===== */
const goBack = () => {
  // eslint-disable-next-line no-undef
  if (getCurrentPages().length > 1) uni.navigateBack()
  else uni.reLaunch({ url: '/pages/history/index' })
}

const saveAsTemplate = () => {
  const t = train.value
  if (!t) return
  const tpl = trainToTemplate(t, String(Date.now()), t.title || '训练模版')
  saveTemplate(tpl)
  uni.showToast({ title: '已存为个人模版', icon: 'none' })
}

/** ===== 底部栏操作 ===== */
const editData = () => {
  const t = train.value
  if (!t) return
  if (getActiveSession()) {
    uni.showToast({ title: '每次只能启动一个训练', icon: 'none' })
    return
  }
  uni.navigateTo({ url: `/pages/workout/index?editTrainId=${t.id}` })
}

const copyToday = () => {
  const t = train.value
  if (!t) return
  const copy = copyTrainToDate(t, todayKey())
  upsertLocalTrain(copy)
  uni.showToast({ title: '已复制到今天', icon: 'none' })
  loadTrains()
}

const onCopyToDate = (event: any) => {
  const t = train.value
  const target = String(event?.detail?.value || '')
  if (!t || !target) return
  const copy = copyTrainToDate(t, target)
  upsertLocalTrain(copy)
  uni.showToast({ title: `已复制到${labelOfDate(target)}`, icon: 'none' })
  loadTrains()
}

/** ===== 更多菜单 ===== */
const runMore = (key: string) => {
  moreOpen.value = false
  const t = train.value
  if (!t) return
  if (key === 'share') {
    uni.showToast({ title: '「生成分享图」暂未开放', icon: 'none' })
    return
  }
  if (key === 'checkAll') {
    uni.showToast({ title: '所有组都已完成', icon: 'none' })
    return
  }
  if (key === 'note') {
    noteDraft.value = t.note || ''
    noteOpen.value = true
    return
  }
  if (key === 'import') {
    saveAsTemplate()
    return
  }
  if (key === 'addStrength' || key === 'addCardio' || key === 'addRest') {
    const label = key === 'addStrength' ? '新增力量训练' : key === 'addCardio' ? '新增有氧训练' : '新增休息日'
    uni.showToast({ title: `「${label}」暂未开放`, icon: 'none' })
    return
  }
  if (key === 'delete') {
    uni.showModal({
      title: '删除训练',
      content: '删除后不可恢复，确定删除这条训练记录吗？',
      confirmText: '删除',
      confirmColor: '#ff3b30',
      success: (res) => {
        if (!res.confirm) return
        deleteLocalTrain(t.id)
        uni.showToast({ title: '已删除', icon: 'none' })
        setTimeout(goBack, 350)
      },
    })
  }
}

const onMoveDate = (event: any) => {
  const t = train.value
  const target = String(event?.detail?.value || '')
  moreOpen.value = false
  if (!t || !target || target === t.date) return
  patchTrain({ ...t, date: target })
  uni.showToast({ title: `已移动到${labelOfDate(target)}`, icon: 'none' })
  if (!list.value.length) setTimeout(goBack, 500)
}

/** ===== 颜色 / 心得 ===== */
const setColor = (value: string) => {
  const t = train.value
  colorOpen.value = false
  if (!t) return
  patchTrain({ ...t, color: value || '#4c8bf5' })
}

const saveNote = () => {
  const t = train.value
  noteOpen.value = false
  if (!t) return
  patchTrain({ ...t, note: noteDraft.value.trim() })
  uni.showToast({ title: '心得已保存', icon: 'none' })
}

/** ===== 左右滑动切换当天多条训练 ===== */
let touchX = 0
const onTouchStart = (event: any) => {
  touchX = event?.touches?.[0]?.clientX || 0
}
const onTouchEnd = (event: any) => {
  const endX = event?.changedTouches?.[0]?.clientX || 0
  const delta = endX - touchX
  if (Math.abs(delta) < 60) return
  if (delta < 0 && current.value < list.value.length - 1) current.value += 1
  if (delta > 0 && current.value > 0) current.value -= 1
}

let loadedOnce = false

onLoad(async (options) => {
  date.value = String(options?.date || '')
  focusId.value = String(options?.id || '')
  if (!getCachedHistory()) {
    try {
      await loadHistory()
    } catch (err) {
      error.value = err instanceof Error ? err.message : '历史数据加载失败'
    }
  }
  loadTrains()
  await scanCachedAssets()
  cachedTick.value++
  loadedOnce = true
})

onShow(() => {
  if (!loadedOnce) {
    // onLoad 还没跑完首次扫描时，这里先按现有缓存兜底刷新一次
    loadTrains()
    return
  }
  loadTrains()
  scanCachedAssets().then(() => {
    cachedTick.value++
  })
})

onUnload(() => {
  loadedOnce = false
})
</script>

<style lang="scss" scoped>
$blue: #007aff;
$text-main: #111111;
$text-mid: #3a3a3c;
$text-gray: #8e8e93;
$btn-grey: #ececef;

.page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #ffffff;
}

/* ===== 顶部 ===== */
.topbar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 108rpx;
  padding: 0 32rpx;

  &__close {
    width: 64rpx;
    height: 64rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 44rpx;
    color: $text-main;
  }

  &__dots {
    display: flex;
    align-items: center;
  }

  &__dot {
    width: 20rpx;
    height: 20rpx;
    margin: 0 8rpx;
    border-radius: 50%;
    background: #c7c7cc;

    &--on {
      background: #111111;
    }
  }

  &__save {
    font-size: 34rpx;
    font-weight: 700;
    color: $blue;
  }
}

.body {
  flex: 1;
  min-height: 0;
}

.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 30rpx 0;

  &__title {
    flex: 1;
    min-width: 0;
    margin-right: 16rpx;
    font-size: 52rpx;
    font-weight: 700;
    color: $text-main;
    line-height: 1.25;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__color {
    flex-shrink: 0;
    height: 88rpx;
    padding: 0 32rpx;
    border-radius: 26rpx;
    background: $blue;
    color: #ffffff;
    font-size: 32rpx;
    font-weight: 500;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

/* ===== 四格统计 ===== */
.stats {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  padding: 26rpx 30rpx 6rpx;
}

.stat {
  margin-right: 48rpx;
  margin-bottom: 12rpx;
  display: flex;
  flex-direction: column;

  &:last-child {
    margin-right: 0;
  }

  &__value {
    font-size: 36rpx;
    color: $text-mid;
    line-height: 1.3;
    font-variant-numeric: tabular-nums;
  }

  &__label {
    margin-top: 4rpx;
    font-size: 26rpx;
    color: $text-gray;
    line-height: 1.3;
  }
}

/* ===== 动作 ===== */
.move {
  padding: 26rpx 30rpx 4rpx;

  &__head {
    display: flex;
    align-items: center;
  }

  &__thumb {
    width: 130rpx;
    height: 130rpx;
    margin-right: 24rpx;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  &__img {
    width: 128rpx;
    height: 128rpx;
  }

  &__initial {
    font-size: 46rpx;
    color: $text-gray;
  }

  &__name {
    flex: 1;
    min-width: 0;
    font-size: 40rpx;
    font-weight: 700;
    color: $text-main;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__sets {
    padding: 10rpx 0 0 150rpx;
  }

  &__none {
    display: block;
    padding: 10rpx 0 0 150rpx;
    font-size: 26rpx;
    color: $text-gray;
  }
}

.setrow {
  display: flex;
  align-items: center;
  min-height: 64rpx;

  &__index {
    width: 96rpx;
    flex-shrink: 0;
    font-size: 28rpx;
    color: $text-gray;
    font-variant-numeric: tabular-nums;
  }

  &__val {
    font-size: 38rpx;
    color: $text-gray;
    line-height: 1.3;
    font-variant-numeric: tabular-nums;
  }

  &__unit {
    margin-left: 12rpx;
    font-size: 34rpx;
    color: $text-gray;
  }

  &__time {
    margin-left: auto;
    font-size: 28rpx;
    color: $text-gray;
  }

  &__time--main {
    margin-left: 0;
    font-size: 34rpx;
    color: $text-mid;
    line-height: 1.3;
    font-variant-numeric: tabular-nums;
  }

  &__note {
    margin-left: 16rpx;
    font-size: 24rpx;
    color: $text-gray;
  }
}

.train-note {
  margin: 26rpx 30rpx 0;
  padding: 24rpx 26rpx;
  border-radius: 24rpx;
  background: #f6f6f8;

  &__label {
    display: block;
    font-size: 24rpx;
    color: $text-gray;
    margin-bottom: 8rpx;
  }

  &__text {
    font-size: 30rpx;
    color: $text-mid;
    line-height: 1.6;
    white-space: pre-wrap;
  }
}

.notice {
  margin: 20rpx 30rpx 0;
  padding: 18rpx 24rpx;
  border-radius: 20rpx;
  background: #fff4e5;

  &__text {
    font-size: 24rpx;
    color: #8a5a00;
  }
}

.empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;

  &__text {
    font-size: 28rpx;
    color: $text-gray;
  }
}

.tail {
  height: 80rpx;
}

/* ===== 底部按钮栏 ===== */
.bar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding: 16rpx 20rpx calc(20rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  border-top: 1rpx solid #ededf0;

  &__btn {
    flex: 1;
    height: 100rpx;
    margin: 0 6rpx;
    border-radius: 24rpx;
    background: $btn-grey;
    color: $text-main;
    font-size: 30rpx;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;

    &:active {
      opacity: 0.85;
    }

    &--primary {
      background: $blue;
      color: #ffffff;
    }

    &--full {
      margin: 0;
      width: 100%;
    }
  }

  &__picker {
    flex: 1;
    min-width: 0;
    margin: 0 6rpx;
  }
}

/* ===== 更多菜单 ===== */
.more-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 60;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.more-panel {
  width: 400rpx;
  max-height: 86vh;
  overflow-y: auto;
  margin-right: 22rpx;
  padding: 14rpx 0;
  border-radius: 32rpx;
  background: #ffffff;
  box-shadow: 0 16rpx 48rpx rgba(0, 0, 0, 0.18);
}

.more-picker {
  display: block;
}

.more-item {
  display: flex;
  align-items: center;
  height: 96rpx;
  padding: 0 30rpx;

  &:active {
    background: #f5f5f5;
  }

  &__ico {
    width: 56rpx;
    font-size: 34rpx;
    line-height: 1;
  }

  &__label {
    font-size: 32rpx;
    font-weight: 600;
    color: $text-main;
  }

  &--danger &__label {
    color: $text-main;
  }
}

/* ===== 设置颜色 ===== */
.sheet-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 70;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.color-sheet {
  border-radius: 36rpx 36rpx 0 0;
  background: #ffffff;
  padding: 30rpx 30rpx calc(40rpx + env(safe-area-inset-bottom));

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__title {
    font-size: 36rpx;
    font-weight: 700;
    color: $text-main;
  }

  &__clear {
    padding: 10rpx 26rpx;
    border-radius: 999rpx;
    background: #f0f0f3;
    font-size: 26rpx;
    color: $text-mid;
  }

  &__grid {
    display: flex;
    flex-wrap: wrap;
    margin-top: 28rpx;
  }

  &__dot {
    width: 88rpx;
    height: 88rpx;
    margin: 0 24rpx 24rpx 0;
    border-radius: 50%;
    border: 5rpx solid transparent;
    box-sizing: border-box;

    &--on {
      border-color: #111111;
    }
  }

  &__hint {
    display: block;
    margin-top: 8rpx;
    font-size: 24rpx;
    color: $text-gray;
  }
}

/* ===== 编辑心得 ===== */
.note-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 75;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.note-card {
  width: 630rpx;
  padding: 36rpx 30rpx 28rpx;
  box-sizing: border-box;
  border-radius: 36rpx;
  background: #ffffff;

  &__title {
    display: block;
    text-align: center;
    font-size: 36rpx;
    font-weight: 700;
    color: $text-main;
  }

  &__input {
    width: 100%;
    height: 320rpx;
    margin-top: 26rpx;
    padding: 22rpx;
    box-sizing: border-box;
    border-radius: 20rpx;
    background: #f5f5f7;
    font-size: 30rpx;
    line-height: 1.6;
    color: $text-main;
  }

  &__ph {
    color: #a8a8ad;
  }

  &__actions {
    display: flex;
    margin-top: 30rpx;
  }

  &__btn {
    flex: 1;
    height: 88rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 22rpx;
    background: #f0f0f3;
    font-size: 32rpx;
    color: $text-mid;

    &--primary {
      margin-left: 20rpx;
      background: $blue;
      color: #ffffff;
      font-weight: 600;
    }
  }
}
</style>