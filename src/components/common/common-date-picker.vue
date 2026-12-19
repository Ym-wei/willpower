<template>
  <common-popup
    ref="popupRef"
    title="选择日期"
    height="1020rpx"
    :has-close-btn="false"
    :show-bottom="true"
    @close="onClose"
  >
    <view class="dp">
      <!-- 快捷日期 -->
      <view class="dp__quick">
        <view
          v-for="quick in quickList"
          :key="quick.label"
          class="dp__quick-item"
          :class="{ 'dp__quick-item--on': value === quick.value }"
          @click="pickDate(quick.value)"
        >
          {{ quick.label }}
        </view>
      </view>

      <!-- 月份切换 -->
      <view class="dp__head">
        <view class="dp__nav" @click="changeMonth(-1)">‹</view>
        <text class="dp__month">{{ monthTitle }}</text>
        <view class="dp__nav" @click="changeMonth(1)">›</view>
      </view>

      <!-- 星期表头 + 日期网格：支持左右滑动切换月份 -->
      <view
        class="dp__body"
        @touchstart="onTouchStart"
        @touchmove="onTouchMove"
        @touchend="onTouchEnd"
        @touchcancel="onTouchEnd"
      >
        <view ref="slideRef" class="dp__slide">
          <view class="dp__week">
            <text v-for="week in WEEK_LABELS" :key="week" class="dp__week-item">{{ week }}</text>
          </view>

          <!-- 日期网格 -->
          <view class="dp__grid">
            <view v-for="(cell, index) in cells" :key="index" class="dp__cell">
              <view
                v-if="cell"
                class="dp__day"
                :class="{
                  'dp__day--selected': cell.date === value,
                  'dp__day--today': cell.date === todayStr,
                }"
                @click="pickDate(cell.date)"
              >
                {{ cell.day }}
              </view>
            </view>
          </view>
        </view>
      </view>

    </view>

    <!-- 操作按钮固定在弹层底部 -->
    <template #bottom>
      <view class="dp__actions">
        <view class="dp__btn dp__btn--cancel" @click="close">取消</view>
        <view class="dp__btn dp__btn--ok" @click="confirm">确定</view>
      </view>
    </template>
  </common-popup>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { addMonth, buildMonthCells, getMonthTitle, getToday, parseDate } from '@/shared/utils/calendar'

const WEEK_LABELS = ['日', '一', '二', '三', '四', '五', '六']

const emits = defineEmits(['confirm', 'close'])

const popupRef = ref<any>(null)
const value = ref('')
const todayStr = ref(getToday())
/** 当前展示的月份，格式 YYYY-MM */
const viewMonth = ref(todayStr.value.slice(0, 7))

const monthTitle = computed(() => getMonthTitle(viewMonth.value))
const cells = computed(() => buildMonthCells(viewMonth.value))

const shiftDate = (days: number) => {
  const date = parseDate(todayStr.value)
  date.setDate(date.getDate() + days)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

const quickList = computed(() => [
  { label: '今天', value: todayStr.value },
  { label: '昨天', value: shiftDate(-1) },
  { label: '前天', value: shiftDate(-2) },
])

const syncMonth = (dateStr: string) => {
  if (/^\d{4}-\d{2}/.test(dateStr)) viewMonth.value = dateStr.slice(0, 7)
}

/** 打开日历，可传入当前已选日期 */
const open = (dateStr?: string) => {
  todayStr.value = getToday()
  value.value = dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? dateStr : todayStr.value
  syncMonth(value.value)
  popupRef.value?.open()
}

const close = () => {
  popupRef.value?.close()
}

const onClose = () => {
  emits('close')
}

const changeMonth = (delta: number) => {
  viewMonth.value = addMonth(viewMonth.value, delta)
}

/** 水平滑动超过该距离（px）即切换月份 */
const SWIPE_THRESHOLD = 40
/** 拖动位移上限（px） */
const DRAG_MAX = 110
/** 移动超过该距离（px）才判定滑动方向 */
const DIRECTION_LOCK = 8

/** 滑动状态全部用普通变量，不进入响应式，避免拖动时每帧重渲染整个日历网格 */
const slideRef = ref<any>(null)
let startX = 0
let startY = 0
let dragX = 0
let axis: '' | 'h' | 'v' = ''
let dragging = false
/** 最近一次滑动结束的时间戳，用于忽略滑动后误触发的日期点击 */
let lastSwipeAt = 0
let rafId = 0

/** 直接操作滑动层 DOM 的 transform（H5 / App-Vue 等有 DOM 的端生效，其余端静默跳过） */
const setSlideX = (x: number, animate: boolean) => {
  const target: any = slideRef.value
  const el = target?.$el || target
  if (!el || !el.style) return
  el.style.transition = animate ? 'transform 0.18s ease' : 'none'
  el.style.transform = `translateX(${x}px)`
}

/** 每帧只写入一次位移 */
const flushSlide = () => {
  rafId = 0
  setSlideX(dragX, false)
}

const onTouchStart = (e: any) => {
  const touch = e.touches?.[0]
  if (!touch) return
  startX = touch.clientX
  startY = touch.clientY
  axis = ''
  dragging = false
  dragX = 0
  // 若上次回弹动画还没结束，立即归零，避免拖拽从偏移位置开始
  if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
  rafId = 0
  setSlideX(0, false)
}

const onTouchMove = (e: any) => {
  const touch = e.touches?.[0]
  if (!touch) return
  const dx = touch.clientX - startX
  const dy = touch.clientY - startY
  if (!axis) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < DIRECTION_LOCK) return
    axis = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v'
  }
  if (axis !== 'h') return
  dragging = true
  dragX = Math.max(-DRAG_MAX, Math.min(DRAG_MAX, dx))
  if (rafId) return
  if (typeof requestAnimationFrame === 'function') {
    rafId = requestAnimationFrame(flushSlide)
  } else {
    flushSlide()
  }
}

