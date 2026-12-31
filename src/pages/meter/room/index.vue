<template>
  <view class="page-root">
    <!-- #ifdef APP-PLUS -->
    <common-nav-bar :title="`房间 ${room} 记录`">
      <template #right>
        <text class="nav-bar-title-wrap__sub">{{ roomIndex + 1 }} / {{ rooms.length }} · 左右滑动切换房间</text>
      </template>
    </common-nav-bar>

    <view class="app-body">
      <view v-if="rooms.length > 1" class="switcher">
        <view class="switcher__btn" :class="{ 'switcher__btn--disabled': !prevRoom }" @click="switchRoom(-1)">
          ‹ {{ prevRoom ? `房间 ${prevRoom}` : '已是第一个' }}
        </view>
        <view class="switcher__btn" :class="{ 'switcher__btn--disabled': !nextRoom }" @click="switchRoom(1)">
          {{ nextRoom ? `房间 ${nextRoom}` : '已是最后一个' }} ›
        </view>
      </view>

      <swiper
        class="room-swiper"
        :current="currentIndex"
        :duration="260"
        :skip-hidden-item-layout="true"
        @change="onSwiperChange"
      >
        <swiper-item v-for="roomNo in rooms" :key="roomNo" class="room-swiper__item">
          <scroll-view scroll-y class="room-swiper__scroll" :show-scrollbar="false">
            <view class="room-swiper__inner">
              <view v-if="entries.length" class="overview">
                <view class="overview__item">
                  <text class="overview__value">{{ entries.length }}</text>
                  <text class="overview__label">记录次数</text>
                </view>
                <view class="overview__item">
                  <text class="overview__value">{{ latest }}</text>
                  <text class="overview__label">最新读数</text>
                </view>
                <view class="overview__item">
                  <text class="overview__value">{{ usage }}</text>
                  <text class="overview__label">累计用量</text>
                </view>
              </view>

              <view v-if="entries.length && tpl" class="card fee-card">
                <view class="fee-card__head">
                  <text class="fee-card__title">电费与利润</text>
                  <text class="fee-card__hint">电费成本 {{ ELECTRIC_COST_PER_KWH }} 元/度</text>
                </view>
                <view class="fee-summary">
                  <view class="fee-summary__item">
                    <text class="fee-summary__value">{{ formatAmount(electricIncome) }}</text>
                    <text class="fee-summary__label">电费收入(元)</text>
                  </view>
                  <view class="fee-summary__item">
                    <text class="fee-summary__value">{{ formatAmount(electricCost) }}</text>
                    <text class="fee-summary__label">电费成本(元)</text>
                  </view>
                  <view class="fee-summary__item">
                    <text class="fee-summary__value fee-summary__value--profit">{{
                      formatAmount(electricProfit)
                    }}</text>
                    <text class="fee-summary__label">电费利润(元)</text>
                  </view>
                </view>
                <view v-if="baseFee > 0 || waterPrice > 0 || electricPrice > 0" class="fee-config">
                  <text v-if="baseFee > 0" class="fee-config__item">基础费用 ¥{{ formatAmount(baseFee) }}/月</text>
                  <text v-if="waterPrice > 0" class="fee-config__item">水费单价 ¥{{ formatAmount(waterPrice) }}/吨</text>
                  <text v-if="electricPrice > 0" class="fee-config__item"
                    >电费单价 ¥{{ formatAmount(electricPrice) }}/度</text
                  >
                </view>
              </view>

              <view v-if="entries.length" class="card chart-card">
                <view class="chart-card__head">
                  <text class="chart-card__title">每月用量趋势</text>
                  <text class="chart-card__hint">单位：度 · 由旧到新</text>
                </view>
                <view v-if="monthSeries.length" class="chart">
                  <view class="chart__plot">
                    <view
                      v-for="line in chartGrid"
                      :key="line.key"
                      class="chart__grid"
                      :style="{ top: line.top + '%' }"
                    >
                      <text class="chart__axis">{{ line.label }}</text>
                      <view class="chart__grid-line" />
                    </view>

                    <view class="chart__area" />
                    <view
                      v-for="seg in chartSegments"
                      :key="seg.key"
                      class="chart__line"
                      :style="{
                        left: seg.left + '%',
                        top: seg.top + '%',
                        width: seg.width + '%',
                        transform: 'rotate(' + seg.angle + 'deg)',
                      }"
                    />

                    <view
                      v-for="point in chartPoints"
                      :key="point.key"
                      class="chart__dot"
                      :style="{ left: point.left + '%', top: point.top + '%' }"
                    >
                      <text
                        v-if="point.showValue"
                        class="chart__value"
                        :class="{
                          'chart__value--start': point.labelAlign === 'start',
                          'chart__value--end': point.labelAlign === 'end',
                        }"
                        >{{ point.label }}</text
                      >
                    </view>
                  </view>

                  <view class="chart__labels">
                    <view
                      v-for="label in chartLabels"
                      :key="label.key"
                      class="chart__label"
                      :style="{ left: label.left + '%' }"
                    >
                      <text class="chart__label-text">{{ label.text }}</text>
                    </view>
                  </view>
                </view>
                <view v-else class="chart__empty">
                  <text>至少需要两条记录才能计算每月用量</text>
                </view>
              </view>

              <view v-if="entries.length" class="card list-card">
                <view class="list-card__head">
                  <text class="list-card__title">全部记录</text>
                  <text class="list-card__hint">按时间倒序</text>
                </view>
                <view v-for="entry in entries" :key="entry.id" class="entry">
                  <view class="entry__main">
                    <view class="entry__left">
                      <text class="entry__date">{{ formatEntryMonth(entry.date) }}</text>
                    </view>
                    <view class="entry__value-wrap">
                      <text class="entry__value">{{ entry.valueText }}</text>
                      <text class="entry__unit">度</text>
                    </view>
                    <text
                      v-if="entry.diff !== null"
                      class="entry__diff"
                      :class="
                        entry.diff > 0 ? 'entry__diff--up' : entry.diff < 0 ? 'entry__diff--down' : 'entry__diff--flat'
                      "
                    >
                      较上次 {{ entry.diff > 0 ? '+' : '' }}{{ entry.diff }}
                    </text>
                    <text v-else class="entry__diff entry__diff--none">—</text>
                  </view>
                  <view v-if="entry.electric !== null" class="entry__fee">
                    <text class="entry__fee-text">电费 ¥{{ formatAmount(entry.electric) }}</text>
                    <text class="entry__fee-text">电费利润 ¥{{ formatAmount(entry.profit || 0) }}</text>
                  </view>
                </view>
              </view>

              <view v-else class="empty-wrap">
                <common-empty title="该房间还没有抄表记录" small />
              </view>
            </view>
          </scroll-view>
        </swiper-item>
      </swiper>
    </view>
    <!-- #endif -->

    <!-- #ifndef APP-PLUS -->
    <common-nav-bar>
      <template #title>
        <view class="nav-bar-title-wrap">
          <text class="nav-bar-title-wrap__title">房间 {{ room }} 记录</text>
          <text class="nav-bar-title-wrap__sub">{{ roomIndex + 1 }} / {{ rooms.length }} · 左右滑动切换房间</text>
        </view>
      </template>
    </common-nav-bar>
    <view class="page" :style="[themeVarsRef]">
      <view v-if="rooms.length > 1" class="switcher">
        <view class="switcher__btn" :class="{ 'switcher__btn--disabled': !prevRoom }" @click="switchRoom(-1)">
          ‹ {{ prevRoom ? `房间 ${prevRoom}` : '已是第一个' }}
        </view>
        <view class="switcher__btn" :class="{ 'switcher__btn--disabled': !nextRoom }" @click="switchRoom(1)">
          {{ nextRoom ? `房间 ${nextRoom}` : '已是最后一个' }} ›
        </view>
      </view>

      <view v-if="entries.length" class="overview">
        <view class="overview__item">
          <text class="overview__value">{{ entries.length }}</text>
          <text class="overview__label">记录次数</text>
        </view>
        <view class="overview__item">
          <text class="overview__value">{{ latest }}</text>
          <text class="overview__label">最新读数</text>
        </view>
        <view class="overview__item">
          <text class="overview__value">{{ usage }}</text>
          <text class="overview__label">累计用量</text>
        </view>
      </view>

      <view v-if="entries.length && tpl" class="card fee-card">
        <view class="fee-card__head">
          <text class="fee-card__title">电费与利润</text>
          <text class="fee-card__hint">电费成本 {{ ELECTRIC_COST_PER_KWH }} 元/度</text>
        </view>
        <view class="fee-summary">
          <view class="fee-summary__item">
            <text class="fee-summary__value">{{ formatAmount(electricIncome) }}</text>
            <text class="fee-summary__label">电费收入(元)</text>
          </view>
          <view class="fee-summary__item">
            <text class="fee-summary__value">{{ formatAmount(electricCost) }}</text>
            <text class="fee-summary__label">电费成本(元)</text>
          </view>
          <view class="fee-summary__item">
            <text class="fee-summary__value fee-summary__value--profit">{{ formatAmount(electricProfit) }}</text>
            <text class="fee-summary__label">电费利润(元)</text>
          </view>
        </view>
        <view v-if="baseFee > 0 || waterPrice > 0 || electricPrice > 0" class="fee-config">
          <text v-if="baseFee > 0" class="fee-config__item">基础费用 ¥{{ formatAmount(baseFee) }}/月</text>
          <text v-if="waterPrice > 0" class="fee-config__item">水费单价 ¥{{ formatAmount(waterPrice) }}/吨</text>
          <text v-if="electricPrice > 0" class="fee-config__item">电费单价 ¥{{ formatAmount(electricPrice) }}/度</text>
        </view>
      </view>

      <view v-if="entries.length" class="card chart-card">
        <view class="chart-card__head">
          <text class="chart-card__title">每月用量趋势</text>
          <text class="chart-card__hint">单位：度 · 由旧到新</text>
        </view>
        <view v-if="monthSeries.length" class="chart">
          <view class="chart__plot">
            <view v-for="line in chartGrid" :key="line.key" class="chart__grid" :style="{ top: line.top + '%' }">
              <text class="chart__axis">{{ line.label }}</text>
              <view class="chart__grid-line" />
            </view>

            <view class="chart__area" />
            <view
              v-for="seg in chartSegments"
              :key="seg.key"
              class="chart__line"
              :style="{
                left: seg.left + '%',
                top: seg.top + '%',
                width: seg.width + '%',
                transform: 'rotate(' + seg.angle + 'deg)',
              }"
            />

            <view
              v-for="point in chartPoints"
              :key="point.key"
              class="chart__dot"
              :style="{ left: point.left + '%', top: point.top + '%' }"
            >
              <text
                v-if="point.showValue"
                class="chart__value"
                :class="{
                  'chart__value--start': point.labelAlign === 'start',
                  'chart__value--end': point.labelAlign === 'end',
                }"
                >{{ point.label }}</text
              >
            </view>
          </view>

          <view class="chart__labels">
            <view
              v-for="label in chartLabels"
              :key="label.key"
              class="chart__label"
              :style="{ left: label.left + '%' }"
            >
              <text class="chart__label-text">{{ label.text }}</text>
            </view>
          </view>
        </view>
        <view v-else class="chart__empty">
          <text>至少需要两条记录才能计算每月用量</text>
        </view>
      </view>

      <view v-if="entries.length" class="card list-card">
        <view class="list-card__head">
          <text class="list-card__title">全部记录</text>
          <text class="list-card__hint">按时间倒序</text>
        </view>
        <view v-for="entry in entries" :key="entry.id" class="entry">
          <view class="entry__main">
            <view class="entry__left">
              <text class="entry__date">{{ formatEntryMonth(entry.date) }}</text>
            </view>
            <view class="entry__value-wrap">
              <text class="entry__value">{{ entry.valueText }}</text>
              <text class="entry__unit">度</text>
            </view>
            <text
              v-if="entry.diff !== null"
              class="entry__diff"
              :class="entry.diff > 0 ? 'entry__diff--up' : entry.diff < 0 ? 'entry__diff--down' : 'entry__diff--flat'"
            >
              较上次 {{ entry.diff > 0 ? '+' : '' }}{{ entry.diff }}
            </text>
            <text v-else class="entry__diff entry__diff--none">—</text>
          </view>
          <view v-if="entry.electric !== null" class="entry__fee">
            <text class="entry__fee-text">电费 ¥{{ formatAmount(entry.electric) }}</text>
            <text class="entry__fee-text">电费利润 ¥{{ formatAmount(entry.profit || 0) }}</text>
          </view>
        </view>
      </view>

      <view v-else class="empty-wrap">
        <common-empty title="该房间还没有抄表记录" small />
      </view>
    </view>
    <!-- #endif -->
  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { getMeterRecords, getMeterTemplate, type MeterRecord, type MeterTemplateItem } from '@/shared/db'
