<template>
  <view class="page">
    <common-nav-bar title="健身历史" background="#F5F7FA" text-color="#1c2634">
      <template #right>
        <view class="month-trigger" @click="openMonthPicker">
          <text class="month-trigger__text">{{ monthLabel }}</text>
          <text class="month-trigger__icon iconfont icon-riqi" />
        </view>
      </template>
    </common-nav-bar>

    <!-- 月度概览 -->
    <view class="stats">
      <view class="stat-card">
        <text class="stat-card__label">本月训练</text>
        <text class="stat-card__value">{{ monthStats.countText }}</text>
      </view>
      <view class="stat-card">
        <text class="stat-card__label">训练时长</text>
        <text class="stat-card__value">{{ monthStats.durationText }}</text>
      </view>
      <view class="stat-card">
        <text class="stat-card__label">总容量</text>
        <text class="stat-card__value">{{ monthStats.volumeText }}</text>
      </view>
    </view>

    <view v-if="error && !hasData" class="notice">
      <text class="notice__text">{{ error }}</text>
      <text class="notice__btn" @click="reload">重试</text>
    </view>
    <view v-else-if="loading && !hasData" class="loading">
      <text class="loading__text">加载中…</text>
    </view>

    <view class="calendar-card">
      <view class="calendar-card__head">
        <text class="calendar-card__title">{{ monthLabel }}</text>
      </view>

      <!-- 星期 -->
      <view class="week">
        <text v-for="item in weeks" :key="item" class="week__day">{{ item }}</text>
      </view>

      <!-- 月历：固定 3 个槽位，原生 swiper 左右滑动切换月份 -->
      <swiper
        class="calendar-swiper"
        :current="swiperCurrent"
        :duration="swiperDuration"
        @change="onMonthSwiperChange"
      >
        <swiper-item v-for="slot in TRIPLE_SWIPER_SLOTS" :key="slot" class="calendar-slide">
          <scroll-view class="body" scroll-y :show-scrollbar="false">
            <view class="grid">
              <view
                v-for="(cell, index) in monthPanels[slot].cells"
                :key="index"
                class="cell"
                :class="{ 'cell--trained': cell.trains.length && !cell.other, 'cell--today': cell.isToday && !cell.other }"
                :style="cellTintStyle(cell)"
                @click="openDay(cell)"
              >
                <view class="cell__daywrap">
                  <view v-if="cell.isToday" class="cell__today">
                    <text class="cell__day cell__day--today">{{ cell.day }}</text>
                  </view>
                  <text v-else class="cell__day" :class="{ 'cell__day--other': cell.other }">{{ cell.day }}</text>
                </view>

                <view v-if="cell.trains.length && !cell.other" class="cell__body">
                  <view v-if="cell.volumeText || cell.durationText" class="cell__metrics">
                    <text v-if="cell.volumeText" class="cell__metric cell__metric--vol">{{ cell.volumeText }}</text>
                    <text v-if="cell.durationText" class="cell__metric">{{ cell.durationText }}</text>
                  </view>
                  <view class="cell__tpls">
                    <text
                      v-for="train in cell.trains.slice(0, 2)"
                      :key="train.id"
                      class="tpl-chip"
                      :style="chipStyle(train)"
                    >
                      {{ train.title || '训练' }}
                    </text>
                    <text v-if="cell.trains.length > 2" class="cell__more">+{{ cell.trains.length - 2 }}</text>
                  </view>
                </view>
              </view>
            </view>
            <view class="tail" />
          </scroll-view>
        </swiper-item>
      </swiper>

      <view class="calendar-card__hint">点日期查看当天全部训练</view>
    </view>

    <!-- 训练进行中悬浮球 -->
    <view v-if="activeText" class="train-ball" @click="resumeWorkout">
      <view class="train-ball__text">
        <text class="train-ball__label">训练进行中</text>
        <text class="train-ball__time">{{ activeText }}</text>
      </view>
      <view class="train-ball__arrow"><text>←</text></view>
    </view>

    <!-- 开始训练：选择模板 -->
    <view class="start-fab" @click="openTemplatePicker">
      <view class="start-fab__plus">
        <view class="start-fab__bar start-fab__bar--h" />
        <view class="start-fab__bar start-fab__bar--v" />
      </view>
      <text class="start-fab__label">开始训练</text>
    </view>

    <common-popup
      ref="templatePopupRef"
      title="选择模板"
      height="auto"
      no-padding
    >
      <view class="tpl-picker">
        <template v-if="pickerGroups.length">
          <view v-for="group in pickerGroups" :key="group.id" class="tpl-picker__group">
            <text class="tpl-picker__group-name">{{ group.name }}</text>
            <view v-for="tpl in group.items" :key="tpl.id" class="tpl-item" @click="startWithTemplate(tpl)">
              <view class="tpl-item__dot" :style="{ background: tpl.color || '#4c8bf5' }" />
              <view class="tpl-item__main">
                <text class="tpl-item__name">{{ tpl.name }}</text>
                <text class="tpl-item__meta">{{ tpl.movements.length }} 个动作 · {{ countTemplateSets(tpl) }} 组</text>
              </view>
              <text class="tpl-item__go">开始</text>
            </view>
          </view>
        </template>
        <view v-else class="tpl-empty">
          <text class="tpl-empty__title">还没有训练模板</text>
          <text class="tpl-empty__desc">先创建一个模板，再回来开始训练</text>
          <view class="tpl-empty__btn" @click="goTemplatePage">去模板页</view>
        </view>
      </view>
    </common-popup>

    <common-date-picker
      ref="monthPickerRef"
      v-model="monthValue"
      type="month"
      :clearable="false"
      :show-field="false"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { onHide, onShow } from '@dcloudio/uni-app'