const onTouchEnd = () => {
  if (axis === 'h' && dragging) {
    if (Math.abs(dragX) > DIRECTION_LOCK) lastSwipeAt = Date.now()
    // 右滑看上月，左滑看下月
    if (dragX >= SWIPE_THRESHOLD) changeMonth(-1)
    else if (dragX <= -SWIPE_THRESHOLD) changeMonth(1)
  }
  if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
  rafId = 0
  axis = ''
  dragging = false
  dragX = 0
  // 松手后回弹到中间
  setSlideX(0, true)
}

const pickDate = (dateStr: string) => {
  // 滑动结束后短时间内忽略误触发的点击
  if (Date.now() - lastSwipeAt < 300) return
  value.value = dateStr
  syncMonth(dateStr)
}

const confirm = () => {
  emits('confirm', value.value)
  close()
}

defineExpose({ open, close })
</script>

<style lang="scss" scoped>
.dp {
  display: flex;
  flex-direction: column;

  &__quick {
    display: flex;
    gap: 16rpx;
    margin-bottom: 18rpx;
  }

  &__quick-item {
    flex: 1;
    height: 64rpx;
    line-height: 64rpx;
    text-align: center;
    font-size: 25rpx;
    color: $text-body;
    background: $color-surface-soft;
    border: 1rpx solid $color-border;
    border-radius: $smallRadius;

    &--on {
      color: $theme-color;
      font-weight: 600;
      background: $theme-soft;
      border-color: $theme-line;
    }
  }

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12rpx;
  }

  &__nav {
    width: 72rpx;
    height: 64rpx;
    line-height: 58rpx;
    text-align: center;
    font-size: 44rpx;
    color: $text-secondary;
    background: $color-surface-soft;
    border-radius: $smallRadius;
  }

  &__month {
    font-size: 30rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__body {
    overflow: hidden;
    // H5：允许纵向滚动，横向手势交给脚本处理
    touch-action: pan-y;
  }

  &__slide {
    will-change: transform;
  }

  &__week {
    display: flex;
    margin-bottom: 6rpx;
  }

  &__week-item {
    width: calc(100% / 7);
    height: 48rpx;
    line-height: 48rpx;
    text-align: center;
    font-size: 22rpx;
    color: $text-muted;
  }

  &__grid {
    display: flex;
    flex-wrap: wrap;
  }

  &__cell {
    width: calc(100% / 7);
    height: 86rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__day {
    width: 68rpx;
    height: 68rpx;
    line-height: 68rpx;
    text-align: center;
    border-radius: $smallRadius;
    font-size: 28rpx;
    font-weight: 500;
    color: $text-body;
    border: 2rpx solid transparent;
    box-sizing: border-box;

    &--today {
      color: $theme-color;
      font-weight: 600;
      border-color: $theme-line;
      background: $theme-soft;
    }

    &--selected {
      color: #ffffff;
      font-weight: 600;
      background: $theme-gradient;
      border-color: transparent;
      box-shadow: 0 4rpx 12rpx rgba(var(--theme-color-rgb), 0.25);
    }
  }

  &__actions {
    display: flex;
    gap: 20rpx;
  }

  &__btn {
    flex: 1;
    height: 84rpx;
    line-height: 84rpx;
    text-align: center;
    font-size: 28rpx;
    font-weight: 500;
    border-radius: $smallRadius;

    &--cancel {
      color: $text-secondary;
      background: $color-surface-soft;
      border: 1rpx solid $color-border;
    }

    &--ok {
      color: #ffffff;
      background: $theme-gradient;
      font-weight: 600;
      box-shadow: 0 6rpx 16rpx rgba(var(--theme-color-rgb), 0.22);
    }
  }
}
</style>
