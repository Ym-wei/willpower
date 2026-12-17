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

    <view class="card calendar">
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
          }"
          @click="cell && selectDate(cell.date)"
        >
          <template v-if="cell">
            <text v-if="isDayChecked(cell.date)" class="day__stamp">✓</text>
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
          </template>
        </view>
      </view>

      <view class="calendar__summary">本月已记录 {{ monthDayCount }} 天 · 共 {{ monthRecordCount }} 次</view>
    </view>

    <view class="card panel">
      <view class="panel__head">
        <view class="panel__date">
          {{ selectedTitle }}
          <text v-if="selectedDate === today" class="panel__today">今天</text>
        </view>
        <view class="panel__hint">长按选项可删除</view>
      </view>

      <view class="panel-body">
        <view class="panel-content" :class="{ 'panel-content--locked': isPastDate && !unlocked }">
          <view class="options">
            <view
              v-for="option in options"
              :key="option.id"
              class="option"
              :class="{ 'option--on': isChecked(selectedDate, option.id) }"
              :style="optionStyle(option)"
              @click="onToggle(option)"
              @longpress="onDeleteOption(option)"
            >
              <text class="iconfont option__icon" :class="option.icon" :style="{ color: option.color }" />
              <text class="option__name">{{ option.name }}</text>
              <text class="option__check">{{ isChecked(selectedDate, option.id) ? '✓' : '' }}</text>
            </view>
            <view class="option option--add" @click="openAddOption">＋ 新增选项</view>
          </view>

          <view
            class="checkin-btn"
            :class="{ 'checkin-btn--done': isDayChecked(selectedDate) }"
            @click="toggleDayCheckin"
          >
            {{ isDayChecked(selectedDate) ? '已打卡 · 点击取消' : '打卡' }}
          </view>

          <view class="note">
            <textarea
              v-model="noteDraft"
              class="note__input"
              placeholder="添加备注..."
              maxlength="100"
              auto-height
              @blur="saveNote"
            />
          </view>
        </view>

        <view v-if="isPastDate && !unlocked" class="lock" @click="unlockPastDate">
          <text class="iconfont icon-suo lock__icon" />
          <text class="lock__text">点击解锁编辑</text>
        </view>
      </view>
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
  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { computed, ref, watch } from 'vue'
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
  removeOption,
  setDayChecked,
  setDayNote,
  toggleRecord,
  type CheckOption,
  type DayMark,
} from '@/shared/db'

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
const unlocked = ref(false)

const isPastDate = computed(() => selectedDate.value < today)

const monthTitle = computed(() => getMonthTitle(month.value))
const cells = computed(() => buildMonthCells(month.value))
const selectedTitle = computed(() => `${getDateTitle(selectedDate.value)} ${getWeekdayText(selectedDate.value)}`)
const monthDayCount = computed(() => Object.keys(records.value).length)
const monthRecordCount = computed(() => Object.values(records.value).reduce((total, ids) => total + ids.length, 0))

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
  streakDays.value = await getDaysSinceOption('自慰')
}

watch(selectedDate, (date) => {
  noteDraft.value = marks.value[date]?.note || ''
})

