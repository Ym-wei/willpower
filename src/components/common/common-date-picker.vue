<template>
  <!-- 日期展示框：外部直接 v-model 绑定；日期范围则读写 dateObj 的 startKey / endKey -->
  <view v-if="showField" class="dp-field">
    <view
      class="dp-field__box"
      :class="{ 'dp-field__box--empty': !hasValue }"
      @click="open"
    >
      <text class="dp-field__value">{{ displayValue }}</text>
      <text class="dp-field__icon iconfont icon-riqi" />
    </view>
    <view v-if="clearable && hasValue" class="dp-field__clear" @click.stop="clearValue">×</view>
  </view>

  <common-popup
    ref="popupRef"
    :title="popupTitle"
    :height="popupHeight"
    :has-close-btn="false"
    :show-bottom="true"
    @close="onClose"
  >
    <view class="dp">
      <!-- 快捷日期仅单日模式 -->
      <view v-if="isSingleDate && showQuick" class="dp__quick">
        <view
          v-for="quick in quickList"
          :key="quick.label"
          class="dp__quick-item"
          :class="{ 'dp__quick-item--on': pendingValue === quick.value }"
          @click="pickDate(quick.value)"
        >
          {{ quick.label }}
        </view>
      </view>

      <!-- 日期范围：起止日期概览 -->
      <view v-if="isRange" class="dp__range">
        <view class="dp__range-item" :class="{ 'dp__range-item--active': rangeStep === 'start' }">
          <text class="dp__range-label">开始日期</text>
          <text class="dp__range-value" :class="{ 'dp__range-value--empty': !pendingStart }">
            {{ pendingStart || '请选择' }}
          </text>
        </view>
        <text class="dp__range-sep">-</text>
        <view class="dp__range-item" :class="{ 'dp__range-item--active': rangeStep === 'end' }">
          <text class="dp__range-label">结束日期</text>
          <text class="dp__range-value" :class="{ 'dp__range-value--empty': !pendingEnd }">
            {{ pendingEnd || '请选择' }}
          </text>
        </view>
      </view>

      <!-- 切换标题：日期模式下年份 / 月份均可点击切换 -->
      <view class="dp__head">
        <view class="dp__nav" @click="changePanel(-1)">‹</view>
        <view class="dp__title">
          <template v-if="activePanel === 'day'">
            <view class="dp__title-pick" @click="openYearPanel">
              <text>{{ viewYearLabel }}年</text>
              <text class="dp__title-arrow">▾</text>
            </view>
            <view class="dp__title-pick" @click="openMonthPanel">
              <text>{{ viewMonthLabel }}月</text>
              <text class="dp__title-arrow">▾</text>
            </view>
          </template>
          <view
            v-else-if="activePanel === 'month'"
            class="dp__title-pick"
            @click="openYearPanel"
          >
            <text>{{ viewYear }}年</text>
            <text class="dp__title-arrow">▾</text>
          </view>
          <text v-else class="dp__month">{{ panelTitle }}</text>
        </view>
        <view class="dp__nav" @click="changePanel(1)">›</view>
      </view>

      <!-- 日期 / 日期范围 -->
      <template v-if="activePanel === 'day'">
        <view class="dp__week">
          <text v-for="week in WEEK_LABELS" :key="week" class="dp__week-item">{{ week }}</text>
        </view>

        <swiper
          class="dp__swiper"
          :current="monthSwiperCurrent"
          :duration="monthSwiperDuration"
          @change="onMonthSwiperChange"
        >
          <swiper-item v-for="slot in TRIPLE_SWIPER_SLOTS" :key="slot" class="dp__swiper-item">
            <view class="dp__grid">
              <view v-for="(cell, index) in monthPanels[slot].cells" :key="index" class="dp__cell">
                <view
                  v-if="cell"
                  class="dp__day"
                  :class="dayClass(cell.date)"
                  @click="onDayClick(cell.date)"
                >
                  {{ cell.day }}
                </view>
              </view>
            </view>
          </swiper-item>
        </swiper>
      </template>

      <!-- 月份选择 -->
      <swiper
        v-else-if="activePanel === 'month'"
        class="dp__swiper dp__swiper--options"
        :current="yearSwiperCurrent"
        :duration="yearSwiperDuration"
        @change="onYearSwiperChange"
      >
        <swiper-item v-for="slot in TRIPLE_SWIPER_SLOTS" :key="slot" class="dp__swiper-item">
          <view class="dp__option-grid">
            <view v-for="month in monthYearPanels[slot].months" :key="month" class="dp__option-cell">
              <view
                class="dp__option"
                :class="monthOptionClass(monthYearPanels[slot].year, month)"
                @click="pickMonth(monthYearPanels[slot].year, month)"
              >
                {{ month }}月
              </view>
            </view>
          </view>
        </swiper-item>
      </swiper>

      <!-- 年份选择 -->
      <swiper
        v-else
        class="dp__swiper dp__swiper--options dp__swiper--years"
        :current="decadeSwiperCurrent"
        :duration="decadeSwiperDuration"
        @change="onDecadeSwiperChange"
      >
        <swiper-item v-for="slot in TRIPLE_SWIPER_SLOTS" :key="slot" class="dp__swiper-item">
          <view class="dp__option-grid dp__option-grid--years">
            <view v-for="year in decadePanels[slot].years" :key="year" class="dp__option-cell">
              <view
                class="dp__option"
                :class="yearOptionClass(year)"
                @click="pickYear(year)"
              >
                {{ year }}
              </view>
            </view>
          </view>
        </swiper-item>
      </swiper>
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
import { addMonth, buildMonthCells, getMonthTitle, getToday, pad2, parseDate } from '@/shared/utils/calendar'
import { TRIPLE_SWIPER_SLOTS, useTripleSwiper } from '@/shared/utils/tripleSwiper'