import { electricReadingOf } from '@/shared/utils/meterWater'

const records = ref<MeterRecord[]>([])
const template = ref<MeterTemplateItem[]>([])
const room = ref('')

/** 电费成本单价（元/度） */
const ELECTRIC_COST_PER_KWH = 0.65

/** 按房间号自然排序：301 < 302 < ... < 1001 */
const roomCompare = (a: string, b: string) => {
  const na = Number(a)
  const nb = Number(b)
  const aIsNum = a !== '' && Number.isFinite(na)
  const bIsNum = b !== '' && Number.isFinite(nb)
  if (aIsNum && bIsNum && na !== nb) return na - nb
  if (aIsNum !== bIsNum) return aIsNum ? -1 : 1
  return a.localeCompare(b, 'zh-CN', { numeric: true })
}

/** 所有有记录的房间，按房间号排序，用于左右滑动切换 */
const rooms = computed<string[]>(() => {
  const list: string[] = []
  records.value.forEach((record) => {
    record.items.forEach((item) => {
      if (!list.includes(item.room)) list.push(item.room)
    })
  })
  return list.sort(roomCompare)
})

const roomIndex = computed(() => rooms.value.indexOf(room.value))

/** 上一间 / 下一间房间，用于顶部按钮切换 */
const prevRoom = computed(() => (roomIndex.value > 0 ? rooms.value[roomIndex.value - 1] : ''))
const nextRoom = computed(() =>
  roomIndex.value >= 0 && roomIndex.value < rooms.value.length - 1 ? rooms.value[roomIndex.value + 1] : ''
)

