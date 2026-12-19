<template>
  <view class="page" :style="[{ paddingTop: statusBarHeight + 'px' }, themeVarsRef]">
    <view class="header">
      <view class="header__back" @click="goBack">‹</view>
      <view class="header__titles">
        <view class="header__title">统计报表</view>
        <view class="header__sub">看见坚持的轨迹</view>
      </view>
    </view>

    <view class="overview">
      <view class="stat-card">
        <text class="stat-card__value">{{ overview.recordCount }}</text>
        <text class="stat-card__label">记录次数</text>
      </view>
      <view class="stat-card">
        <text class="stat-card__value">{{ overview.recordDays }}</text>
        <text class="stat-card__label">记录天数</text>
      </view>
      <view class="stat-card">
        <text class="stat-card__value">{{ overview.checkinDays }}</text>
        <text class="stat-card__label">打卡天数</text>
      </view>
      <view class="stat-card">
        <text class="stat-card__value">{{ overview.noteCount }}</text>
        <text class="stat-card__label">备注条数</text>
      </view>
    </view>

    <view class="card">
      <view class="card__head">
        <text class="card__title">各选项次数</text>
        <view class="month-switch">
          <text class="month-switch__btn" @click="changeMonth(-1)">‹</text>
          <text class="month-switch__text">{{ monthTitle }}</text>
          <text class="month-switch__btn" @click="changeMonth(1)">›</text>
        </view>
      </view>

      <view v-if="counts.length" class="count-list">
        <view v-for="item in counts" :key="item.option.id" class="count-item">
          <view class="count-item__head">
            <view class="count-item__name">
              <text class="iconfont icon" :class="item.option.icon" :style="{ color: item.option.color }" />
              <text>{{ item.option.name }}</text>
            </view>
            <text class="count-item__value">{{ item.count }} 次</text>
          </view>
          <view class="count-item__track">
            <view
              class="count-item__fill"
              :style="{ width: countWidth(item.count), backgroundColor: item.option.color }"
            />
          </view>
        </view>
      </view>
      <common-empty v-else title="本月还没有记录" small />
    </view>

    <view class="card">
      <view class="card__head">
        <text class="card__title">星期分布</text>
        <text class="card__tip">{{ monthTitle }}</text>
      </view>

      <view class="weekday-chart">
        <view v-for="(count, index) in weekdayCounts" :key="index" class="weekday-chart__col">
          <text class="weekday-chart__value">{{ count || '' }}</text>
          <view class="weekday-chart__bar-wrap">
            <view class="weekday-chart__bar" :style="weekdayBarStyle(count)" />
          </view>
          <text class="weekday-chart__label">{{ weekdayLabels[index] }}</text>
        </view>
      </view>
    </view>

    <view class="card">
      <view class="card__head">
        <text class="card__title">连续天数 / 戒断</text>
        <text class="card__tip">截至今天</text>
      </view>

      <view v-if="streaks.length" class="streak-list">
        <view v-for="item in streaks" :key="item.option.id" class="streak-item">
          <view class="streak-item__name">
            <text class="iconfont icon" :class="item.option.icon" :style="{ color: item.option.color }" />
            <text>{{ item.option.name }}</text>
          </view>
          <view class="streak-item__nums">
            <view class="streak-item__num">
              <text class="streak-item__value">{{ item.currentDays === null ? '—' : item.currentDays }}</text>
              <text class="streak-item__unit">天未记录</text>
            </view>
            <view class="streak-item__num">
              <text class="streak-item__value">{{ item.longestDays }}</text>
              <text class="streak-item__unit">最长戒断</text>
            </view>
          </view>
        </view>
      </view>
      <common-empty v-else title="暂无选项" small />
    </view>

    <view class="card">
      <view class="card__head">
        <text class="card__title">近 30 天趋势</text>
        <text class="card__tip">每日记录次数</text>
      </view>

      <view class="chart">
        <view v-for="item in trend" :key="item.date" class="chart__col">
          <view class="chart__bar" :style="barStyle(item.count)" />
        </view>
      </view>
      <view class="chart__labels">
        <text>{{ trendStart }}</text>
        <text>{{ trendEnd }}</text>
      </view>
    </view>

    <view class="card notes-entry" @click="goNotes">
      <view class="card__head">
        <text class="card__title">历史备注</text>
        <text class="card__tip">{{ notes.length }} 条 · 查看全部 ›</text>
      </view>

      <view v-if="notePreview.length" class="note-preview">
        <view v-for="item in notePreview" :key="item.date" class="note-preview__item">
          <view class="note-preview__head">
            <text class="note-preview__date">{{ getDateTitle(item.date) }}</text>
            <text v-if="item.checked" class="note-preview__checked">✓</text>
          </view>
          <text class="note-preview__text">{{ item.note }}</text>
        </view>
      </view>
      <common-empty v-else title="还没有备注" small />
    </view>

  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import {
  addMonth,
  getDateTitle,
  getMonthKey,
  getMonthTitle,
  getStatusBarHeight,
  getToday,
  parseDate,
} from '@/shared'
import {
  getDailyTotals,
  getDayNotes,
  getMonthCounts,
  getMonthDayMarks,
  getMonthRecords,
  getStreaks,
  type DailyTotal,
  type DayMark,
  type OptionCount,
  type OptionStreak,
} from '@/shared/db'

