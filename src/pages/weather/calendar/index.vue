<template>
  <common-nav-bar title="天气日历" />
  <view class="page" :style="[themeVarsRef]">
    <view v-if="loading && !data" class="state">正在获取天气…</view>

    <view v-else-if="error && !data" class="state">
      <text class="state__text">{{ error }}</text>
      <view class="state__btn" @click="load">重新获取</view>
    </view>

    <template v-else>
      <view class="range-card">
        <view class="range-card__head">
          <text class="iconfont icon-riqi range-card__icon" />
          <view class="range-card__texts">
            <text class="range-card__title">广州 · 白云</text>
            <text class="range-card__range">{{ rangeText }}</text>
          </view>
        </view>
        <text class="range-card__hint">左右滑动切换月份；点击日期查看详情。15 天内为逐日预报，16 天后为趋势，40 天后暂无数据</text>
      </view>

      <view class="month-head">
        <text
          class="month-head__btn"
          :class="{ 'month-head__btn--disabled': current === 0 }"
          @click="switchMonth(-1)"
        >‹</text>
        <text class="month-head__title">{{ activeMonth ? activeMonth.title : '' }}</text>
        <text
          class="month-head__btn"
          :class="{ 'month-head__btn--disabled': current === months.length - 1 }"
          @click="switchMonth(1)"
        >›</text>
      </view>

      <swiper class="swiper" :current="current" :circular="false" @change="onSwiperChange">
        <swiper-item v-for="month in months" :key="month.key">
          <view class="month">
            <view class="week">
              <text v-for="label in weekLabels" :key="label" class="week__item">{{ label }}</text>
            </view>
            <view v-for="(week, wi) in month.weeks" :key="wi" class="row">
              <view
                v-for="(cell, ci) in week"
                :key="ci"
                class="cell"
                :class="{
                  'cell--empty': !cell.date,
                  'cell--today': cell.today,
                  'cell--observed': cell.info && cell.info.observed,
                }"
                @click="showDetail(cell)"
              >
                <template v-if="cell.date">
                  <text class="cell__day">{{ cell.day }}</text>
                  <image
                    v-if="cell.iconUrl && !failedIcons[cell.date]"
                    class="cell__icon-img"
                    :src="cell.iconUrl"
                    mode="aspectFit"
                    @error="onIconError(cell.date)"
                  />
                  <text
                    v-else-if="cell.icon"
                    class="iconfont cell__icon"
                    :class="cell.icon"
                    :style="{ color: weatherIconColor(cell.icon) }"
                  />
                  <text class="cell__temp">{{ cell.temp }}</text>
                  <text v-if="cell.rain" class="cell__rain">{{ cell.rain }}</text>
                </template>
              </view>
            </view>
          </view>
        </swiper-item>
      </swiper>

      <view class="footer">
        <text class="footer__text">数据来源：中国天气网（中央气象台）</text>
        <text class="footer__refresh" @click="refresh">刷新</text>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { themeVarsRef } from '@/shared'
import {
  formatWeatherDate,
  formatWeek,
  getCalendarDays,
  weatherIconByText,
  weatherIconColor,
  weatherIconUrlByText,
  type CalendarDay,
} from '@/shared/utils/weather'

interface Cell {
  date: string
  day: number
  today: boolean
  icon: string
  iconUrl: string
  temp: string
  rain: string
  info: CalendarDay | null
}

const data = ref<{ days: CalendarDay[] } | null>(null)
const loading = ref(true)
const error = ref('')
const current = ref(0)
const weekLabels = ['日', '一', '二', '三', '四', '五', '六']

const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`)
const now = new Date()
const todayKey = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`
const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 44)
const endKey = `${endDate.getFullYear()}${pad(endDate.getMonth() + 1)}${pad(endDate.getDate())}`
const rangeText = `${formatWeatherDate(todayKey)} ~ ${formatWeatherDate(endKey)}`

const rainOf = (info: CalendarDay) => {
  const total = Number(info.rain || 0)
  return total > 0 ? `${Number(total.toFixed(1))}mm` : ''
}

const blankCell = (): Cell => ({
  date: '',
  day: 0,
  today: false,
  icon: '',
  iconUrl: '',
  temp: '',
  rain: '',
  info: null,
})

/** Meteocons 加载失败时回退 iconfont */
const failedIcons = ref<Record<string, boolean>>({})
const onIconError = (key: string) => {
  failedIcons.value[key] = true
}

const makeCell = (date: string, map: Record<string, CalendarDay>): Cell => {
  const info = map[date] || null
  return {
    date,
    day: Number(date.slice(6, 8)),
    today: date === todayKey,
    icon: info && info.weather ? weatherIconByText(info.weather) : '',
    iconUrl: info && info.weather ? weatherIconUrlByText(info.weather) : '',
    temp: info && info.max !== null && info.min !== null ? `${info.min}/${info.max}°` : '—',
    rain: info ? rainOf(info) : '',
    info,
  }
}

const months = computed(() => {
  const map: Record<string, CalendarDay> = {}
  ;(data.value?.days || []).forEach((day) => {
    map[day.date] = day
  })
  const list: { key: string; title: string; weeks: Cell[][] }[] = []
  let cursor = new Date(now.getFullYear(), now.getMonth(), 1)
  while (cursor.getTime() <= endDate.getTime()) {
    const year = cursor.getFullYear()
    const month = cursor.getMonth()
    const total = new Date(year, month + 1, 0).getDate()
    const cells: Cell[] = []
    for (let i = 0; i < new Date(year, month, 1).getDay(); i++) cells.push(blankCell())
    for (let d = 1; d <= total; d++) {
      const date = `${year}${pad(month + 1)}${pad(d)}`
      cells.push(date <= endKey ? makeCell(date, map) : blankCell())
    }
    while (cells.length % 7 !== 0) cells.push(blankCell())
    const weeks: Cell[][] = []
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
    list.push({ key: `${year}-${month + 1}`, title: `${year}年${month + 1}月`, weeks })
    cursor = new Date(year, month + 1, 1)
  }
  return list
})