type PickerType = 'date' | 'month' | 'year' | 'daterange'

const props = defineProps({
  /** date 单日 / month 月份 / year 年份 / daterange 日期范围 */
  type: {
    type: String,
    default: 'date',
  },
  /** 已选值，格式随 type：YYYY-MM-DD、YYYY-MM、YYYY */
  modelValue: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: '',
  },
  clearable: {
    type: Boolean,
    default: true,
  },
  /** 日期范围使用的对象，例如表单行对象 */
  dateObj: {
    type: Object,
    default: null,
  },
  /** dateObj 中保存开始日期的字段名 */
  startKey: {
    type: String,
    default: 'start',
  },
  /** 日期范围中保存结束日期的字段名 */
  endKey: {
    type: String,
    default: 'end',
  },
  /** 最小可选日期 YYYY-MM-DD，空表示不限制 */
  minDate: {
    type: String,
    default: '',
  },
  /** 最大可选日期 YYYY-MM-DD，空表示不限制 */
  maxDate: {
    type: String,
    default: '',
  },
  /** 是否渲染默认展示框；false 时只保留弹层，可通过 ref.open() 打开 */
  showField: {
    type: Boolean,
    default: true,
  },
  /** 单日模式是否展示今天/昨天等快捷选项（出生日期等场景可关闭） */
  showQuick: {
    type: Boolean,
    default: true,
  },
})

const emits = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'update:dateObj', value: Record<string, any>): void
  (e: 'close'): void
}>()

const PICKER_TYPES: PickerType[] = ['date', 'month', 'year', 'daterange']
const POPUP_TITLES: Record<PickerType, string> = {
  date: '选择日期',
  month: '选择月份',
  year: '选择年份',
  daterange: '选择日期范围',
}
const DEFAULT_PLACEHOLDERS: Record<PickerType, string> = {
  date: '选择日期',
  month: '选择月份',
  year: '选择年份',
  daterange: '选择日期范围',
}
const WEEK_LABELS = ['日', '一', '二', '三', '四', '五', '六']
/** 左右各预置一项，供 swiper 左右滑动 */
const MONTH_OFFSETS = [-1, 0, 1]
const YEAR_OFFSETS = [-1, 0, 1]
const DECADE_OFFSETS = [-10, 0, 10]
const MONTH_OPTIONS = Array.from({ length: 12 }, (_, index) => index + 1)

const popupRef = ref<any>(null)
/** 弹层内正在选择的单值（单日 / 月份 / 年份） */
const pendingValue = ref('')
/** 日期范围草稿 */
const pendingStart = ref('')
const pendingEnd = ref('')
const todayStr = ref(getToday())
const todayMonth = computed(() => todayStr.value.slice(0, 7))
const todayYear = computed(() => todayStr.value.slice(0, 4))
/** 当前打开的子面板：day 日期 / month 月份 / year 年份 */
const activePanel = ref<'day' | 'month' | 'year'>('day')
/** 当前展示的月份，格式 YYYY-MM */
const viewMonth = ref(todayMonth.value)
/** 月份选择当前展示的年份 */
const viewYear = ref(Number(todayYear.value))
/** 年份选择当前展示的年代起始年，如 2020 */
const viewDecade = ref(Math.floor(Number(todayYear.value) / 10) * 10)
/** 直接修改 dateObj 时，用于触发自身的展示刷新 */
const rangeVersion = ref(0)