/* ---------- 主包小米/安卓端左右滑动切换房间 ---------- */
const currentIndex = ref(0)

const switchRoom = (step: number) => {
  const list = rooms.value
  const current = currentIndex.value
  if (!list.length) return
  const next = current + step
  if (next < 0 || next >= list.length) {
    uni.showToast({ title: step > 0 ? '已经是最后一个房间' : '已经是第一个房间', icon: 'none' })
    return
  }
  currentIndex.value = next
  room.value = list[next]
  uni.setNavigationBarTitle({ title: `房间 ${room.value} 记录` })
}

const onSwiperChange = (event: any) => {
  const index = Number(event?.detail?.current ?? 0)
  const list = rooms.value
  if (index < 0 || index >= list.length) return
  currentIndex.value = index
  room.value = list[index]
  uni.setNavigationBarTitle({ title: `房间 ${room.value} 记录` })
}

const round2 = (value: number) => Math.round((Number(value) || 0) * 100) / 100
const formatAmount = (value: number) => round2(value).toFixed(2)

/** 当前房间的抄表模板配置（电费单价与各项固定费用） */
const tpl = computed<MeterTemplateItem | undefined>(() => template.value.find((item) => item.room === room.value))

interface RoomEntry {
  id: number
  date: string
  /** 电表读数，未抄电表时为 null */
  value: number | null
  valueText: string
  diff: number | null
  /** 本期电费（用量 × 当时记录里的模板电费单价），无上期读数或未配置单价时为 null */
  electric: number | null
  /** 本期电费成本（用量 × 0.65） */
  cost: number
  /** 本期电费利润（用量 × 模板电费单价 - 用量 × 0.65） */
  profit: number | null
}

