<template>
  <view class="page" :style="[{ paddingTop: statusBarHeight + 'px' }, themeVarsRef]">
    <view class="nav">
      <view class="nav__back" @click="goBack">‹</view>
      <view class="nav__title">抄表统计</view>
      <view class="nav__space" />
    </view>

    <view class="overview">
      <view class="overview__item">
        <text class="overview__value">{{ records.length }}</text>
        <text class="overview__label">抄表次数</text>
      </view>
      <view class="overview__item">
        <text class="overview__value">{{ roomStats.length }}</text>
        <text class="overview__label">房间数</text>
      </view>
      <view class="overview__item">
        <text class="overview__value">{{ totalUsage }}</text>
        <text class="overview__label">累计用量</text>
      </view>
    </view>

    <!-- 近一年耗电量趋势：按抄表月份小计 -->
    <view v-if="yearTrend.hasData" class="card trend-card">
      <view class="card__head">
        <text class="card__title">近一年耗电量</text>
        <text class="card__hint">按月份小计 · 单位：度</text>
      </view>
      <view class="trend-summary">
        <view class="trend-summary__item">
          <text class="trend-summary__value">{{ yearTrend.totalText }}</text>
          <text class="trend-summary__label">近一年合计(度)</text>
        </view>
        <view class="trend-summary__item">
          <text class="trend-summary__value">{{ yearTrend.avgText }}</text>
          <text class="trend-summary__label">月均(度)</text>
        </view>
        <view class="trend-summary__item">
          <text class="trend-summary__value">{{ yearTrend.peakText }}</text>
          <text class="trend-summary__label">最高月(度)</text>
        </view>
      </view>

      <view class="chart">
        <view
          v-for="line in yearTrend.gridLines"
          :key="'g-' + line.key"
          class="chart__grid"
          :style="{ top: line.top + 'rpx' }"
        >
          <text class="chart__grid-label">{{ line.label }}</text>
          <view class="chart__grid-line" />
        </view>

        <view
          v-for="(seg, i) in yearTrend.segments"
          :key="'seg-' + i"
          class="chart__segment"
          :style="seg.style"
        />

        <view
          v-for="(pt, i) in yearTrend.points"
          :key="'pt-' + i"
          class="chart__point"
          :style="{ left: pt.x + 'rpx', top: pt.y + 'rpx' }"
        >
          <view class="chart__dot" />
          <text v-if="pt.valueText" class="chart__value">{{ pt.valueText }}</text>
        </view>

        <view
          v-for="(pt, i) in yearTrend.points"
          :key="'m-' + i"
          class="chart__month"
          :class="{ 'chart__month--peak': i === yearTrend.peakIndex }"
          :style="{ left: pt.x + 'rpx' }"
        >{{ pt.label }}</view>
      </view>
    </view>

    <!-- 近一年收入：按抄表月份小计，电费成本按 0.65 元/度 -->
    <view v-if="incomeTrend.hasData" class="card income-card">
      <view class="card__head">
        <text class="card__title">近一年收入</text>
        <text class="card__hint">按月份小计 · 单位：元</text>
      </view>

      <view class="trend-summary">
        <view class="trend-summary__item">
          <text class="trend-summary__value">{{ incomeTrend.incomeTotalText }}</text>
          <text class="trend-summary__label">近一年收入(元)</text>
        </view>
        <view class="trend-summary__item">
          <text class="trend-summary__value">{{ incomeTrend.costTotalText }}</text>
          <text class="trend-summary__label">电费成本(元)</text>
        </view>
        <view class="trend-summary__item">
          <text class="trend-summary__value">{{ incomeTrend.profitTotalText }}</text>
          <text class="trend-summary__label">电费利润(元)</text>
        </view>
      </view>

      <view class="chart chart--income">
        <view
          v-for="line in incomeTrend.gridLines"
          :key="'ig-' + line.key"
          class="chart__grid"
          :style="{ top: line.top + 'rpx' }"
        >
          <text class="chart__grid-label">{{ line.label }}</text>
          <view class="chart__grid-line" />
        </view>

        <view
          v-for="(seg, i) in incomeTrend.segments"
          :key="'iseg-' + i"
          class="chart__segment"
          :style="seg.style"
        />

        <view
          v-for="(pt, i) in incomeTrend.points"
          :key="'ipt-' + i"
          class="chart__point"
          :style="{ left: pt.x + 'rpx', top: pt.y + 'rpx' }"
        >
          <view class="chart__dot" />
          <text v-if="pt.valueText" class="chart__value">{{ pt.valueText }}</text>
        </view>

        <view
          v-for="(pt, i) in incomeTrend.points"
          :key="'im-' + i"
          class="chart__month"
          :class="{ 'chart__month--peak': i === incomeTrend.peakIndex }"
          :style="{ left: pt.x + 'rpx' }"
        >{{ pt.label }}</view>
      </view>

      <view class="income-detail">
        <view class="income-detail__head">
          <text class="income-detail__title">收入明细</text>
          <text class="income-detail__hint">电费成本 {{ ELECTRIC_COST_PER_KWH }} 元/度</text>
        </view>
        <view
          v-for="row in incomeTrend.detailRows"
          :key="row.key"
          class="income-row"
        >
          <view class="income-row__top">
            <text class="income-row__month">{{ row.label }}</text>
            <text class="income-row__total">¥{{ row.incomeText }}</text>
          </view>
          <view class="income-row__parts">
            <text class="income-row__part">基础 ¥{{ row.baseText }}</text>
            <text class="income-row__part">水费 ¥{{ row.waterText }}</text>
            <text class="income-row__part">电费 ¥{{ row.electricText }}</text>
          </view>
          <view class="income-row__foot">
            <text class="income-row__cost">电费成本 ¥{{ row.costText }}</text>
            <text class="income-row__profit">电费利润 ¥{{ row.profitText }}</text>
          </view>
        </view>
      </view>
    </view>

    <view v-if="roomStats.length" class="card">
      <view class="card__head">
        <text class="card__title">各房间用量</text>
        <text class="card__hint">按房间号排序 · 点击查看记录</text>
      </view>
      <view class="room-grid">
        <view
          v-for="item in roomStats"
          :key="item.room"
          class="room-cell"
          @click="openRoom(item.room)"
        >
          <text class="room-cell__badge" :style="roomStyle(item.room)">{{ item.room }}</text>
          <text class="room-cell__latest">{{ item.latest }}</text>
          <text class="room-cell__diff">{{ item.diffText }}</text>
          <view class="room-cell__foot">
            <text class="room-cell__total">累计 {{ item.usage }}</text>
            <text class="room-cell__arrow">›</text>
          </view>
        </view>
      </view>
    </view>

    <view v-else class="empty-wrap">
      <common-empty title="还没有抄表记录" small />
    </view>
  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getStatusBarHeight } from '@/shared'