const activeMonth = computed(() => months.value[current.value] || null)

const onSwiperChange = (e: any) => {
  current.value = Number(e?.detail?.current || 0)
}

const switchMonth = (delta: number) => {
  const next = current.value + delta
  if (next < 0 || next >= months.value.length) return
  current.value = next
}

const showDetail = (cell: Cell) => {
  if (!cell.date) return
  const info = cell.info
  const title = `${formatWeatherDate(cell.date)} ${info ? formatWeek(info.week) : ''}`
  if (!info) {
    uni.showModal({ title, content: '暂无数据（中国天气网最多提供 40 天预报，历史实况仅当月最近几天）', showCancel: false })
    return
  }
  const lines: string[] = []
  if (info.observed) lines.push('实况数据')
  if (info.weather) lines.push(`天气：${info.weather}`)
  lines.push(`温度：${info.min ?? '—'}° ~ ${info.max ?? '—'}°`)
  if (info.observed) {
    if (info.rain !== null) lines.push(`降水量：${info.rain}mm`)
  } else {
    lines.push(`降水概率：${info.rainProb || '—'}`)
    if (Number(info.rain || 0) > 0) lines.push(`降水量：${Number(Number(info.rain).toFixed(1))}mm`)
  }
  if (info.wind) lines.push(`风：${info.wind}`)
  uni.showModal({ title, content: lines.join('\n'), showCancel: false })
}

const load = async () => {
  loading.value = true
  error.value = ''
  try {
    data.value = { days: await getCalendarDays() }
  } catch (e: any) {
    error.value = String(e?.message || e || '获取天气失败')
  } finally {
    loading.value = false
  }
}

const refresh = () => load()

onShow(() => {
  load()
})
</script>

<style lang="scss" scoped>
.page {
  min-height: calc(100vh - 140rpx);
  padding: $commonPadding $commonPadding calc($commonPadding * 3);
  background: $color-bg;
  box-sizing: border-box;
}

.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24rpx;
  padding: $commonPadding 0;
  color: $text-muted;
  font-size: 26rpx;

  &__btn {
    padding: $smallPadding $commonPadding;
    border-radius: $smallRadius;
    background: $theme-gradient;
    color: #ffffff;
    font-size: 26rpx;
  }
}

.range-card {
  background: $color-surface;
  border-radius: $smallRadius;
  padding: $smallPadding;
  margin-bottom: 16rpx;
  box-shadow: $card-shadow;

  &__head {
    display: flex;
    align-items: center;
    gap: 12rpx;
  }

  &__icon {
    font-size: 34rpx;
    color: $theme-color;
  }

  &__texts {
    display: flex;
    align-items: center;
    gap: 12rpx;
  }

  &__title {
    font-size: 24rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__range {
    font-size: 20rpx;
    color: $text-muted;
  }

  &__hint {
    display: block;
    margin-top: 8rpx;
    font-size: 18rpx;
    color: $text-muted;
    line-height: 1.4;
  }
}

.month-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 $smallPadding $smallPadding;

  &__btn {
    width: 52rpx;
    height: 52rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32rpx;
    color: $theme-color;
    border-radius: $smallRadius;
    background: $color-surface;

    &--disabled {
      color: $text-weak;
      opacity: 0.5;
    }
  }

  &__title {
    font-size: 26rpx;
    font-weight: 600;
    color: $text-title;
  }
}

.swiper {
  height: 1200rpx;
}

.month {
  background: $color-surface;
  border-radius: $smallRadius;
  padding: $smallPadding;
  box-shadow: $card-shadow;
}

.week {
  display: flex;

  &__item {
    flex: 1;
    text-align: center;
    font-size: 20rpx;
    color: $text-muted;
    padding: $smallPadding 0;
  }
}

.row {
  display: flex;
}

.cell {
  flex: 1;
  min-width: 0;
  min-height: 180rpx;
  margin: 3rpx;
  padding: $smallPadding 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  border-radius: $smallRadius;
  border: 2rpx solid transparent;

  &--empty {
    background: transparent;
  }

  &--today {
    background: $theme-soft;
    border-color: $theme-line;
  }

  &--observed {
    background: $color-surface-soft;
  }

  &__day {
    font-size: 26rpx;
    color: $text-title;
  }

  &__icon {
    font-size: 48rpx;
    line-height: 1.1;
  }

  &__icon-img {
    width: 48rpx;
    height: 48rpx;
  }

  &__temp {
    font-size: 24rpx;
    color: $text-title;
  }

  &__rain {
    font-size: 20rpx;
    color: $theme-color;
  }
}

.footer {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  padding: $smallPadding 0 $commonPadding;

  &__text {
    font-size: 20rpx;
    color: $text-muted;
    text-align: center;
    line-height: 1.5;
  }

  &__refresh {
    font-size: 24rpx;
    color: $theme-color;
    padding: $smallPadding $commonPadding;
    border: 2rpx solid $theme-line;
    border-radius: $smallRadius;
  }
}
</style>