/** 当前房间的所有记录（按时间倒序），并计算较上次非空读数的变化、电费与电费利润 */
const entries = computed<RoomEntry[]>(() => {
  const target = room.value
  if (!target) return []
  const list: { id: number; date: string; value: number | null; price: number }[] = []
  records.value.forEach((record) => {
    const item = record.items.find((entry) => entry.room === target)
    if (!item) return
    // 每条记录使用各自保存时的模板快照，历史费用不随新模板变化
    const tplList = record.template?.length ? record.template : template.value
    const price = Number(tplList.find((entry) => entry.room === target)?.price || 0)
    list.push({ id: record.id, date: record.date, value: electricReadingOf(item), price })
  })
  return list.map((entry, index) => {
    const prev = list.slice(index + 1).find((item) => item.value !== null)
    const diff =
      entry.value !== null && prev && prev.value !== null ? round2(entry.value - prev.value) : null
    const periodUsage = diff !== null && diff > 0 ? diff : 0
    const electric =
      entry.value !== null && prev && diff !== null && entry.price > 0 ? round2(periodUsage * entry.price) : null
    const cost = diff !== null ? round2(periodUsage * ELECTRIC_COST_PER_KWH) : 0
    const profit = electric !== null ? round2(electric - cost) : null
    return {
      id: entry.id,
      date: entry.date,
      value: entry.value,
      valueText: entry.value === null ? '—' : String(entry.value),
      diff,
      electric,
      cost,
      profit,
    }
  })
})