import { roomStyle } from '@/shared/utils/roomColors'
import { getMeterRecords, getMeterTemplate, type MeterRecord, type MeterTemplateItem } from '@/shared/db'

const statusBarHeight = getStatusBarHeight()
const records = ref<MeterRecord[]>([])
const template = ref<MeterTemplateItem[]>([])

/** 电费成本单价（元/度） */
const ELECTRIC_COST_PER_KWH = 0.65

/** 按房间号自然排序：301 < 302 < 1001 < 1002 */
const roomCompare = (a: string, b: string) => {
  const na = Number(a)
  const nb = Number(b)
  const aIsNum = a !== '' && Number.isFinite(na)
  const bIsNum = b !== '' && Number.isFinite(nb)
  if (aIsNum && bIsNum && na !== nb) return na - nb
  if (aIsNum !== bIsNum) return aIsNum ? -1 : 1
  return a.localeCompare(b, 'zh-CN', { numeric: true })
}

interface RoomStat {
  room: string
  latest: number
  diff: number | null
  usage: number
  diffText: string
}

const roomStats = computed<RoomStat[]>(() => {
  const rooms: string[] = []
  records.value.forEach((record) => {
    record.items.forEach((item) => {
      if (!rooms.includes(item.room)) rooms.push(item.room)
    })
  })

  const stats = rooms.map((room) => {
    const values: number[] = []
    records.value.forEach((record) => {
      const item = record.items.find((entry) => entry.room === room)
      if (item) values.push(item.value)
    })
    const latest = values[0]
    const oldest = values[values.length - 1]
    const diff = values.length > 1 ? Math.round((latest - values[1]) * 100) / 100 : null
    const usage = values.length > 1 ? Math.round((latest - oldest) * 100) / 100 : 0
    return {
      room,
      latest,
      diff,
      usage,
      diffText: diff === null ? '暂无对比' : `较上次 ${diff > 0 ? '+' : ''}${diff}`,
    }
  })

  return stats.sort((a, b) => roomCompare(a.room, b.room))
})