import {
  getCachedHistory,
  groupByDate,
  loadHistory,
  type HistoryData,
  type HistoryTrain,
} from '@/shared/utils/historySource'
import {
  countTemplateSets,
  getTemplateFolders,
  getTemplates,
  type TemplateFolder,
  type WorkoutTemplate,
} from '@/shared/utils/templateStore'
import { formatDuration, getActiveSession } from '@/shared/utils/workoutSession'
import { addMonth, getMonthKey, getToday } from '@/shared/utils/calendar'
import { TRIPLE_SWIPER_SLOTS, useTripleSwiper } from '@/shared/utils/tripleSwiper'

const weeks = ['一', '二', '三', '四', '五', '六', '日']
const MONTH_OFFSETS = [-1, 0, 1]

const todayKey = getToday()
const monthValue = ref(getMonthKey(new Date()))
const monthPickerRef = ref<any>(null)
const monthLabel = computed(() => {
  const [year, month] = String(monthValue.value).split('-')
  return `${year}年${Number(month)}月`
})
const {
  current: swiperCurrent,
  duration: swiperDuration,
  onChange: onMonthSwiperChange,
} = useTripleSwiper((direction) => {
  monthValue.value = addMonth(monthValue.value, direction)
})

const data = ref<HistoryData | null>(null)
const loading = ref(false)
const error = ref('')
const activeText = ref('')

const hasData = computed(() => !!data.value)
const byDate = computed(() => groupByDate(data.value?.trains || []))

/** 容量：显示原始数值，不换算成吨 */
const formatVolume = (kg: number) => {
  if (!kg) return ''
  return kg % 1 ? kg.toFixed(1) : String(Math.round(kg))
}

/** 日历格时长：分钟为主，超过 100 分钟转 h/m */
const formatCellDuration = (seconds: number) => {
  if (!seconds) return ''
  const mins = Math.max(1, Math.round(seconds / 60))
  if (mins < 100) return `${mins}分钟`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m ? `${h}h${m}m` : `${h}h`
}

/** 月度汇总时长：小时为主 */
const formatSummaryDuration = (seconds: number) => {
  if (!seconds) return '0h'
  if (seconds < 3600) return `${Math.max(1, Math.round(seconds / 60))}分钟`
  return `${(seconds / 3600).toFixed(1).replace(/\.0$/, '')}h`
}

const monthStats = computed(() => {
  const trains = (data.value?.trains || []).filter((train) =>
    String(train.date || '').startsWith(String(monthValue.value)),
  )
  const volume = trains.reduce((sum, train) => sum + (Number(train.volume) || 0), 0)
  const duration = trains.reduce((sum, train) => sum + (Number(train.duration) || 0), 0)
  return {
    countText: `${trains.length} 次`,
    durationText: formatSummaryDuration(duration),
    volumeText: volume ? formatVolume(volume) : '0',
  }
})

interface CalendarCell {
  day: number
  date: string
  other: boolean
  isToday: boolean
  volumeText: string
  durationText: string
  trains: HistoryTrain[]
}

