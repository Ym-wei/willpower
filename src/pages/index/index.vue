<template>
  <view class="page" :style="[{ paddingTop: statusBarHeight + 'px' }, themeVarsRef]">
    <view class="header">
      <view class="header__left">
        <view class="header__back" @click="goBack">‹</view>
        <view class="header__titles">
          <view class="header__title">意志力打卡</view>
          <view class="header__sub">记录每一次自律与坚持</view>
        </view>
      </view>
      <view class="header__right">
        <view class="header__entry" @click="goStats">
          <text class="header__entry-text">统计</text>
        </view>
        <view class="streak">
          <text class="streak__label">已保持</text>
          <view class="streak__value"
            >{{ streakDays === null ? '—' : streakDays }}
            <text class="streak__unit">天</text>
          </view>
        </view>
      </view>
    </view>

    <view class="card calendar" @touchstart="onTouchStart" @touchend="onTouchEnd">
      <view class="month-bar">
        <view class="month-bar__btn" @click="changeMonth(-1)">‹</view>
        <view class="month-bar__title" @click="goToday">{{ monthTitle }}</view>
        <view class="month-bar__btn" @click="changeMonth(1)">›</view>
      </view>

      <view class="week-row">
        <view v-for="week in weekdays" :key="week" class="week-row__item">{{ week }}</view>
      </view>

      <view class="days">
        <view
          v-for="(cell, index) in cells"
          :key="index"
          class="day"
          :class="{
            'day--empty': !cell,
            'day--today': cell && cell.date === today,
            'day--active': cell && cell.date === selectedDate,
            'day--future': cell && cell.date > today,
            'day--weekend': cell && isWeekendDate(cell.date),
          }"
          @click="cell && selectDate(cell.date)"
        >
          <template v-if="cell">
            <view v-if="hasNote(cell.date)" class="day__note-dot" />
            <text class="day__num">{{ cell.day }}</text>
            <view class="day__icons">
              <text
                v-for="option in markedOptions(cell.date).slice(0, 3)"
                :key="option.id"
                class="iconfont day__icon"
                :class="option.icon"
                :style="{ color: option.color }"
              />
            </view>
            <!-- 经期：实际日深红条，预测日浅红条 -->
            <view v-if="periodActualDays.has(cell.date)" class="day__period-bar" />
            <view v-else-if="periodPredictedDays.has(cell.date)" class="day__period-bar day__period-bar--next" />
          </template>
        </view>
      </view>

      <view class="calendar__summary">
        <text class="calendar__stat">已记录 <text class="calendar__stat-num">{{ monthDayCount }}</text> 天</text>
        <text class="calendar__stat">共 <text class="calendar__stat-num">{{ monthRecordCount }}</text> 次</text>
      </view>
      <view v-if="periodTip" class="calendar__period">{{ periodTip }}</view>
    </view>

    <!-- 底部记录入口：未来日期不展示，过去日期为编辑并需确认 -->
    <view v-if="selectedDate <= today" class="record-bar">
      <view class="record-bar__btn" @click="openRecordPopup">{{ isPastDate ? '编辑记录' : '新增记录' }}</view>
    </view>

    <common-popup
      ref="addPopupRef"
      title="新增选项"
      height="470rpx"
      btn-name="添加"
      show-bottom
      @submit="onSubmitOption"
    >
      <view class="add-form">
        <input v-model="newOptionName" class="add-form__input" placeholder="例如：熬夜、刷短视频" maxlength="12" />
        <view class="add-form__icons">
          <view
            v-for="icon in iconOptions"
            :key="icon"
            class="icon-item"
            :class="{ 'icon-item--active': icon === newOptionIcon }"
            @click="newOptionIcon = icon"
          >
            <text class="iconfont" :class="icon" />
          </view>
        </view>
      </view>
    </common-popup>

    <common-popup ref="recordPopupRef" :title="recordPopupTitle" height="70vh" @close="saveNote">
      <view class="record-form">
        <view class="record-form__tip">{{ recordPopupTip }}</view>
        <view v-if="!options.length" class="record-form__empty">还没有选项，点「＋ 新增选项」添加一个</view>
        <view class="options">
          <view
            v-for="option in options"
            :key="option.id"
            class="option"
            :class="{ 'option--on': isDraftChecked(option.id) }"
            :style="draftOptionStyle(option)"
            @click="toggleDraft(option.id)"
          >
            <text class="iconfont option__icon" :class="option.icon" :style="{ color: option.color }" />
            <text class="option__name">{{ option.name }}</text>
            <text class="option__check">{{ isDraftChecked(option.id) ? '✓' : '' }}</text>
          </view>
          <view class="option option--add" @click="openAddOptionFromRecord">＋ 新增选项</view>
        </view>
        <view class="record-form__note">
          <textarea
            v-model="noteDraft"
            class="record-form__input"
            placeholder="添加备注..."
            maxlength="100"
            auto-height
            @blur="saveNote"
          />
        </view>

        <view class="period">
          <view class="period__head">
            <text class="period__title">经期</text>
            <text class="period__hint">{{ periodSelectedText }}</text>
          </view>
          <view v-if="periodRecordOfDay" class="period__row">
            <text class="period__desc">{{ periodRecordOfDay.start }} ~ {{ periodRecordOfDay.end }}</text>
            <view class="period__del" @click="onRemovePeriod">删除</view>
          </view>
          <view v-else class="period__row">
            <view class="period__len">
              <text class="period__len-label">持续</text>
              <view class="period__step" @click="changePeriodLength(-1)">−</view>
              <text class="period__len-value">{{ periodLength }} 天</text>
              <view class="period__step" @click="changePeriodLength(1)">＋</view>
            </view>
            <view class="period__btn" @click="onMarkPeriodStart">从这天开始</view>
          </view>
        </view>
      </view>
    </common-popup>
  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import {
  addMonth,
  buildMonthCells,
  getDateTitle,
  getMonthKey,
  getMonthTitle,
  getStatusBarHeight,
  getThemeConfig,
  getToday,
  getWeekdayText,
} from '@/shared'
import {
  addOption,
  getDaysSinceOption,
  getMonthDayMarks,
  getMonthRecords,
  getOptions,
  setDayNote,
  toggleRecord,
  type CheckOption,
  type DayMark,
} from '@/shared/db'
import {
  addPeriod,
  findPeriodByDate,
  getPeriodMarksForMonth,
  getPeriodSettings,
  getPeriodStat,
  listPeriods,
  markReminded,
  removePeriod,
  savePeriodSettings,
  shouldRemindToday,
  type PeriodRecord,
  type PeriodSettings,
} from '@/shared/utils/period'