const round2 = (value: number) => Math.round((Number(value) || 0) * 100) / 100

const totalUsage = computed(() => {
  const sum = roomStats.value.reduce((total, item) => total + item.usage, 0)
  return Math.round(sum * 100) / 100
})

/** 记录所属月份 YYYY-MM */
const recordMonth = (date: string) => String(date || '').split(' ')[0].slice(0, 7)

interface TrendPoint {
  x: number
  y: number
  label: string
  value: number
  valueText: string
}

/** 折线图坐标系（rpx），宽高固定，靠 rpx 自适应不同屏幕 */
const CHART = { w: 620, h: 300, padL: 56, padR: 16, padT: 40, padB: 48 }

/**
 * 近一年耗电量：每条记录相对上一条的用电量归属到本次抄表月份，
 * 取最近 12 个自然月按月小计，用于折线图展示。
 */
const yearTrend = computed(() => {
  const sorted = records.value.slice().sort((a, b) => {
    const byDate = a.date.localeCompare(b.date)
    return byDate !== 0 ? byDate : a.id - b.id
  })

  const monthUsage = new Map<string, number>()
  for (let i = 1; i < sorted.length; i++) {
    const cur = sorted[i]
    const prev = sorted[i - 1]
    let usage = 0
    cur.items.forEach((item) => {
      const prevItem = prev.items.find((entry) => entry.room === item.room)
      if (!prevItem) return
      const diff = item.value - prevItem.value
      if (Number.isFinite(diff) && diff > 0) usage += diff
    })
    if (usage > 0) {
      const key = recordMonth(cur.date)
      monthUsage.set(key, (monthUsage.get(key) || 0) + usage)
    }
  }

  const now = new Date()
  const months: { key: string; label: string; value: number }[] = []
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    months.push({ key, label: `${d.getMonth() + 1}月`, value: round2(monthUsage.get(key) || 0) })
  }

  const total = round2(months.reduce((sum, item) => sum + item.value, 0))
  const activeMonths = months.filter((item) => item.value > 0).length
  const hasData = sorted.length > 1 && activeMonths > 0
  const peakValue = Math.max(0, ...months.map((item) => item.value))
  const peakIndex = months.findIndex((item) => item.value === peakValue && peakValue > 0)

  const plotW = CHART.w - CHART.padL - CHART.padR
  const plotH = CHART.h - CHART.padT - CHART.padB
  const rawMax = Math.max(1, peakValue)
  const step = rawMax <= 10 ? 2 : rawMax <= 50 ? 10 : rawMax <= 100 ? 20 : Math.ceil(rawMax / 100) * 100
  const maxV = Math.ceil(rawMax / step) * step

  const points: TrendPoint[] = months.map((item, index) => {
    const x = round2(CHART.padL + (index * plotW) / (months.length - 1))
    const y = round2(CHART.padT + plotH - (item.value / maxV) * plotH)
    return {
      x,
      y,
      label: item.label,
      value: item.value,
      valueText: item.value > 0 ? String(round2(item.value)) : '',
    }
  })

  const segments = points.slice(0, -1).map((from, index) => {
    const to = points[index + 1]
    const dx = to.x - from.x
    const dy = to.y - from.y
    const len = round2(Math.sqrt(dx * dx + dy * dy))
    const angle = round2((Math.atan2(dy, dx) * 180) / Math.PI)
    return { style: `left:${from.x}rpx;top:${from.y}rpx;width:${len}rpx;transform:rotate(${angle}deg);` }
  })

  const gridLines = [0, 1, 2].map((level) => ({
    key: level,
    top: round2(CHART.padT + plotH - (level / 2) * plotH),
    label: String(round2((maxV * level) / 2)),
  }))

  return {
    hasData,
    totalText: String(round2(total)),
    avgText: String(activeMonths ? round2(total / activeMonths) : 0),
    peakText: String(round2(peakValue)),
    peakIndex,
    points,
    segments,
    gridLines,
  }
})