const latest = computed(() => {
  const newest = entries.value.find((entry) => entry.value !== null)
  return newest?.value ?? '—'
})

const usage = computed(() => {
  const list = entries.value.filter((entry) => entry.value !== null)
  if (list.length < 2) return 0
  return round2((list[0].value as number) - (list[list.length - 1].value as number))
})

/* ---------- 该房间费用与利润：电费成本 0.65 元/度 ---------- */
const electricPrice = computed(() => round2(tpl.value?.price || 0))
const waterPrice = computed(() => round2(tpl.value?.water || 0))
const baseFee = computed(() =>
  round2(
    Number(tpl.value?.rent || 0) +
      Number(tpl.value?.garbage || 0) +
      Number(tpl.value?.stairLight || 0) +
      Number(tpl.value?.network || 0) +
      Number(tpl.value?.manage || 0)
  )
)
// 电费收入/成本按每条记录当时的模板单价分别计算后汇总，不随最新模板单价改变历史金额
const electricIncome = computed(() => round2(entries.value.reduce((sum, entry) => sum + (entry.electric || 0), 0)))
const electricCost = computed(() => round2(entries.value.reduce((sum, entry) => sum + (entry.cost || 0), 0)))
const electricProfit = computed(() => round2(electricIncome.value - electricCost.value))

/* ---------- 折线图：每月用量（纯 SVG + CSS，三端通用） ---------- */
interface MonthUsagePoint {
  month: string
  usage: number
}