const viewYearLabel = computed(() => viewMonth.value.slice(0, 4))
const viewMonthLabel = computed(() => Number(viewMonth.value.slice(5, 7)))

const pickerType = computed<PickerType>(() =>
  PICKER_TYPES.includes(props.type as PickerType) ? (props.type as PickerType) : 'date',
)
const isRange = computed(() => pickerType.value === 'daterange')
const isMonth = computed(() => pickerType.value === 'month')
const isYear = computed(() => pickerType.value === 'year')
const isSingleDate = computed(() => !isMonth.value && !isYear.value && !isRange.value)

const popupTitle = computed(() => POPUP_TITLES[pickerType.value])
const popupHeight = computed(() => {
  if (isMonth.value) return '820rpx'
  if (isYear.value) return '700rpx'
  if (isRange.value) return '1080rpx'
  return '1080rpx'
})

const readRangeField = (key: string) => {
  // 依赖 rangeVersion，保证非响应式对象被组件写入后也能刷新展示
  rangeVersion.value
  const obj = props.dateObj as Record<string, any> | null
  const raw = obj ? String(obj[key] ?? '') : ''
  return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : ''
}

const rangeStart = computed(() => readRangeField(props.startKey))
const rangeEnd = computed(() => readRangeField(props.endKey))
const rangeText = computed(() => {
  const start = rangeStart.value
  const end = rangeEnd.value
  if (start && end) return `${start} - ${end}`
  return start || end || ''
})
const hasValue = computed(() =>
  isRange.value ? Boolean(rangeStart.value || rangeEnd.value) : Boolean(props.modelValue),
)
const displayPlaceholder = computed(() => props.placeholder || DEFAULT_PLACEHOLDERS[pickerType.value])
const displayValue = computed(() => {
  const text = isRange.value ? rangeText.value : props.modelValue
  return text || displayPlaceholder.value
})

const panelTitle = computed(() => {
  if (activePanel.value === 'month') return `${viewYear.value}年`
  if (activePanel.value === 'year') return `${viewDecade.value}年 - ${viewDecade.value + 9}年`
  return getMonthTitle(viewMonth.value)
})

const monthPanels = computed(() =>
  MONTH_OFFSETS.map((offset) => {
    const month = addMonth(viewMonth.value, offset)
    return { month, cells: buildMonthCells(month) }
  }),
)

const monthYearPanels = computed(() =>
  YEAR_OFFSETS.map((offset) => ({
    year: viewYear.value + offset,
    months: MONTH_OPTIONS,
  })),
)

const decadePanels = computed(() =>
  DECADE_OFFSETS.map((offset) => {
    const start = viewDecade.value + offset
    return {
      start,
      years: Array.from({ length: 10 }, (_, index) => start + index),
    }
  }),
)

const {
  current: monthSwiperCurrent,
  duration: monthSwiperDuration,
  onChange: onMonthSwiperChange,
} = useTripleSwiper((direction) => {
  viewMonth.value = addMonth(viewMonth.value, direction)
})

const {
  current: yearSwiperCurrent,
  duration: yearSwiperDuration,
  onChange: onYearSwiperChange,
} = useTripleSwiper((direction) => {
  viewYear.value += direction
})

const {
  current: decadeSwiperCurrent,
  duration: decadeSwiperDuration,
  onChange: onDecadeSwiperChange,
} = useTripleSwiper((direction) => {
  viewDecade.value += direction * 10
})