const statusBarHeight = getStatusBarHeight()

const weekdayLabels = ['日', '一', '二', '三', '四', '五', '六']

const month = ref(getMonthKey(new Date()))
const counts = ref<OptionCount[]>([])
const streaks = ref<OptionStreak[]>([])
const trend = ref<DailyTotal[]>([])
const notes = ref<DayMark[]>([])
const weekdayCounts = ref<number[]>([0, 0, 0, 0, 0, 0, 0])
const overview = ref({ recordCount: 0, recordDays: 0, checkinDays: 0, noteCount: 0 })

const monthTitle = computed(() => getMonthTitle(month.value))
const trendStart = computed(() => (trend.value.length ? trend.value[0].date.slice(5) : ''))
const trendEnd = computed(() =>
  trend.value.length ? trend.value[trend.value.length - 1].date.slice(5) : '',
)
const notePreview = computed(() => notes.value.slice(0, 2))

const countWidth = (count: number) => {
  const max = Math.max(...counts.value.map((item) => item.count), 1)
  return `${Math.max(4, Math.round((count / max) * 100))}%`
}

const barStyle = (count: number) => {
  const max = Math.max(...trend.value.map((item) => item.count), 1)
  return {
    height: `${Math.max(4, Math.round((count / max) * 160))}rpx`,
    backgroundColor: count ? 'var(--color-primary)' : 'var(--color-bg-muted)',
  }
}

const weekdayBarStyle = (count: number) => {
  const max = Math.max(...weekdayCounts.value, 1)
  return {
    height: `${Math.max(4, Math.round((count / max) * 120))}rpx`,
    backgroundColor: count ? 'var(--color-secondary)' : 'var(--color-bg-muted)',
  }
}

const load = async () => {
  const [monthRecords, monthMarks, monthCounts, streakList, dailyTotals, noteList] = await Promise.all([
    getMonthRecords(month.value),
    getMonthDayMarks(month.value),
    getMonthCounts(month.value),
    getStreaks(),
    getDailyTotals(getToday(), 30),
    getDayNotes(),
  ])
  const perWeekday = [0, 0, 0, 0, 0, 0, 0]
  Object.entries(monthRecords).forEach(([date, ids]) => {
    perWeekday[parseDate(date).getDay()] += ids.length
  })
  weekdayCounts.value = perWeekday
  const marks = Object.values(monthMarks)
  overview.value = {
    recordCount: Object.values(monthRecords).reduce((total, ids) => total + ids.length, 0),
    recordDays: Object.keys(monthRecords).length,
    checkinDays: marks.filter((mark) => mark.checked).length,
    noteCount: noteList.length,
  }
  counts.value = monthCounts
  streaks.value = streakList
  trend.value = dailyTotals
  notes.value = noteList
}

onShow(() => {
  load()
})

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
  await load()
}