const buildCells = (month: string): CalendarCell[] => {
  const [year, monthNum] = month.split('-').map(Number)
  const first = new Date(year, monthNum - 1, 1)
  const offset = (first.getDay() + 6) % 7
  const daysInMonth = new Date(year, monthNum, 0).getDate()
  const list: CalendarCell[] = []

  const pushDay = (dateObj: Date, other: boolean) => {
    const y = dateObj.getFullYear()
    const m = dateObj.getMonth() + 1
    const d = dateObj.getDate()
    const date = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const trains = other ? [] : byDate.value.get(date) || []
    const volume = trains.reduce((sum, train) => sum + (Number(train.volume) || 0), 0)
    const duration = trains.reduce((sum, train) => sum + (Number(train.duration) || 0), 0)
    list.push({
      day: d,
      date,
      other,
      isToday: date === todayKey,
      volumeText: volume ? formatVolume(volume) : '',
      durationText: duration ? formatCellDuration(duration) : '',
      trains,
    })
  }

  for (let i = 0; i < offset; i++) {
    pushDay(new Date(year, monthNum - 1, 1 - (offset - i)), true)
  }
  for (let day = 1; day <= daysInMonth; day++) {
    pushDay(new Date(year, monthNum - 1, day), false)
  }
  let next = 1
  while (list.length % 7 !== 0) {
    pushDay(new Date(year, monthNum, next), true)
    next += 1
  }
  return list
}

/** 左右各预置一个月，供原生 swiper 左右滑动切换 */
const monthPanels = computed(() =>
  MONTH_OFFSETS.map((offset) => {
    const month = addMonth(monthValue.value, offset)
    return {
      month,
      cells: buildCells(month),
    }
  }),
)

/** ===== 训练色块 ===== */
const FALLBACK_COLORS = ['#cbb1f0', '#e7fca8', '#a4ebeb', '#fdc5b2', '#96ace2', '#fcd34d', '#bbf7d0', '#f9a8d4']

const parseHex = (hex: string): [number, number, number] | null => {
  const value = String(hex || '').trim()
  if (/^#[0-9a-fA-F]{6}$/.test(value)) {
    return [parseInt(value.slice(1, 3), 16), parseInt(value.slice(3, 5), 16), parseInt(value.slice(5, 7), 16)]
  }
  if (/^#[0-9a-fA-F]{3}$/.test(value)) {
    return [
      parseInt(value[1] + value[1], 16),
      parseInt(value[2] + value[2], 16),
      parseInt(value[3] + value[3], 16),
    ]
  }
  return null
}

const colorOfTrain = (train: HistoryTrain) => {
  const templates = getTemplates()
  const tpl =
    templates.find((item) => item.id === train.templateId) ||
    templates.find((item) => item.name === train.templateKey || item.name === train.title)
  // 模版配色优先，改模版配色后历史色块跟着变；历史详情里手动改过色的记录保留手动色
  if (tpl?.color && !train.colorCustom) return tpl.color
  if (train.color) return train.color
  if (tpl?.color) return tpl.color
  let hash = 0
  const source = train.title || train.templateKey || '训练'
  for (let i = 0; i < source.length; i++) hash = (hash * 31 + source.charCodeAt(i)) >>> 0
  return FALLBACK_COLORS[hash % FALLBACK_COLORS.length]
}

const chipStyle = (train: HistoryTrain) => {
  const color = colorOfTrain(train)
  const rgb = parseHex(color)
  if (!rgb) return { background: 'rgba(76, 139, 245, 0.16)', color: '#284b7a' }
  return {
    background: `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.3)`,
    color: '#263a55',
  }
}

/** 训练日格子用模板色做很淡的底色，保持浅色轻盈 */
const cellTintStyle = (cell: CalendarCell) => {
  if (!cell.trains.length || cell.other || cell.isToday) return {}
  const rgb = parseHex(colorOfTrain(cell.trains[0]))
  if (!rgb) return {}
  return {
    backgroundColor: `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.09)`,
    borderColor: `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.16)`,
  }
}

const openMonthPicker = () => {
  monthPickerRef.value?.open()
}

const openDay = (cell: CalendarCell) => {
  if (!cell.trains.length) return
  uni.navigateTo({ url: `/pages/history/detail/index?date=${cell.date}` })
}