/** 每月用量 = 该月本条非空读数 - 上一条非空读数（按时间由旧到新），未抄电表的月份跳过 */
const monthSeries = computed<MonthUsagePoint[]>(() => {
  const list = entries.value
    .slice()
    .reverse()
    .filter((entry): entry is RoomEntry & { value: number } => entry.value !== null) // 旧 -> 新
  const points: MonthUsagePoint[] = []
  for (let i = 1; i < list.length; i++) {
    const prev = list[i - 1]
    const cur = list[i]
    const diff = Math.round((cur.value - prev.value) * 100) / 100
    if (!Number.isFinite(diff)) continue
    points.push({ month: monthKey(cur.date), usage: Math.max(diff, 0) })
  }
  return points
})

const chartRange = computed(() => {
  const values = monthSeries.value.map((entry) => entry.usage)
  if (!values.length) return { min: 0, max: 1 }
  const rawMax = Math.max(...values)
  // 用量不会为负，Y 轴从 0 起，顶部留 25% 余量给数据点数值标签
  const max = rawMax > 0 ? rawMax * 1.25 : 1
  return { min: 0, max }
})

const chartY = (value: number) => {
  const { min, max } = chartRange.value
  if (max === min) return 100
  return 100 - ((value - min) / (max - min)) * 100
}

const chartX = (index: number, total: number) => {
  if (total <= 1) return 50
  return (index / (total - 1)) * 100
}

const chartPoints = computed(() => {
  const list = monthSeries.value
  const total = list.length
  return list.map((entry, index) => ({
    key: entry.month,
    left: chartX(index, total),
    top: chartY(entry.usage),
    label: `${Math.round(entry.usage * 100) / 100}`,
    showValue: true,
    labelAlign: index === 0 ? 'start' : index === total - 1 ? 'end' : 'center',
  }))
})

// 折线段：用 view 旋转画线段，规避 App 端内联 SVG polyline 不渲染的问题。
// plot 实际尺寸（rpx）：宽 = 750 - 48(页面) - 32(卡片) - 70(左轴) - 10(右) = 590，高 = 480
const CHART_PLOT_W = 590
const CHART_PLOT_H = 480

const chartSegments = computed(() => {
  const pts = chartPoints.value
  const segments: { key: string; left: number; top: number; width: number; angle: number }[] = []
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]
    const b = pts[i]
    const dxPx = ((b.left - a.left) / 100) * CHART_PLOT_W
    const dyPx = ((b.top - a.top) / 100) * CHART_PLOT_H
    const lengthPx = Math.sqrt(dxPx * dxPx + dyPx * dyPx)
    const angle = (Math.atan2(dyPx, dxPx) * 180) / Math.PI
    segments.push({
      key: `${a.key}-${b.key}`,
      left: a.left,
      top: a.top,
      width: (lengthPx / CHART_PLOT_W) * 100,
      angle,
    })
  }
  return segments
})

const chartGrid = computed(() => {
  const { min, max } = chartRange.value
  const format = (value: number) => {
    const span = max - min
    if (span >= 100) return Math.round(value).toString()
    if (span >= 10) return value.toFixed(1).replace(/\.0$/, '')
    return value.toFixed(2).replace(/\.?0+$/, '')
  }
  return [
    { key: 'top', top: 0, label: format(max) },
    { key: 'mid', top: 50, label: format((max + min) / 2) },
    { key: 'bottom', top: 100, label: format(min) },
  ]
})

const chartLabels = computed(() => {
  const list = monthSeries.value
  if (!list.length) return []
  const total = list.length
  const step = total > 6 ? Math.ceil(total / 6) : 1
  return list
    .map((entry, index) => ({ index, entry }))
    .filter(({ index }) => index % step === 0 || index === total - 1)
    .map(({ index, entry }) => ({
      key: entry.month,
      text: formatMonthLabel(entry.month),
      left: chartX(index, total),
    }))
})