const shiftDate = (days: number) => {
  const date = parseDate(todayStr.value)
  date.setDate(date.getDate() + days)
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

/** 向前 / 向后推自然月，遇到月末自动取目标月最后一天（如 3 月 31 日 → 2 月 28/29 日） */
const shiftMonthDate = (months: number) => {
  const base = parseDate(todayStr.value)
  const target = new Date(base.getFullYear(), base.getMonth() + months, 1)
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  const day = Math.min(base.getDate(), lastDay)
  return `${target.getFullYear()}-${pad2(target.getMonth() + 1)}-${pad2(day)}`
}

const MIN_DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const minLimit = computed(() => (MIN_DATE_RE.test(props.minDate) ? props.minDate : ''))
const maxLimit = computed(() => (MIN_DATE_RE.test(props.maxDate) ? props.maxDate : ''))

const isDisabledDate = (dateStr: string) => {
  if (!MIN_DATE_RE.test(dateStr)) return false
  if (minLimit.value && dateStr < minLimit.value) return true
  if (maxLimit.value && dateStr > maxLimit.value) return true
  return false
}

const clampDate = (dateStr: string) => {
  let next = dateStr
  if (maxLimit.value && next > maxLimit.value) next = maxLimit.value
  if (minLimit.value && next < minLimit.value) next = minLimit.value
  return next
}

const quickList = computed(() =>
  [
    { label: '今天', value: todayStr.value },
    { label: '昨天', value: shiftDate(-1) },
    { label: '前天', value: shiftDate(-2) },
    { label: '3天前', value: shiftDate(-3) },
    { label: '一周前', value: shiftDate(-7) },
    { label: '一个月前', value: shiftMonthDate(-1) },
  ].filter((item) => !isDisabledDate(item.value)),
)

const syncMonth = (dateStr: string) => {
  if (/^\d{4}-\d{2}/.test(dateStr)) viewMonth.value = dateStr.slice(0, 7)
}

const syncMonthYear = () => {
  const year = Number(viewMonth.value.slice(0, 4))
  viewYear.value = year
  viewDecade.value = Math.floor(year / 10) * 10
}

/** 按目标年月生成合法日期，避免 1 月 31 日切到 2 月出现 02-31 */
const buildSafeDate = (year: number, month: number, day: number) => {
  const lastDay = new Date(year, month, 0).getDate()
  return clampDate(`${year}-${pad2(month)}-${pad2(Math.min(day, lastDay))}`)
}

/** 打开选择器；单日 / 月份 / 年份读取 v-model，日期范围读取 dateObj */
const open = (dateStr?: string) => {
  todayStr.value = getToday()
  activePanel.value = isMonth.value ? 'month' : isYear.value ? 'year' : 'day'

  if (isRange.value) {
    const start = rangeStart.value
    const end = rangeEnd.value
    pendingStart.value = start || end ? clampDate(start || end) : ''
    pendingEnd.value = start && end ? clampDate(end) : ''
    syncMonth(pendingStart.value || clampDate(todayStr.value))
    syncMonthYear()
  } else if (isMonth.value) {
    const initial = dateStr ?? props.modelValue
    pendingValue.value = initial && /^\d{4}-\d{2}$/.test(initial) ? initial : todayMonth.value
    viewYear.value = Number(pendingValue.value.slice(0, 4))
    viewDecade.value = Math.floor(viewYear.value / 10) * 10
  } else if (isYear.value) {
    const initial = dateStr ?? props.modelValue
    pendingValue.value = initial && /^\d{4}$/.test(initial) ? initial : todayYear.value
    viewYear.value = Number(pendingValue.value)
    viewDecade.value = Math.floor(Number(pendingValue.value) / 10) * 10
  } else {
    const initial = dateStr ?? props.modelValue
    const fallback = clampDate(todayStr.value)
    pendingValue.value = initial && MIN_DATE_RE.test(initial) ? clampDate(initial) : fallback
    syncMonth(pendingValue.value)
    syncMonthYear()
  }

  popupRef.value?.open()
}

const close = () => {
  popupRef.value?.close()
}

const onClose = () => {
  emits('close')
}

const openYearPanel = () => {
  if (isYear.value || activePanel.value === 'year') return
  const year = activePanel.value === 'month' ? viewYear.value : Number(viewMonth.value.slice(0, 4))
  viewYear.value = year
  viewDecade.value = Math.floor(year / 10) * 10
  activePanel.value = 'year'
}

const openMonthPanel = () => {
  if (isMonth.value || activePanel.value === 'month') return
  viewYear.value = Number(viewMonth.value.slice(0, 4))
  activePanel.value = 'month'
}

const changePanel = (delta: number) => {
  if (activePanel.value === 'day') viewMonth.value = addMonth(viewMonth.value, delta)
  else if (activePanel.value === 'month') viewYear.value += delta
  else viewDecade.value += delta * 10
}

const pickDate = (dateStr: string) => {
  if (isDisabledDate(dateStr)) return
  pendingValue.value = dateStr
  syncMonth(dateStr)
  activePanel.value = 'day'
}

const selectedMonthValue = computed(() =>
  isRange.value ? viewMonth.value.slice(0, 7) : pendingValue.value.slice(0, 7),
)
const selectedYearValue = computed(() =>
  isRange.value ? viewMonth.value.slice(0, 4) : pendingValue.value.slice(0, 4),
)

const pickMonth = (year: number, month: number) => {
  const monthStr = pad2(month)
  if (isMonth.value) {
    pendingValue.value = `${year}-${monthStr}`
    viewYear.value = year
    return
  }
  if (isRange.value) {
    viewMonth.value = `${year}-${monthStr}`
    activePanel.value = 'day'
    return
  }
  const day = Number(pendingValue.value.slice(8, 10)) || 1
  const next = buildSafeDate(year, month, day)
  pendingValue.value = next
  syncMonth(next)
  activePanel.value = 'day'
}

const pickYear = (year: number) => {
  if (isYear.value) {
    pendingValue.value = String(year)
    return
  }
  if (isRange.value) {
    const month = viewMonth.value.slice(5, 7) || '01'
    viewMonth.value = `${year}-${month}`
    viewYear.value = year
    activePanel.value = 'month'
    return
  }
  if (isMonth.value) {
    const month = /^\d{4}-\d{2}$/.test(pendingValue.value)
      ? pendingValue.value.slice(5, 7)
      : todayMonth.value.slice(5, 7)
    pendingValue.value = `${year}-${month}`
    viewYear.value = year
    activePanel.value = 'month'
    return
  }
  const month = Number(pendingValue.value.slice(5, 7)) || 1
  const day = Number(pendingValue.value.slice(8, 10)) || 1
  const next = buildSafeDate(year, month, day)
  pendingValue.value = next
  syncMonth(next)
  syncMonthYear()
  activePanel.value = 'month'
}

const monthOptionClass = (year: number, month: number) => {
  const value = `${year}-${pad2(month)}`
  const on = selectedMonthValue.value === value
  return {
    'dp__option--on': on,
    'dp__option--today': !on && todayMonth.value === value,
  }
}

const yearOptionClass = (year: number) => {
  const value = String(year)
  const on = selectedYearValue.value === value
  return {
    'dp__option--on': on,
    'dp__option--today': !on && todayYear.value === value,
  }
}

const rangeStep = computed(() => {
  if (!pendingStart.value) return 'start'
  if (!pendingEnd.value) return 'end'
  return ''
})

/** 日期范围：第一次点选开始日期，第二次点选结束日期；再点则重新开始 */
const pickRangeDate = (dateStr: string) => {
  if (isDisabledDate(dateStr)) return
  if (!pendingStart.value || pendingEnd.value) {
    pendingStart.value = dateStr
    pendingEnd.value = ''
  } else if (dateStr < pendingStart.value) {
    pendingEnd.value = pendingStart.value
    pendingStart.value = dateStr
  } else {
    pendingEnd.value = dateStr
  }
  syncMonth(dateStr)
  activePanel.value = 'day'
}

const rangeDayClass = (dateStr: string) => {
  const start = pendingStart.value
  const end = pendingEnd.value
  const disabled = isDisabledDate(dateStr)
  const selected = !disabled && (dateStr === start || dateStr === end)
  const inRange = !disabled && Boolean(start && end && dateStr > start && dateStr < end)
  return {
    'dp__day--disabled': disabled,
    'dp__day--selected': selected,
    'dp__day--in-range': inRange,
    'dp__day--today': !disabled && !selected && !inRange && dateStr === todayStr.value,
  }
}

const dayClass = (dateStr: string) => {
  if (isRange.value) return rangeDayClass(dateStr)
  const disabled = isDisabledDate(dateStr)
  const selected = !disabled && dateStr === pendingValue.value
  return {
    'dp__day--disabled': disabled,
    'dp__day--selected': selected,
    'dp__day--today': !disabled && dateStr === todayStr.value,
  }
}

const onDayClick = (dateStr: string) => {
  if (isRange.value) pickRangeDate(dateStr)
  else pickDate(dateStr)
}

const clearValue = () => {
  if (isRange.value) {
    const obj = props.dateObj as Record<string, any> | null
    if (!obj) return
    obj[props.startKey] = ''
    obj[props.endKey] = ''
    rangeVersion.value += 1
    emits('update:dateObj', obj)
    return
  }
  emits('update:modelValue', '')
}

const confirm = () => {
  if (isRange.value) {
    let start = pendingStart.value
    let end = pendingEnd.value
    // 只选了一个日期时按单日范围处理
    if (start && !end) end = start
    if (!start && end) start = end
    const obj = props.dateObj as Record<string, any> | null
    if (obj) {
      obj[props.startKey] = start
      obj[props.endKey] = end
      rangeVersion.value += 1
      emits('update:dateObj', obj)
    }
    close()
    return
  }
  emits('update:modelValue', pendingValue.value)
  close()
}

defineExpose({ open, close })
</script>

<style lang="scss" scoped>
.dp-field {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10rpx;

  &__box {
    flex: 1;
    min-width: 0;
    height: 76rpx;
    padding: 0 $commonPadding;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12rpx;
    background: $color-bg;
    border-radius: $smallRadius;
    box-sizing: border-box;

    &--empty {
      .dp-field__value {
        color: $text-weak;
      }
    }
  }

  &__value {
    flex: 1;
    min-width: 0;
    font-size: 28rpx;
    color: $text-title;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__icon {
    flex-shrink: 0;
    font-size: 30rpx;
    color: $text-muted;
  }

  &__clear {
    width: 48rpx;
    height: 48rpx;
    line-height: 44rpx;
    text-align: center;
    flex-shrink: 0;
    border-radius: 50%;
    background: $color-bg;
    font-size: 30rpx;
    color: $text-muted;
  }
}

.dp {
  display: flex;
  flex-direction: column;

  &__quick {
    display: flex;
    flex-wrap: wrap;
    gap: 12rpx;
    margin-bottom: 18rpx;
  }

  &__quick-item {
    width: calc((100% - 24rpx) / 3);
    height: 60rpx;
    line-height: 58rpx;
    box-sizing: border-box;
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

  &__range {
    display: flex;
    align-items: center;
    gap: 10rpx;
    margin-bottom: 14rpx;
  }

  &__range-item {
    flex: 1;
    min-width: 0;
    padding: $smallPadding $commonPadding;
    background: $color-surface-soft;
    border: 1rpx solid $color-border;
    border-radius: $smallRadius;
    box-sizing: border-box;

    &--active {
      background: $theme-soft;
      border-color: $theme-line;
    }
  }

  &__range-label {
    display: block;
    font-size: 22rpx;
    color: $text-muted;
  }

  &__range-value {
    display: block;
    margin-top: 4rpx;
    font-size: 26rpx;
    font-weight: 500;
    color: $text-title;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;

    &--empty {
      color: $text-weak;
      font-weight: 400;
    }
  }

  &__range-sep {
    flex-shrink: 0;
    font-size: 24rpx;
    color: $text-muted;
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

  &__title {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12rpx;
  }

  &__title-pick {
    height: 56rpx;
    padding: 0 22rpx;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8rpx;
    box-sizing: border-box;
    font-size: 28rpx;
    font-weight: 500;
    color: $text-title;
    background: $color-surface-soft;
    border: 1rpx solid $color-border;
    border-radius: 999rpx;
  }

  &__title-arrow {
    font-size: 18rpx;
    line-height: 1;
    color: $text-muted;
    transform: translateY(-2rpx);
  }

  &__month {
    font-size: 30rpx;
    font-weight: 500;
    color: $text-title;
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

  &__swiper {
    width: 100%;
    height: 516rpx;

    &--options {
      height: 448rpx;
    }

    &--years {
      height: 336rpx;
    }
  }

  &__swiper-item {
    height: 100%;
  }

  &__grid {
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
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

    &--in-range {
      color: $theme-color;
      background: $theme-soft;
    }

    &--selected {
      color: #ffffff;
      font-weight: 600;
      background: $theme-gradient;
      border-color: transparent;
      box-shadow: 0 4rpx 12rpx rgba(var(--theme-color-rgb), 0.25);
    }

    &--disabled {
      color: $text-weak;
      opacity: 0.38;
    }
  }

  &__option-grid {
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;

    &--years {
      .dp__option-cell {
        width: calc(100% / 4);
      }

      .dp__option {
        width: 140rpx;
      }
    }
  }

  &__option-cell {
    width: calc(100% / 3);
    height: 112rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__option {
    width: 176rpx;
    height: 80rpx;
    line-height: 76rpx;
    text-align: center;
    border-radius: $smallRadius;
    border: 2rpx solid transparent;
    box-sizing: border-box;
    font-size: 28rpx;
    font-weight: 500;
    color: $text-body;

    &--today {
      color: $theme-color;
      font-weight: 600;
      border-color: $theme-line;
      background: $theme-soft;
    }

    &--on {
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