const weekdays = ['日', '一', '二', '三', '四', '五', '六']
const theme = getThemeConfig()
const palette = [theme.primary, theme.secondary, theme.accent, theme.gradientStart, theme.gradientEnd]
const iconOptions = ['icon-keaide', 'icon-wo', 'icon-jilu', 'icon-yundong-', 'icon-zhijin']

const today = getToday()
const month = ref(getMonthKey(new Date()))
const selectedDate = ref(today)
const statusBarHeight = getStatusBarHeight()

const options = ref<CheckOption[]>([])
const records = ref<Record<string, number[]>>({})
const marks = ref<Record<string, DayMark>>({})
const streakDays = ref<number | null>(null)
const noteDraft = ref('')

const addPopupRef = ref<any>(null)
const newOptionName = ref('')
const newOptionIcon = ref(iconOptions[0])
const recordPopupRef = ref<any>(null)
const draftIds = ref<number[]>([])
/** 从记录弹窗里新增选项时，保存后自动回到记录弹窗 */
const reopenRecordAfterAdd = ref(false)

/** 经期数据与预测 */
const periods = ref<PeriodRecord[]>([])
const periodSettings = ref<PeriodSettings>(getPeriodSettings())
const periodLength = ref(periodSettings.value.length)

const isPastDate = computed(() => selectedDate.value < today)