const monthKey = (value: string) => {
  const datePart = String(value || '').split(' ')[0]
  const [year, month] = datePart.split('-')
  return year && month ? `${year}-${month}` : datePart
}

const formatMonthLabel = (month: string) => {
  const [, m] = month.split('-')
  return m ? `${Number(m)}月` : month
}

const formatEntryMonth = (value: string) => {
  const datePart = String(value || '').split(' ')[0]
  const [year, month] = datePart.split('-')
  return year && month ? `${year}-${month}` : datePart
}

const load = async () => {
  const [list, tplList] = await Promise.all([getMeterRecords(), getMeterTemplate()])
  records.value = list
  template.value = tplList
  currentIndex.value = Math.max(0, rooms.value.indexOf(room.value))
}

onLoad((options) => {
  room.value = decodeURIComponent(String(options?.room || ''))
  uni.setNavigationBarTitle({ title: room.value ? `房间 ${room.value} 记录` : '房间记录' })
})

onShow(load)

const goBack = () => {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.page-root {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: $color-bg;
}

.page {
  min-height: calc(100vh - 140rpx);
  padding: $commonPadding $commonPadding calc($commonPadding * 3);
  background: $color-bg;
  box-sizing: border-box;

  &--app {
    flex-shrink: 0;
    min-height: 0;
    height: auto;
    padding-bottom: 0;
  }
}

.app-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  box-sizing: border-box;

  .switcher {
    flex-shrink: 0;
    padding: 0 $commonPadding;
  }
}

.room-swiper {
  flex: 1;
  height: 0;
  min-height: 0;

  &__item {
    height: 100%;
  }

  &__scroll {
    width: 100%;
    height: 100%;
  }

  &__inner {
    padding: $commonPadding $commonPadding calc($commonPadding * 2 + env(safe-area-inset-bottom));
    box-sizing: border-box;
  }
}