const reload = async () => {
  loading.value = true
  error.value = ''
  try {
    data.value = await loadHistory(true)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '历史数据加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

const refreshActive = () => {
  const active = getActiveSession()
  activeText.value = active ? formatDuration(active.elapsed) : ''
}

const resumeWorkout = () => {
  uni.navigateTo({ url: '/pages/workout/index?resume=1' })
}

/** ===== 开始训练：选择模板弹层 ===== */
const OFFICIAL_FOLDER_ORDER = ['1749899626078', '1731580472501']
const templatePopupRef = ref<any>(null)
const pickerTemplates = ref<WorkoutTemplate[]>([])
const pickerFolders = ref<TemplateFolder[]>([])

interface PickerGroup {
  id: string
  name: string
  items: WorkoutTemplate[]
}

const byTemplateOrder = (a: WorkoutTemplate, b: WorkoutTemplate) => {
  const ia = Number(a.id)
  const ib = Number(b.id)
  if (Number.isFinite(ia) && Number.isFinite(ib) && ia !== ib) return ia - ib
  return 0
}

const pickerGroups = computed<PickerGroup[]>(() => {
  const folders = pickerFolders.value.slice().sort((a, b) => {
    const ia = OFFICIAL_FOLDER_ORDER.indexOf(a.id)
    const ib = OFFICIAL_FOLDER_ORDER.indexOf(b.id)
    if (ia >= 0 && ib >= 0) return ia - ib
    if (ia >= 0) return -1
    if (ib >= 0) return 1
    return 0
  })
  const result: PickerGroup[] = []
  folders.forEach((folder) => {
    const items = pickerTemplates.value
      .filter((tpl) => tpl.folderId === folder.id)
      .slice()
      .sort(byTemplateOrder)
    if (items.length) result.push({ id: folder.id, name: folder.name, items })
  })
  const knownIds = new Set(folders.map((folder) => folder.id))
  const ungrouped = pickerTemplates.value
    .filter((tpl) => !tpl.folderId || !knownIds.has(tpl.folderId))
    .slice()
    .sort(byTemplateOrder)
  if (ungrouped.length) result.push({ id: '__mine__', name: '我的模版集', items: ungrouped })
  return result
})

const openTemplatePicker = () => {
  pickerTemplates.value = getTemplates().slice()
  pickerFolders.value = getTemplateFolders(pickerTemplates.value)
  nextTick(() => templatePopupRef.value?.open())
}

const startWithTemplate = (tpl: WorkoutTemplate) => {
  templatePopupRef.value?.close()
  uni.navigateTo({ url: `/pages/workout/index?templateId=${tpl.id}` })
}

const goTemplatePage = () => {
  templatePopupRef.value?.close()
  uni.navigateTo({ url: '/pages/template/index' })
}

/** 浅色顶栏下把 App 状态栏文字改为深色，离开页面恢复 */
const setAppStatusBarDark = (dark: boolean) => {
  // #ifdef APP-PLUS
  try {
    plus.navigator.setStatusBarStyle(dark ? 'dark' : 'light')
  } catch (e) {
    // ignore
  }
  // #endif
}

onShow(async () => {
  setAppStatusBarDark(true)
  refreshActive()
  const cached = getCachedHistory()
  if (cached) data.value = cached
  error.value = ''
  if (cached) return
  loading.value = true
  try {
    data.value = await loadHistory()
  } catch (err) {
    error.value = err instanceof Error ? err.message : '历史数据加载失败，请稍后重试'
  } finally {
    loading.value = false
    refreshActive()
  }
})

onHide(() => {
  setAppStatusBarDark(false)
})
</script>

<style lang="scss" scoped>
$blue: #3d7eff;
$text-main: #1c2634;
$text-gray: #7a8798;
$text-weak: #c8d1dd;
$page-bg: #f5f7fa;

.page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: $page-bg;
  box-sizing: border-box;
}

.page :deep(.nav-warp) {
  box-shadow: none;
}

.page :deep(.title-name) {
  font-size: 30rpx;
  font-weight: 500;
  letter-spacing: 1rpx;
}

.page :deep(.home) {
  color: $text-main;
}

/* ===== 右上角月份 ===== */
.month-trigger {
  display: flex;
  align-items: center;
  gap: 6rpx;
  height: 48rpx;
  padding: 0 14rpx 0 18rpx;
  border-radius: 999rpx;
  background: #ffffff;
  border: 1rpx solid #e1e9f3;
  box-shadow: 0 2rpx 8rpx rgba(35, 72, 120, 0.04);

  &__text {
    font-size: 22rpx;
    line-height: 1;
    color: #2b3a4d;
    font-variant-numeric: tabular-nums;
  }

  &__icon {
    font-size: 18rpx;
    color: #8c9aaf;
  }
}

/* ===== 月度概览 ===== */
.stats {
  flex-shrink: 0;
  display: flex;
  gap: 8rpx;
  margin: 8rpx 12rpx 0;
}

.stat-card {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: 14rpx 12rpx 12rpx;
  border-radius: 18rpx;
  background: #ffffff;
  border: 1rpx solid #edf2f8;
  box-shadow: 0 4rpx 14rpx rgba(31, 62, 102, 0.035);

  &__label {
    font-size: 18rpx;
    line-height: 1.2;
    color: #8d9aae;
  }

  &__value {
    margin-top: 8rpx;
    font-size: 28rpx;
    font-weight: 500;
    line-height: 1.15;
    color: #2c4a70;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
}

/* ===== 月历卡片 ===== */
.calendar-card {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  margin: 12rpx 12rpx calc(104rpx + env(safe-area-inset-bottom));
  padding: 16rpx 0 0;
  border-radius: 24rpx;
  background: #ffffff;
  border: 1rpx solid #edf2f8;
  box-shadow: 0 6rpx 22rpx rgba(31, 62, 102, 0.045);
  overflow: hidden;

  &__head {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    padding: 0 14rpx 6rpx;
  }

  &__title {
    font-size: 28rpx;
    font-weight: 500;
    line-height: 1.3;
    color: $text-main;
  }

  &__hint {
    flex-shrink: 0;
    padding: 8rpx 0 16rpx;
    text-align: center;
    font-size: 18rpx;
    color: #a4afbe;
  }
}

/* ===== 星期行 ===== */
.week {
  flex-shrink: 0;
  display: flex;
  padding: 6rpx 6rpx 4rpx;

  &__day {
    flex: 1;
    text-align: center;
    font-size: 20rpx;
    color: #98a5b7;
    line-height: 1.4;
  }
}

/* ===== 月历 ===== */
.calendar-swiper {
  flex: 1;
  width: 100%;
  height: 0;
  min-height: 0;
}

.calendar-slide {
  height: 100%;
}

.body {
  height: 100%;
}

.grid {
  display: flex;
  flex-wrap: wrap;
  padding: 2rpx 6rpx 0;
}

.cell {
  width: 14.2857%;
  min-height: 160rpx;
  padding: 6rpx 2rpx 8rpx;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  border-radius: 16rpx;
  border: 1rpx solid transparent;

  &--today {
    background: #eef4ff;
    border-color: #c9dcff;
  }

  &__daywrap {
    flex-shrink: 0;
    height: 38rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__day {
    font-size: 24rpx;
    color: #273445;
    line-height: 1;

    &--other {
      color: $text-weak;
    }

    &--today {
      color: #ffffff;
      font-size: 21rpx;
      font-weight: 500;
    }
  }

  &__today {
    width: 40rpx;
    height: 40rpx;
    border-radius: 50%;
    background: #4d84e8;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__body {
    width: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    margin-top: 3rpx;
  }

  &__tpls {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 3rpx;
    margin-top: 5rpx;
  }

  &__more {
    font-size: 15rpx;
    line-height: 1.1;
    color: #8d9aae;
    text-align: center;
  }

  &__metrics {
    margin-top: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rpx;
  }

  &__metric {
    font-size: 16rpx;
    line-height: 1.2;
    color: #7b899c;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;

    &--vol {
      color: #2f4d74;
      font-weight: 500;
    }
  }
}

.tpl-chip {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  width: 100%;
  padding: 3rpx 2rpx;
  box-sizing: border-box;
  border-radius: 7rpx;
  font-size: 17rpx;
  line-height: 1.15;
  text-align: center;
  overflow: hidden;
  word-break: break-all;
}

.notice {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 10rpx 12rpx 0;
  padding: 12rpx 14rpx;
  border-radius: 14rpx;
  background: #ffffff;
  border: 1rpx solid #e7eef7;

  &__text {
    flex: 1;
    font-size: 20rpx;
    color: #7a8798;
    line-height: 1.4;
  }

  &__btn {
    flex-shrink: 0;
    margin-left: 16rpx;
    padding: 8rpx 18rpx;
    border-radius: 999rpx;
    background: #eef4ff;
    color: #3d7eff;
    font-size: 20rpx;
    line-height: 1.2;
  }
}

.loading {
  flex-shrink: 0;
  padding: 14rpx 0 4rpx;
  text-align: center;

  &__text {
    font-size: 20rpx;
    color: #8d9aae;
  }
}

.tail {
  height: 16rpx;
}

/* ===== 训练进行中悬浮球 ===== */
.train-ball {
  position: fixed;
  right: 24rpx;
  bottom: calc(122rpx + env(safe-area-inset-bottom));
  z-index: 40;
  display: flex;
  align-items: center;
  padding: 12rpx 18rpx;
  border-radius: 999rpx;
  background: #ffffff;
  border: 2rpx solid #c9dcff;
  box-shadow: 0 8rpx 24rpx rgba(61, 126, 255, 0.14);

  &__text {
    display: flex;
    flex-direction: column;
    margin-right: 14rpx;
  }

  &__label {
    font-size: 19rpx;
    color: #7d8da4;
  }

  &__time {
    font-size: 30rpx;
    font-weight: 500;
    color: $blue;
    line-height: 1.2;
    font-variant-numeric: tabular-nums;
  }

  &__arrow {
    width: 50rpx;
    height: 50rpx;
    border-radius: 50%;
    background: #eef4ff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 26rpx;
    color: $blue;
  }
}

/* ===== 开始训练加号胶囊 ===== */
.start-fab {
  position: fixed;
  right: 24rpx;
  bottom: calc(24rpx + env(safe-area-inset-bottom));
  z-index: 40;
  display: flex;
  align-items: center;
  height: 74rpx;
  padding: 0 24rpx 0 12rpx;
  border-radius: 999rpx;
  background: #f7faff;
  border: 2rpx solid #d4e4ff;
  box-shadow: 0 8rpx 22rpx rgba(61, 126, 255, 0.16);
  transition: transform 0.15s ease, opacity 0.15s ease;

  &:active {
    transform: scale(0.96);
    opacity: 0.9;
  }

  &__plus {
    position: relative;
    flex-shrink: 0;
    width: 46rpx;
    height: 46rpx;
    margin-right: 8rpx;
    border-radius: 50%;
    background: #eaf3ff;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__bar {
    position: absolute;
    border-radius: 999rpx;
    background: $blue;
  }

  &__bar--h {
    width: 20rpx;
    height: 4rpx;
  }

  &__bar--v {
    width: 4rpx;
    height: 20rpx;
  }

  &__label {
    font-size: 25rpx;
    line-height: 1;
    color: $blue;
    white-space: nowrap;
  }
}

/* ===== 选择模板弹层 ===== */
.page :deep(.cont-warp) {
  max-height: 76vh;
}

.page :deep(.popup-content) {
  min-height: 0;
}

.tpl-picker {
  padding: 8rpx $commonPadding calc(28rpx + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, #f8fbff 0%, #ffffff 32%);
}

.tpl-picker__group-name {
  display: block;
  margin: 20rpx 0 10rpx 6rpx;
  font-size: 22rpx;
  letter-spacing: 1rpx;
  color: #98a4b5;
}

.tpl-picker__group:first-child .tpl-picker__group-name {
  margin-top: 6rpx;
}

.tpl-item {
  display: flex;
  align-items: center;
  padding: 22rpx 20rpx;
  margin-bottom: 12rpx;
  background: #ffffff;
  border: 1px solid #edf1f6;
  border-radius: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(31, 62, 102, 0.03);
  transition: background 0.15s ease, transform 0.15s ease;

  &:active {
    background: #f4f8ff;
    transform: scale(0.995);
  }

  &__dot {
    flex-shrink: 0;
    width: 16rpx;
    height: 16rpx;
    border-radius: 50%;
    margin-right: 18rpx;
  }

  &__main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }

  &__name {
    font-size: 29rpx;
    font-weight: 500;
    line-height: 1.35;
    color: #1c2430;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__meta {
    margin-top: 6rpx;
    font-size: 22rpx;
    line-height: 1.3;
    color: #8b97a8;
  }

  &__go {
    flex-shrink: 0;
    margin-left: 16rpx;
    padding: 8rpx 18rpx;
    border-radius: 999rpx;
    background: #eef5ff;
    font-size: 22rpx;
    line-height: 1.2;
    color: #2f7ae5;
  }
}

.tpl-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 72rpx 0 48rpx;
  text-align: center;

  &__title {
    font-size: 28rpx;
    color: #3a4656;
  }

  &__desc {
    margin-top: 10rpx;
    font-size: 23rpx;
    color: #95a1b2;
  }

  &__btn {
    margin-top: 32rpx;
    height: 72rpx;
    line-height: 72rpx;
    padding: 0 44rpx;
    border-radius: 999rpx;
    background: $theme-gradient;
    font-size: 25rpx;
    color: #ffffff;
  }
}
</style>