/** 近 12 个自然月（含当月），key: YYYY-MM，label: M月 */
const recentMonths = () => {
  const now = new Date()
  const list: { key: string; label: string }[] = []
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    list.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: `${d.getMonth() + 1}月`,
    })
  }
  return list
}

const formatAmount = (value: number) => round2(value).toFixed(2)

/** 折线图 Y 轴刻度用紧凑写法：12500 -> 1.25万，1500 -> 1.5k */
const formatAxisAmount = (value: number) => {
  if (value >= 10000) return `${round2(value / 10000)}万`
  if (value >= 1000) return `${round2(value / 1000)}k`
  return String(round2(value))
}

/**
 * 近一年收入：每条记录相对上一条的用电量按模板电费单价计电费，
 * 加上基础费用（房租/垃圾费/楼梯灯费/网费/管理费）与水费，归属到本次抄表月份；
 * 电费成本按 ELECTRIC_COST_PER_KWH 元/度计算。
 */
const incomeTrend = computed(() => {
  const sorted = records.value.slice().sort((a, b) => {
    const byDate = a.date.localeCompare(b.date)
    return byDate !== 0 ? byDate : a.id - b.id
  })
  const tplMap = new Map(template.value.map((entry) => [entry.room, entry]))

  interface IncomeBucket {
    base: number
    water: number
    electric: number
    cost: number
  }
  const monthMap = new Map<string, IncomeBucket>()

  for (let i = 1; i < sorted.length; i++) {
    const cur = sorted[i]
    const prev = sorted[i - 1]
    const key = recordMonth(cur.date)
    const existing = monthMap.get(key)
    const bucket: IncomeBucket = existing || { base: 0, water: 0, electric: 0, cost: 0 }
    if (!existing) monthMap.set(key, bucket)
    cur.items.forEach((item) => {
      const tpl = tplMap.get(item.room)
      if (!tpl) return
      const prevItem = prev.items.find((entry) => entry.room === item.room)
      const diff = prevItem ? item.value - prevItem.value : 0
      const usage = Number.isFinite(diff) && diff > 0 ? diff : 0
      const base = round2(
        Number(tpl.rent || 0) +
          Number(tpl.garbage || 0) +
          Number(tpl.stairLight || 0) +
          Number(tpl.network || 0) +
          Number(tpl.manage || 0),
      )
      const waterCopied =
        item.water !== undefined &&
        item.water !== null &&
        Number.isFinite(Number(item.water)) &&
        Number(item.water) > 0
      const water = waterCopied ? round2(tpl.water || 0) : 0
      const electric = round2(usage * Number(tpl.price || 0))
      const cost = round2(usage * ELECTRIC_COST_PER_KWH)
      bucket.base = round2(bucket.base + base)
      bucket.water = round2(bucket.water + water)
      bucket.electric = round2(bucket.electric + electric)
      bucket.cost = round2(bucket.cost + cost)
    })
  }

  const months = recentMonths().map(({ key, label }) => {
    const m = monthMap.get(key)
    const base = m ? m.base : 0
    const water = m ? m.water : 0
    const electric = m ? m.electric : 0
    const cost = m ? m.cost : 0
    const income = round2(base + water + electric)
    return { key, label, income, base, water, electric, cost, profit: round2(electric - cost) }
  })

  const totalIncome = round2(months.reduce((sum, item) => sum + item.income, 0))
  const totalCost = round2(months.reduce((sum, item) => sum + item.cost, 0))
  // 电费利润 = 电费收入 - 电费成本（用量 × 模板电费单价 - 用量 × 0.65）
  const totalProfit = round2(months.reduce((sum, item) => sum + item.profit, 0))
  const activeMonths = months.filter((item) => item.income > 0 || item.cost > 0)
  const hasData = sorted.length > 1 && activeMonths.length > 0

  const peakValue = Math.max(0, ...months.map((item) => item.income))
  const peakIndex = months.findIndex((item) => item.income === peakValue && peakValue > 0)

  const plotW = CHART.w - CHART.padL - CHART.padR
  const plotH = CHART.h - CHART.padT - CHART.padB
  const rawMax = Math.max(1, peakValue)
  const step = rawMax <= 100 ? 50 : rawMax <= 1000 ? 500 : rawMax <= 5000 ? 1000 : Math.ceil(rawMax / 5000) * 1000
  const maxV = Math.ceil(rawMax / step) * step

  const points = months.map((item, index) => {
    const x = round2(CHART.padL + (index * plotW) / (months.length - 1))
    const y = round2(CHART.padT + plotH - (item.income / maxV) * plotH)
    return {
      x,
      y,
      label: item.label,
      value: item.income,
      valueText: item.income > 0 ? String(Math.round(item.income)) : '',
    }
  })

  const segments = points.slice(0, -1).map((from, index) => {
    const to = points[index + 1]
    const dx = to.x - from.x
    const dy = to.y - from.y
    const len = round2(Math.sqrt(dx * dx + dy * dy))
    const angle = round2((Math.atan2(dy, dx) * 180) / Math.PI)
    return { style: `left:${from.x}rpx;top:${from.y}rpx;width:${len}rpx;transform:rotate(${angle}deg);` }
  })

  const gridLines = [0, 1, 2].map((level) => ({
    key: level,
    top: round2(CHART.padT + plotH - (level / 2) * plotH),
    label: formatAxisAmount((maxV * level) / 2),
  }))

  const detailRows = months
    .slice()
    .reverse()
    .filter((item) => item.income > 0 || item.cost > 0)
    .map((item) => ({
      key: item.key,
      label: item.label,
      incomeText: formatAmount(item.income),
      baseText: formatAmount(item.base),
      waterText: formatAmount(item.water),
      electricText: formatAmount(item.electric),
      costText: formatAmount(item.cost),
      profitText: formatAmount(item.profit),
    }))

  return {
    hasData,
    incomeTotalText: formatAmount(totalIncome),
    costTotalText: formatAmount(totalCost),
    profitTotalText: formatAmount(totalProfit),
    peakIndex,
    points,
    segments,
    gridLines,
    detailRows,
  }
})