.switcher {
  display: flex;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 20rpx;

  &__btn {
    flex: 1;
    height: 64rpx;
    line-height: 64rpx;
    text-align: center;
    font-size: 24rpx;
    color: $text-secondary;
    background: $color-surface;
    border-radius: 32rpx;
    box-shadow: 0 4rpx 12rpx rgba(17, 24, 39, 0.04);

    &--disabled {
      color: $text-weak;
      background: $color-bg-muted;
      box-shadow: none;
    }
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
    padding: $commonPadding 0;
    background: $color-surface;
    border-radius: $smallRadius;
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

.fee-card {
  margin-bottom: 24rpx;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12rpx;
  }

  &__title {
    font-size: 28rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__hint {
    font-size: 21rpx;
    color: $text-muted;
  }
}

.fee-summary {
  display: flex;
  gap: 16rpx;

  &__item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: $smallPadding 0;
    border-radius: $smallRadius;
    background: $color-surface-soft;
  }

  &__value {
    font-size: 32rpx;
    font-weight: 700;
    color: $theme-color;

    &--profit {
      color: $accent-orange;
    }
  }

  &__label {
    margin-top: 6rpx;
    font-size: 20rpx;
    color: $text-muted;
  }
}

.fee-config {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx 24rpx;
  margin-top: 14rpx;

  &__item {
    font-size: 22rpx;
    color: $text-muted;
  }
}

.card {
  background: $color-surface;
  border-radius: $smallRadius;
  padding: $commonPadding;
  box-shadow: $card-shadow;
}

.chart-card {
  margin-bottom: 24rpx;
  padding: $commonPadding $smallPadding;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12rpx;
    padding: 0 8rpx;
  }

  &__title {
    font-size: 28rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__hint {
    font-size: 21rpx;
    color: $text-muted;
  }
}

.chart {
  padding: 16rpx 0 0;

  &__plot {
    position: relative;
    height: 480rpx;
    margin-left: 40rpx;
    margin-right: 10rpx;
  }

  &__grid {
    position: absolute;
    left: 0;
    right: 0;
    height: 0;
  }

  &__axis {
    position: absolute;
    left: -70rpx;
    top: 0;
    width: 60rpx;
    transform: translateY(-50%);
    text-align: right;
    font-size: 20rpx;
    color: $text-muted;
  }

  &__grid-line {
    height: 1rpx;
    background: $color-bg-muted;
  }

  // 折线下方渐变面积（跟随 Y=0 基线）
  &__area {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    background: linear-gradient(180deg, rgba(var(--theme-color-rgb), 0.12) 0%, rgba(var(--theme-color-rgb), 0) 100%);
    border-radius: 8rpx;
  }

  // 折线段：绝对定位 + 旋转，transform-origin 在左端
  &__line {
    position: absolute;
    height: 4rpx;
    background: $theme-color;
    transform-origin: left center;
    border-radius: 2rpx;
  }

  &__dot {
    position: absolute;
    width: 18rpx;
    height: 18rpx;
    margin-left: -9rpx;
    margin-top: -9rpx;
    border-radius: 50%;
    background: $color-surface;
    border: 4rpx solid $theme-color;
    box-sizing: border-box;
  }

  &__value {
    position: absolute;
    left: 50%;
    bottom: 18rpx;
    transform: translateX(-50%);
    white-space: nowrap;
    font-size: 20rpx;
    font-weight: 600;
    color: $theme-color;
    line-height: 1;

    // 首个/末尾点的数值贴边对齐，避免压到 Y 轴刻度或超出卡片
    &--start {
      left: 0;
      transform: none;
    }

    &--end {
      left: auto;
      right: 0;
      transform: none;
    }
  }

  &__labels {
    position: relative;
    height: 44rpx;
    margin-left: 70rpx;
    margin-right: 10rpx;
    margin-top: 16rpx;
  }

  &__label {
    position: absolute;
    top: 0;
    transform: translateX(-50%);
    white-space: nowrap;
  }

  &__label-text {
    display: block;
    font-size: 20rpx;
    color: $text-muted;
    white-space: nowrap;
  }

  &__empty {
    padding: $smallPadding 0;
    font-size: 22rpx;
    color: $text-weak;
    text-align: center;
  }
}

.list-card {
  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8rpx;
  }

  &__title {
    font-size: 28rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__hint {
    font-size: 21rpx;
    color: $text-muted;
  }
}

.entry {
  padding: $smallPadding 0;
  border-bottom: 1rpx solid $color-border;

  &:last-child {
    border-bottom: none;
  }

  &__main {
    display: flex;
    align-items: center;
  }

  &__fee {
    display: flex;
    align-items: center;
    gap: 24rpx;
    margin-top: 8rpx;
    margin-left: 150rpx;
  }

  &__fee-text {
    font-size: 22rpx;
    color: $text-muted;
  }

  &__left {
    display: flex;
    flex-direction: column;
    min-width: 150rpx;
  }

  &__date {
    font-size: 26rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__value-wrap {
    flex: 1;
    display: flex;
    align-items: baseline;
    margin-left: 12rpx;
  }

  &__value {
    font-size: 32rpx;
    font-weight: 700;
    color: $text-title;
  }

  &__unit {
    font-size: 20rpx;
    color: $text-muted;
    margin-left: 6rpx;
  }

  &__diff {
    font-size: 22rpx;
    padding: $smallPadding;
    border-radius: 18rpx;
    background: $color-bg;
    color: $text-muted;

    &--up {
      color: $theme-color;
      background: $theme-soft;
    }

    &--down {
      color: $success-color;
      background: #e9f8ef;
    }

    &--flat {
      color: $text-muted;
      background: $color-bg;
    }

    &--none {
      color: $text-weak;
      background: transparent;
      padding-right: 0;
    }
  }
}

.empty-wrap {
  padding-top: $commonPadding;
}
</style>