onShow(async () => {
  await Promise.all([loadOptions(), loadRecords(), loadMarks(), loadStreak()])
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
  unlocked.value = false
  await Promise.all([loadRecords(), loadMarks()])
}

const goToday = async () => {
  month.value = getMonthKey(new Date())
  selectedDate.value = getToday()
  unlocked.value = false
  await Promise.all([loadRecords(), loadMarks()])
}

const selectDate = (date: string) => {
  if (date > today) {
    uni.showToast({ title: '还不能记录未来哦', icon: 'none' })
    return
  }
  selectedDate.value = date
  unlocked.value = false
}

const isChecked = (date: string, optionId: number) => (records.value[date] || []).includes(optionId)

const isDayChecked = (date: string) => !!marks.value[date]?.checked
const hasNote = (date: string) => !!(marks.value[date]?.note || '')

const toggleDayCheckin = async () => {
  const date = selectedDate.value
  if (date > today) {
    uni.showToast({ title: '还不能记录未来哦', icon: 'none' })
    return
  }
  const current = marks.value[date]
  const checked = !current?.checked
  marks.value = { ...marks.value, [date]: { date, checked, note: current?.note || '' } }
  try {
    await setDayChecked(date, checked)
  } catch (e) {
    console.error('set day checked error:', e)
    uni.showToast({ title: '保存失败，请重试', icon: 'none' })
    await loadMarks()
  }
}

const saveNote = async () => {
  const date = selectedDate.value
  const note = noteDraft.value.trim()
  const current = marks.value[date]
  if (!note && !current) return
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

const markedOptions = (date: string) =>
  (records.value[date] || [])
    .map((optionId) => options.value.find((option) => option.id === optionId))
    .filter((option): option is CheckOption => !!option)

const optionStyle = (option: CheckOption) => {
  if (!isChecked(selectedDate.value, option.id)) return {}
  return {
    borderColor: option.color,
    backgroundColor: hexToRgba(option.color, 0.1),
  }
}

const hexToRgba = (hex: string, alpha: number) => {
  const value = hex.replace('#', '')
  const red = parseInt(value.slice(0, 2), 16)
  const green = parseInt(value.slice(2, 4), 16)
  const blue = parseInt(value.slice(4, 6), 16)
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`
}

const applyToggle = async (option: CheckOption) => {
  const date = selectedDate.value
  const list = records.value[date] || []
  const next = list.includes(option.id) ? list.filter((id) => id !== option.id) : [...list, option.id]
  const map = { ...records.value }
  if (next.length) {
    map[date] = next
  } else {
    delete map[date]
  }
  records.value = map
  try {
    await toggleRecord(date, option.id)
    await loadStreak()
  } catch (e) {
    console.error('toggle record error:', e)
    uni.showToast({ title: '保存失败，请重试', icon: 'none' })
    await loadRecords()
  }
}

const unlockPastDate = () => {
  uni.showModal({
    title: '确认编辑',
    content: '确定要编辑过去日期的记录吗？',
    success: (res) => {
      if (res.confirm) unlocked.value = true
    },
  })
}

const onToggle = (option: CheckOption) => {
  if (selectedDate.value > today) {
    uni.showToast({ title: '还不能记录未来哦', icon: 'none' })
    return
  }
  applyToggle(option)
}

const openAddOption = () => {
  newOptionName.value = ''
  newOptionIcon.value = iconOptions[0]
  addPopupRef.value?.open()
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
  } catch (e) {
    console.error('add option error:', e)
    uni.showToast({ title: '添加失败，请重试', icon: 'none' })
  }
}

const onDeleteOption = (option: CheckOption) => {
  uni.showModal({
    title: '删除选项',
    content: `确定删除「${option.name}」吗？关联记录会一并删除`,
    success: async (res) => {
      if (!res.confirm) return
      try {
        await removeOption(option.id)
        await Promise.all([loadOptions(), loadRecords(), loadStreak()])
      } catch (e) {
        console.error('delete option error:', e)
        uni.showToast({ title: '删除失败，请重试', icon: 'none' })
      }
    },
  })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 0 $commonPadding 64rpx;
  background: $color-bg;
  box-sizing: border-box;
}

.header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 48rpx 8rpx 28rpx;

  &__left {
    display: flex;
    align-items: center;
  }

  &__back {
    width: 64rpx;
    height: 64rpx;
    margin-right: 8rpx;
    line-height: 60rpx;
    text-align: center;
    border-radius: 50%;
    background: $color-surface;
    color: $text-secondary;
    font-size: 40rpx;
    box-shadow: $card-shadow;
  }

  &__title {
    font-size: 48rpx;
    font-weight: 700;
    color: $text-title;
    letter-spacing: 2rpx;
  }

  &__sub {
    margin-top: 10rpx;
    font-size: 24rpx;
    color: $text-muted;
  }

  &__right {
    display: flex;
    align-items: center;
    gap: 20rpx;
  }

  &__entry {
    display: flex;
    align-items: center;
    padding: 10rpx 20rpx;
    background: $theme-soft;
    border-radius: 28rpx;
  }

  &__entry-text {
    font-size: 24rpx;
    color: $theme-color;
    font-weight: 500;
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
  padding: 8rpx 0;

  &__label {
    font-size: 22rpx;
    color: $text-muted;
    margin-right: 8rpx;
  }

  &__value {
    font-size: 44rpx;
    font-weight: 700;
    color: $theme-color;
    line-height: 1;
  }

  &__unit {
    margin-left: 6rpx;
    font-size: 22rpx;
    color: $text-muted;
  }
}

.card {
  background: $color-surface;
  border-radius: 24rpx;
  padding: 24rpx;
  box-shadow: $card-shadow;
}

.calendar {
  & + & {
    margin-top: 24rpx;
  }
}

.month-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8rpx 8rpx 20rpx;

  &__title {
    font-size: 32rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__btn {
    width: 64rpx;
    height: 64rpx;
    line-height: 60rpx;
    text-align: center;
    border-radius: 50%;
    background: $color-bg;
    color: $text-secondary;
    font-size: 40rpx;
  }
}

.week-row {
  display: flex;

  &__item {
    flex: 1;
    text-align: center;
    font-size: 22rpx;
    color: $text-muted;
    padding: 8rpx 0 16rpx;
  }
}

.days {
  display: flex;
  flex-wrap: wrap;
}

.day {
  position: relative;
  width: 14.2857%;
  height: 108rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 16rpx;

  &--empty {
    opacity: 0;
  }

  &__stamp {
    position: absolute;
    left: 0;
    top: 0;
    right: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 68rpx;
    font-weight: 700;
    line-height: 1;
    color: rgba(var(--theme-color-rgb), 0.18);
  }

  &__note-dot {
    position: absolute;
    top: 10rpx;
    right: 12rpx;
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
    font-size: 28rpx;
    color: $text-body;
  }

  &__icons {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    height: 34rpx;
    margin-top: 2rpx;
  }

  &__icon {
    font-size: 28rpx;
    line-height: 34rpx;
    margin: 0 2rpx;
  }

  &--today:not(.day--active) {
    background: rgba(var(--theme-color-rgb), 0.08);

    .day__num {
      color: $theme-color;
      font-weight: 700;
    }
  }

  &--future .day__num {
    color: $text-weak;
  }

  &--active {
    background: $theme-color;
    box-shadow: 0 8rpx 16rpx rgba(var(--theme-color-rgb), 0.28);

    .day__num {
      color: #ffffff;
      font-weight: 700;
    }

    .day__icon {
      color: #ffffff !important;
    }

    .day__stamp {
      color: rgba(var(--color-surface-rgb, 255, 255, 255), 0.35);
    }
  }
}

.calendar__summary {
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid $color-border;
  text-align: center;
  font-size: 24rpx;
  color: $text-muted;
}

.panel {
  margin-top: 24rpx;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24rpx;
  }

  &__date {
    font-size: 30rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__today {
    margin-left: 12rpx;
    padding: 2rpx 12rpx;
    border-radius: 999rpx;
    background: rgba(var(--theme-color-rgb), 0.1);
    color: $theme-color;
    font-size: 20rpx;
    font-weight: 400;
  }

  &__hint {
    font-size: 22rpx;
    color: $text-weak;
  }
}

.panel-body {
  position: relative;
}

.panel-content--locked {
  opacity: 0.35;
  pointer-events: none;
}

.lock {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  &__icon {
    font-size: 80rpx;
    color: $text-muted;
  }

  &__text {
    margin-top: 16rpx;
    padding: 6rpx 20rpx;
    border-radius: 999rpx;
    background: rgba(var(--color-surface-rgb, 255, 255, 255), 0.9);
    font-size: 24rpx;
    color: $text-muted;
  }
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
  padding: 22rpx 20rpx;
  border-radius: 16rpx;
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

.checkin-btn {
  margin-top: 8rpx;
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  border-radius: 44rpx;
  background: $theme-gradient;
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 600;
  box-shadow: 0 10rpx 20rpx rgba(var(--theme-color-rgb), 0.2);

  &--done {
    background: $success-color;
    box-shadow: 0 10rpx 20rpx rgba(16, 172, 132, 0.2);
  }
}

.note {
  margin-top: 20rpx;
  padding: 20rpx 24rpx;
  background: $color-surface-soft;
  border-radius: 16rpx;

  &__input {
    width: 100%;
    min-height: 64rpx;
    font-size: 26rpx;
    line-height: 40rpx;
    color: $text-body;
  }
}

.add-form {
  &__input {
    height: 84rpx;
    padding: 0 24rpx;
    border-radius: 14rpx;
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
  border-radius: 16rpx;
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