const monthTitle = computed(() => getMonthTitle(month.value))
const cells = computed(() => buildMonthCells(month.value))
const selectedTitle = computed(() => `${getDateTitle(selectedDate.value)} ${getWeekdayText(selectedDate.value)}`)
const monthDayCount = computed(() => Object.keys(records.value).length)
const monthRecordCount = computed(() => Object.values(records.value).reduce((total, ids) => total + ids.length, 0))

/** 记录弹窗标题与提示语 */
const recordPopupTitle = computed(() => `${isPastDate.value ? '编辑记录' : '新增记录'} · ${getDateTitle(selectedDate.value)}`)
const recordPopupTip = computed(() =>
  isPastDate.value ? '过去的日期，勾选后立即保存' : '勾选后立即保存，直接关闭弹窗即可'
)

/** 周期预测（记录不足时用默认周期） */
const periodStat = computed(() => getPeriodStat(periods.value, periodSettings.value, today))
const periodMarks = computed(() => getPeriodMarksForMonth(periods.value, periodStat.value, month.value))
const periodActualDays = computed(() => periodMarks.value.actual)
const periodPredictedDays = computed(() => periodMarks.value.predicted)
const periodRecordOfDay = computed(() => findPeriodByDate(periods.value, selectedDate.value))

const periodTip = computed(() => {
  const stat = periodStat.value
  if (!stat) return '记录一次经期后自动预测下次时间'
  if (stat.currentDay > 0) return ''
  if (stat.daysToNext <= 0) return `预计经期已到（${stat.nextStart}），记得记录`
  return `预计 ${stat.nextStart} 开始 · 还有 ${stat.daysToNext} 天`
})

const periodSelectedText = computed(() => {
  const record = periodRecordOfDay.value
  if (record) return `已记录 ${record.start} ~ ${record.end}`
  return `从 ${selectedDate.value} 开始标记`
})

const loadOptions = async () => {
  options.value = await getOptions()
}

const loadRecords = async () => {
  records.value = await getMonthRecords(month.value)
}

const loadMarks = async () => {
  marks.value = await getMonthDayMarks(month.value)
  noteDraft.value = marks.value[selectedDate.value]?.note || ''
}

const loadStreak = async () => {
  streakDays.value = await getDaysSinceOption('费纸巾')
}


onShow(async () => {
  loadPeriods()
  await Promise.all([loadOptions(), loadRecords(), loadMarks(), loadStreak()])
  checkPeriodRemind()
})

const goStats = () => {
  uni.navigateTo({ url: '/pages/stats/index' })
}

const goBack = () => {
  const pages = getCurrentPages()
  if (pages.length > 1) {
    uni.navigateBack()
  } else {
    uni.reLaunch({ url: '/pages/mine/index' })
  }
}

const changeMonth = async (delta: number) => {
  month.value = addMonth(month.value, delta)
  selectedDate.value = month.value === getMonthKey(new Date()) ? getToday() : `${month.value}-01`
  await Promise.all([loadRecords(), loadMarks()])
}

const goToday = async () => {
  month.value = getMonthKey(new Date())
  selectedDate.value = getToday()
  await Promise.all([loadRecords(), loadMarks()])
}

/** 日历区域左右滑动切换月份 */
const touchStart = ref({ x: 0, y: 0 })

const onTouchStart = (event: any) => {
  const touch = event.touches?.[0] || event.changedTouches?.[0]
  if (!touch) return
  touchStart.value = { x: touch.clientX ?? touch.pageX ?? 0, y: touch.clientY ?? touch.pageY ?? 0 }
}

const onTouchEnd = (event: any) => {
  const touch = event.changedTouches?.[0]
  if (!touch) return
  const dx = (touch.clientX ?? touch.pageX ?? 0) - touchStart.value.x
  const dy = (touch.clientY ?? touch.pageY ?? 0) - touchStart.value.y
  // 横向位移足够大且明显大于纵向，才视为切月，避免和页面滚动冲突
  if (Math.abs(dx) < 50 || Math.abs(dx) <= Math.abs(dy)) return
  changeMonth(dx < 0 ? 1 : -1)
}