const load = async () => {
  const [list, tpl] = await Promise.all([getMeterRecords(), getMeterTemplate()])
  records.value = list
  template.value = tpl
}

onShow(load)

const openRoom = (room: string) => {
  uni.navigateTo({ url: `/pages/meter/room/index?room=${encodeURIComponent(room)}` })
}

const goBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 0 $commonPadding 80rpx;
  background: $color-bg;
  box-sizing: border-box;
}

.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx 0 24rpx;

  &__back {
    width: 64rpx;
    height: 64rpx;
    line-height: 60rpx;
    text-align: center;
    border-radius: 50%;
    background: $color-surface;
    color: $text-secondary;
    font-size: 40rpx;
    box-shadow: $card-shadow;
  }

  &__title {
    font-size: 34rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__space {
    width: 64rpx;
  }
}

.overview {
  display: flex;
  gap: 16rpx;
  margin-bottom: 24rpx;

  &__item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 28rpx 0;
    background: $color-surface;
    border-radius: 20rpx;
    box-shadow: $card-shadow;
  }

  &__value {
    font-size: 40rpx;
    font-weight: 700;
    color: $text-title;
  }

  &__label {
    margin-top: 8rpx;
    font-size: 22rpx;
    color: $text-muted;
  }
}

.card {
  background: $color-surface;
  border-radius: 20rpx;
  padding: 24rpx;
  box-shadow: $card-shadow;
  margin-bottom: 24rpx;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8rpx;
  }

  &__title {
    font-size: 26rpx;
    font-weight: 500;
    color: $text-secondary;
  }

  &__hint {
    font-size: 22rpx;
    color: $text-weak;
  }
}

.trend-summary {
  display: flex;
  gap: 16rpx;
  margin-top: 16rpx;

  &__item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 18rpx 0;
    border-radius: 16rpx;
    background: $color-surface-soft;
  }

  &__value {
    font-size: 38rpx;
    font-weight: 700;
    color: $theme-color;
  }

  &__label {
    margin-top: 6rpx;
    font-size: 20rpx;
    color: $text-muted;
  }
}