const goNotes = () => {
  uni.navigateTo({ url: '/pages/notes/index' })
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
  align-items: center;
  padding: 48rpx 8rpx 28rpx;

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
}

.overview {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-bottom: 8rpx;
}

.stat-card {
  width: calc(50% - 8rpx);
  margin-bottom: 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 28rpx 0;
  background: $color-surface;
  border-radius: $smallRadius;
  box-shadow: $card-shadow;

  &__value {
    font-size: 44rpx;
    font-weight: 700;
    color: $theme-color;
  }

  &__label {
    margin-top: 8rpx;
    font-size: 22rpx;
    color: $text-muted;
  }
}

.card {
  margin-bottom: 24rpx;
  padding: 28rpx 24rpx;
  background: $color-surface;
  border-radius: $smallRadius;
  box-shadow: $card-shadow;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24rpx;
  }

  &__title {
    font-size: 30rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__tip {
    font-size: 22rpx;
    color: $text-weak;
  }
}

.month-switch {
  display: flex;
  align-items: center;

  &__btn {
    width: 48rpx;
    height: 48rpx;
    line-height: 44rpx;
    text-align: center;
    border-radius: 50%;
    background: $color-bg;
    color: $text-secondary;
    font-size: 30rpx;
  }

  &__text {
    margin: 0 16rpx;
    font-size: 24rpx;
    color: $text-secondary;
  }
}

.icon {
  margin-right: 10rpx;
  font-size: 32rpx;
}

.count-item {
  & + & {
    margin-top: 24rpx;
  }

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12rpx;
  }

  &__name {
    display: flex;
    align-items: center;
    font-size: 26rpx;
    color: $text-body;
  }

  &__value {
    font-size: 24rpx;
    color: $text-muted;
  }

  &__track {
    height: 16rpx;
    border-radius: 999rpx;
    background: $color-bg-muted;
    overflow: hidden;
  }

  &__fill {
    height: 100%;
    border-radius: 999rpx;
    transition: width 0.3s ease;
  }
}

.streak-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 0;

  & + & {
    border-top: 1rpx solid $color-border;
  }

  &__name {
    display: flex;
    align-items: center;
    font-size: 26rpx;
    color: $text-body;
  }

  &__nums {
    display: flex;
  }

  &__num {
    display: flex;
    align-items: baseline;
    margin-left: 32rpx;
  }

  &__value {
    font-size: 32rpx;
    font-weight: 700;
    color: $text-title;
  }

  &__unit {
    margin-left: 6rpx;
    font-size: 20rpx;
    color: $text-muted;
  }
}

.weekday-chart {
  display: flex;
  align-items: flex-end;
  height: 170rpx;

  &__col {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
  }

  &__value {
    height: 28rpx;
    font-size: 20rpx;
    color: $text-muted;
  }

  &__bar-wrap {
    height: 120rpx;
    display: flex;
    align-items: flex-end;
  }

  &__bar {
    width: 14rpx;
    border-radius: 999rpx;
    transition: height 0.3s ease;
  }

  &__label {
    margin-top: 8rpx;
    font-size: 20rpx;
    color: $text-muted;
  }
}

.chart {
  display: flex;
  align-items: flex-end;
  height: 180rpx;

  &__col {
    flex: 1;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    height: 100%;
  }

  &__bar {
    width: 10rpx;
    border-radius: 999rpx;
    transition: height 0.3s ease;
  }

  &__labels {
    display: flex;
    justify-content: space-between;
    margin-top: 12rpx;
    font-size: 20rpx;
    color: $text-weak;
  }
}

.notes-entry {
  padding-bottom: 16rpx;
}

.note-preview {
  &__item {
    padding: 18rpx 0;

    & + & {
      border-top: 1rpx solid $color-border;
    }
  }

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__date {
    font-size: 22rpx;
    color: $text-muted;
  }

  &__checked {
    font-size: 22rpx;
    font-weight: 700;
    color: $success-color;
  }

  &__text {
    display: block;
    margin-top: 8rpx;
    font-size: 26rpx;
    line-height: 38rpx;
    color: $text-body;
  }
}
</style>