const selectDate = (date: string) => {
  if (date > today) {
    uni.showToast({ title: '还不能记录未来哦', icon: 'none' })
    return
  }
  selectedDate.value = date
}


const hasNote = (date: string) => !!(marks.value[date]?.note || '')

/** 周六 / 周日单独着色 */
const isWeekendDate = (date: string) => {
  const [year, month, day] = date.split('-').map(Number)
  const weekday = new Date(year, (month || 1) - 1, day || 1).getDay()
  return weekday === 0 || weekday === 6
}

const markedOptions = (date: string) =>
  (records.value[date] || [])
    .map((optionId) => options.value.find((option) => option.id === optionId))
    .filter((option): option is CheckOption => !!option)

const hexToRgba = (hex: string, alpha: number) => {
  const value = hex.replace('#', '')
  const red = parseInt(value.slice(0, 2), 16)
  const green = parseInt(value.slice(2, 4), 16)
  const blue = parseInt(value.slice(4, 6), 16)
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`
}

const openAddOption = () => {
  newOptionName.value = ''
  newOptionIcon.value = iconOptions[0]
  addPopupRef.value?.open()
}

/** 在记录弹窗里新增选项：先收起记录弹窗，加完自动回到记录弹窗 */
const openAddOptionFromRecord = () => {
  reopenRecordAfterAdd.value = true
  recordPopupRef.value?.close()
  setTimeout(() => openAddOption(), 320)
}

const onSubmitOption = async () => {
  const name = newOptionName.value.trim()
  if (!name) {
    uni.showToast({ title: '请输入选项名称', icon: 'none' })
    return
  }
  if (options.value.some((option) => option.name === name)) {
    uni.showToast({ title: '选项已存在', icon: 'none' })
    return
  }
  try {
    await addOption(name, palette[options.value.length % palette.length], newOptionIcon.value)
    addPopupRef.value?.close()
    await loadOptions()
    if (reopenRecordAfterAdd.value) {
      reopenRecordAfterAdd.value = false
      // 新加的选项默认勾上，回到记录弹窗继续保存
      const created = options.value.find((option) => option.name === name)
      if (created && !draftIds.value.includes(created.id)) draftIds.value = [...draftIds.value, created.id]
      setTimeout(() => recordPopupRef.value?.open(), 320)
    }
  } catch (e) {
    console.error('add option error:', e)
    uni.showToast({ title: '添加失败，请重试', icon: 'none' })
  }
}

/** 弹窗内的勾选状态 */
const isDraftChecked = (optionId: number) => draftIds.value.includes(optionId)

const draftOptionStyle = (option: CheckOption) => {
  if (!isDraftChecked(option.id)) return {}
  return {
    borderColor: option.color,
    backgroundColor: hexToRgba(option.color, 0.1),
  }
}

/** 勾选即保存，不需要底部保存按钮 */
const toggleDraft = async (optionId: number) => {
  const date = selectedDate.value
  if (date > today) return
  const previous = [...draftIds.value]
  draftIds.value = isDraftChecked(optionId)
    ? draftIds.value.filter((id) => id !== optionId)
    : [...draftIds.value, optionId]
  try {
    await toggleRecord(date, optionId)
    await Promise.all([loadRecords(), loadStreak()])
  } catch (e) {
    console.error('toggle record error:', e)
    draftIds.value = previous
    uni.showToast({ title: '保存失败，请重试', icon: 'none' })
    await loadRecords()
  }
}

/** 打开记录弹窗：过去日期先确认，未来日期不出现入口 */
const openRecordPopup = () => {
  const date = selectedDate.value
  if (date > today) return
  const open = () => {
    draftIds.value = [...(records.value[date] || [])]
    noteDraft.value = marks.value[date]?.note || ''
    recordPopupRef.value?.open()
  }
  if (isPastDate.value) {
    uni.showModal({
      title: '确认编辑',
      content: `确定要编辑 ${selectedTitle.value} 的记录吗？`,
      success: (res) => {
        if (res.confirm) open()
      },
    })
    return
  }
  open()
}

/** 备注失焦或关闭弹窗时自动保存 */
const saveNote = async () => {
  const date = selectedDate.value
  const note = noteDraft.value.trim()
  const current = marks.value[date]
  if ((current?.note || '') === note) return
  marks.value = { ...marks.value, [date]: { date, checked: !!current?.checked, note } }
  try {
    await setDayNote(date, note)
  } catch (e) {
    console.error('save note error:', e)
    uni.showToast({ title: '备注保存失败', icon: 'none' })
    await loadMarks()
  }
}

const loadPeriods = () => {
  periods.value = listPeriods()
  periodSettings.value = getPeriodSettings()
  periodLength.value = periodSettings.value.length
}

const changePeriodLength = (delta: number) => {
  periodLength.value = Math.max(1, Math.min(15, periodLength.value + delta))
}

/** 以选中日期为开始日记录一段经期 */
const onMarkPeriodStart = () => {
  if (selectedDate.value > today) return
  periods.value = addPeriod(selectedDate.value, periodLength.value)
  periodSettings.value = { ...periodSettings.value, length: periodLength.value }
  savePeriodSettings({ length: periodLength.value })
  uni.showToast({ title: '已记录经期', icon: 'none' })
}

const onRemovePeriod = () => {
  const record = periodRecordOfDay.value
  if (!record) return
  uni.showModal({
    title: '删除经期记录',
    content: `确定删除 ${record.start} ~ ${record.end} 这段记录吗？`,
    success: (res) => {
      if (!res.confirm) return
      periods.value = removePeriod(record.id)
    },
  })
}

/** 临近预测日时每天提示一次 */
const checkPeriodRemind = () => {
  const stat = periodStat.value
  if (!periodSettings.value.remind || !stat) return
  if (stat.currentDay > 0) return
  if (stat.daysToNext > 2 || stat.daysToNext < 0) return
  if (!shouldRemindToday(today)) return
  markReminded(today)
  uni.showToast({
    title: stat.daysToNext === 0 ? '预计今天开始经期' : `预计还有 ${stat.daysToNext} 天经期`,
    icon: 'none',
    duration: 2500,
  })
}

</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 0 $commonPadding calc($commonPadding * 8);
  background: $color-bg;
  box-sizing: border-box;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $commonPadding $smallPadding;

  &__left {
    display: flex;
    align-items: center;
    gap: 16rpx;
  }

  &__back {
    width: 68rpx;
    height: 68rpx;
    line-height: 64rpx;
    text-align: center;
    border-radius: 50%;
    background: $color-surface;
    color: $text-secondary;
    font-size: 38rpx;
    box-shadow: $card-shadow;
  }

  &__title {
    font-size: 44rpx;
    font-weight: 700;
    color: $text-title;
    letter-spacing: 1rpx;
  }

  &__sub {
    margin-top: 6rpx;
    font-size: 22rpx;
    color: $text-muted;
  }

  &__right {
    display: flex;
    align-items: center;
    gap: 12rpx;
  }

  &__entry {
    display: flex;
    align-items: center;
    padding: $smallPadding $commonPadding;
    background: $theme-soft;
    border-radius: 24rpx;
  }

  &__entry-text {
    font-size: 24rpx;
    color: $theme-color;
    font-weight: 600;
  }

  &__entry-arrow {
    font-size: 24rpx;
    color: $theme-color;
    margin-left: 2rpx;
  }
}

.streak {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: $smallPadding $commonPadding;
  border-radius: 24rpx;
  background: $color-surface;
  box-shadow: $card-shadow;

  &__label {
    font-size: 20rpx;
    color: $text-muted;
  }

  &__value {
    display: flex;
    align-items: baseline;
    font-size: 40rpx;
    font-weight: 700;
    color: $theme-color;
    line-height: 1.1;
  }

  &__unit {
    margin-left: 4rpx;
    font-size: 20rpx;
    font-weight: 500;
    color: $text-muted;
  }
}

.card {
  background: $color-surface;
  border-radius: $smallRadius;
  padding: $commonPadding;
  box-shadow: $card-shadow;
}

.calendar {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: $commonPadding $smallPadding $smallPadding;

  & + & {
    margin-top: 24rpx;
  }
}

.month-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $smallPadding;

  &__title {
    font-size: 34rpx;
    font-weight: 700;
    color: $text-title;
    letter-spacing: 1rpx;
  }

  &__btn {
    width: 56rpx;
    height: 56rpx;
    line-height: 52rpx;
    text-align: center;
    border-radius: 50%;
    background: $color-bg-muted;
    color: $text-secondary;
    font-size: 34rpx;
  }
}

.week-row {
  display: flex;
  padding-bottom: $smallPadding;

  &__item {
    flex: 1;
    text-align: center;
    font-size: 22rpx;
    color: $text-muted;
    letter-spacing: 1rpx;
  }
}

.days {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  grid-auto-rows: 1fr;
}

.day {
  position: relative;
  min-height: 112rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: $commonPadding 0 $smallPadding;
  margin-bottom: $commonPadding;
  border-radius: $borderRadius;

  &--empty {
    opacity: 0;
  }

  &__note-dot {
    position: absolute;
    top: 16rpx;
    right: 18rpx;
    z-index: 2;
    width: 12rpx;
    height: 12rpx;
    border-radius: 50%;
    background: $accent-orange;
    border: 2rpx solid $color-surface;
    box-sizing: border-box;
  }

  &__num {
    position: relative;
    z-index: 1;
    font-size: 34rpx;
    line-height: 1.2;
    font-weight: 500;
    color: $text-title;
  }

  &__icons {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2rpx;
    margin-top: 10rpx;
  }

  &__icon {
    font-size: 38rpx;
    line-height: 40rpx;
  }

  &--weekend:not(.day--active):not(.day--today) .day__num {
    color: $text-muted;
  }

  &--today:not(.day--active) {
    background: rgba(var(--theme-color-rgb), 0.07);

    .day__num {
      color: $theme-color;
    }
  }

  &--future {
    .day__num {
      color: $text-weak;
    }

    .day__icons {
      opacity: 0.45;
    }
  }

  /* 经期标记：日期底部色条，实际日深红、预测日浅红 */
  &__period-bar {
    position: absolute;
    left: 50%;
    bottom: 10rpx;
    width: 28rpx;
    height: 4rpx;
    margin-left: -14rpx;
    border-radius: 2rpx;
    background: #e0485f;
    z-index: 2;

    &--next {
      background: rgba(224, 72, 95, 0.32);
    }
  }

  &--active {
    background: $theme-color;
    border-color: transparent;
    box-shadow: 0 10rpx 22rpx rgba(var(--theme-color-rgb), 0.3);

    .day__num {
      color: #ffffff;
      font-weight: 700;
    }

    .day__icon {
      color: #ffffff !important;
    }

    .day__period-bar {
      background: rgba(255, 255, 255, 0.75);

      &--next {
        background: rgba(255, 255, 255, 0.4);
      }
    }

    .day__note-dot {
      border-color: rgba(255, 255, 255, 0.9);
    }
  }
}

.calendar__summary {
  display: flex;
  justify-content: center;
  gap: 16rpx;
  margin-top: 16rpx;
}

.calendar__stat {
  padding: $smallPadding;
  border-radius: 999rpx;
  background: $color-bg-muted;
  font-size: 22rpx;
  color: $text-muted;
}

.calendar__stat-num {
  margin: 0 2rpx;
  font-weight: 700;
  color: $theme-color;
}

.calendar__period {
  margin-top: 8rpx;
  text-align: center;
  font-size: 22rpx;
  color: #d94f75;
}

.options {
  display: flex;
  flex-wrap: wrap;
}

.option {
  width: calc(50% - 8rpx);
  margin-bottom: 16rpx;
  display: flex;
  align-items: center;
  padding: $commonPadding $smallPadding;
  border-radius: $smallRadius;
  border: 2rpx solid $color-border;
  background: $color-surface-soft;
  box-sizing: border-box;

  &:nth-child(odd) {
    margin-right: 16rpx;
  }

  &__icon {
    margin-right: 12rpx;
    font-size: 32rpx;
  }

  &__name {
    flex: 1;
    font-size: 26rpx;
    color: $text-body;
  }

  &__check {
    width: 28rpx;
    text-align: right;
    font-size: 26rpx;
    font-weight: 700;
    color: $theme-color;
  }

  &--on &__name {
    font-weight: 600;
  }

  &--add {
    justify-content: center;
    border-style: dashed;
    background: $color-surface;
    color: $text-muted;
    font-size: 26rpx;
  }
}

.record-bar {
  position: fixed;
  left: $commonPadding;
  right: $commonPadding;
  bottom: calc(24rpx + env(safe-area-inset-bottom));
  z-index: 20;

  &__btn {
    height: 96rpx;
    line-height: 96rpx;
    text-align: center;
    border-radius: 48rpx;
    background: $theme-gradient;
    color: #ffffff;
    font-size: 30rpx;
    font-weight: 600;
    letter-spacing: 2rpx;
    box-shadow: 0 14rpx 30rpx rgba(var(--theme-color-rgb), 0.32);
  }
}

.record-form {
  &__tip {
    margin-bottom: 20rpx;
    font-size: 24rpx;
    color: $text-muted;
  }

  &__empty {
    padding: $commonPadding 0;
    text-align: center;
    font-size: 26rpx;
    color: $text-muted;
  }

  &__note {
    margin-top: 20rpx;
    padding: $smallPadding $commonPadding;
    border-radius: $smallRadius;
    background: $color-surface-soft;
  }

  &__input {
    width: 100%;
    min-height: 64rpx;
    font-size: 26rpx;
    line-height: 40rpx;
    color: $text-body;
  }
}

.period {
  margin-top: 20rpx;
  padding: $smallPadding $commonPadding;
  border-radius: $smallRadius;
  background: rgba(224, 86, 122, 0.08);

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__title {
    font-size: 26rpx;
    font-weight: 600;
    color: #d94f75;
  }

  &__hint {
    font-size: 22rpx;
    color: $text-muted;
  }

  &__row {
    margin-top: 16rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__desc {
    font-size: 24rpx;
    color: $text-secondary;
  }

  &__del {
    padding: $smallPadding $commonPadding;
    border-radius: 999rpx;
    background: $color-surface;
    font-size: 22rpx;
    color: $text-muted;
  }

  &__len {
    display: flex;
    align-items: center;
    gap: 12rpx;
  }

  &__len-label {
    font-size: 24rpx;
    color: $text-muted;
  }

  &__len-value {
    font-size: 24rpx;
    color: $text-body;
  }

  &__step {
    width: 48rpx;
    height: 48rpx;
    line-height: 44rpx;
    text-align: center;
    border-radius: 50%;
    background: $color-surface;
    color: $text-secondary;
    font-size: 28rpx;
  }

  &__btn {
    padding: $smallPadding $commonPadding;
    border-radius: $smallRadius;
    background: #d94f75;
    color: #ffffff;
    font-size: 24rpx;
    font-weight: 500;
  }
}

.add-form {
  &__input {
    height: 84rpx;
    padding: 0 $commonPadding;
    border-radius: $smallRadius;
    background: $color-bg;
    font-size: 28rpx;
    color: $text-title;
  }

  &__icons {
    display: flex;
    align-items: center;
    margin-top: 32rpx;
  }
}

.icon-item {
  width: 72rpx;
  height: 72rpx;
  margin-right: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: $smallRadius;
  border: 2rpx solid $color-border;
  background: $color-surface-soft;
  color: $text-secondary;
  font-size: 36rpx;
  box-sizing: border-box;

  &--active {
    border-color: $theme-color;
    color: $theme-color;
    background: rgba(var(--theme-color-rgb), 0.08);
  }
}
</style>