.chart {
  position: relative;
  width: 620rpx;
  height: 300rpx;
  margin: 24rpx auto 8rpx;

  &__grid {
    position: absolute;
    left: 0;
    right: 0;
    height: 0;
  }

  &__grid-line {
    position: absolute;
    left: 56rpx;
    right: 16rpx;
    top: 0;
    height: 1rpx;
    background: $color-border;
  }

  &__grid-label {
    position: absolute;
    left: 0;
    top: -13rpx;
    width: 46rpx;
    text-align: right;
    font-size: 18rpx;
    color: $text-weak;
  }

  &__segment {
    position: absolute;
    height: 3rpx;
    border-radius: 2rpx;
    background: $theme-color;
    transform-origin: left center;
  }

  &__point {
    position: absolute;
    width: 0;
    height: 0;
  }

  &__dot {
    position: absolute;
    left: -7rpx;
    top: -7rpx;
    width: 14rpx;
    height: 14rpx;
    border-radius: 50%;
    background: $theme-color;
    border: 3rpx solid $color-surface;
    box-sizing: border-box;
    box-shadow: 0 0 0 2rpx rgba(var(--theme-color-rgb), 0.25);
  }

  &__value {
    position: absolute;
    left: -34rpx;
    top: -46rpx;
    width: 68rpx;
    text-align: center;
    font-size: 18rpx;
    font-weight: 600;
    color: $theme-color;
  }

  &__month {
    position: absolute;
    top: 264rpx;
    width: 64rpx;
    transform: translateX(-50%);
    text-align: center;
    font-size: 18rpx;
    color: $text-weak;

    &--peak {
      color: $theme-color;
      font-weight: 600;
    }
  }
}

.room-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-top: 16rpx;
}

.room-cell {
  width: calc((100% - 32rpx) / 3);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 20rpx 18rpx;
  border-radius: 18rpx;
  background: $color-surface-soft;
  border: 1rpx solid $color-border;

  &__badge {
    align-self: flex-start;
    padding: 4rpx 16rpx;
    border-radius: 10rpx;
    font-size: 26rpx;
    font-weight: 700;
  }

  &__latest {
    margin-top: 14rpx;
    font-size: 40rpx;
    font-weight: 700;
    color: $text-title;
    line-height: 1;
  }

  &__diff {
    margin-top: 10rpx;
    font-size: 20rpx;
    color: $text-muted;
  }

  &__foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 14rpx;
    padding-top: 12rpx;
    border-top: 1rpx solid $color-border;
  }

  &__total {
    font-size: 20rpx;
    color: $theme-color;
  }

  &__arrow {
    font-size: 28rpx;
    color: $text-weak;
    line-height: 1;
  }
}

.empty-wrap {
  padding-top: 60rpx;
}

/* ===== 近一年收入卡片 ===== */
.chart--income {
  .chart__segment {
    background: $accent-orange;
  }

  .chart__dot {
    background: $accent-orange;
  }

  .chart__value {
    color: $accent-orange;
  }

  .chart__month--peak {
    color: $accent-orange;
  }
}

.income-detail {
  margin-top: 20rpx;
  padding-top: 18rpx;
  border-top: 1rpx solid $color-border;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12rpx;
  }

  &__title {
    font-size: 26rpx;
    font-weight: 500;
    color: $text-secondary;
  }

  &__hint {
    font-size: 20rpx;
    color: $text-weak;
  }
}

.income-row {
  padding: 18rpx 20rpx;
  border-radius: 16rpx;
  background: $color-surface-soft;
  margin-bottom: 12rpx;

  &:last-child {
    margin-bottom: 0;
  }

  &__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__month {
    font-size: 26rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__total {
    font-size: 30rpx;
    font-weight: 700;
    color: $accent-orange;
  }

  &__parts {
    display: flex;
    flex-wrap: wrap;
    gap: 8rpx 24rpx;
    margin-top: 10rpx;
  }

  &__part {
    font-size: 22rpx;
    color: $text-muted;
  }

  &__foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 10rpx;
    padding-top: 10rpx;
    border-top: 1rpx dashed $color-border;
  }

  &__cost {
    font-size: 22rpx;
    color: $text-muted;
  }

  &__profit {
    font-size: 22rpx;
    font-weight: 600;
    color: $theme-color;
  }
}
</style>
