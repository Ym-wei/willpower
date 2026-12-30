<template>
  <common-nav-bar title="天气">
    <template #right>
      <view class="source-tabs">
        <view
          v-for="tab in sourceTabs"
          :key="tab.value"
          class="source-tabs__item"
          :class="{ 'source-tabs__item--on': source === tab.value }"
          @click="switchSource(tab.value)"
        >
          {{ tab.label }}
        </view>
      </view>
    </template>
  </common-nav-bar>
  <view class="page" :style="[themeVarsRef]">
    <!-- 整页天气背景动画 -->
    <view
      class="weather-bg"
      :class="[animClass, tempClass, animClass === 'anim-rain' || animClass === 'anim-storm' ? rainLevel : '']"
    >
      <view v-if="animClass === 'anim-sunny'" class="sun-glow" />
      <template v-if="animClass === 'anim-night'">
        <view class="moon-glow" />
        <view v-for="(star, i) in stars" :key="'star' + i" class="star" :style="star" />
      </template>
      <template v-if="animClass === 'anim-cloudy' || animClass === 'anim-storm'">
        <view class="cloud cloud--1" />
        <view class="cloud cloud--2" />
      </template>
      <template v-if="animClass === 'anim-fog'">
        <view class="fog-band fog-band--1" />
        <view class="fog-band fog-band--2" />
      </template>
      <template v-if="animClass === 'anim-rain' || animClass === 'anim-storm'">
        <view v-for="(drop, i) in rainDrops.slice(0, rainCount)" :key="'rain' + i" class="rain-drop" :style="drop" />
      </template>
      <template v-if="animClass === 'anim-snow'">
        <view v-for="(flake, i) in snowFlakes" :key="'snow' + i" class="snow-flake" :style="flake" />
      </template>
      <view v-if="animClass === 'anim-storm'" class="storm-flash" />
    </view>

    <view v-if="loading && data" class="refresh-tip">
      <view class="refresh-tip__spinner" />
      <text class="refresh-tip__text">正在更新…</text>
    </view>

    <view v-if="loading && !data" class="state">正在获取天气…</view>

    <view v-else-if="error && !data" class="state">
      <text class="state__text">{{ error }}</text>
      <view class="state__btn" @click="load(true)">重新获取</view>
    </view>

    <template v-else>
      <!-- 实况 -->
      <view v-if="now" class="now-card" :class="tempClass">
        <view class="now-card__head">
          <view class="now-card__place">
            <image
              v-if="now.iconUrl && !failedIcons.now"
              class="now-card__icon-img"
              :src="now.iconUrl"
              mode="aspectFit"
              @error="onIconError('now')"
            />
            <text v-else class="iconfont icon-tianqi now-card__icon" />
            <view class="now-card__texts">
              <text class="now-card__city">广州 · 白云</text>
              <text class="now-card__time">{{ now.date }} {{ now.time }} 更新</text>
              <text v-if="fetchedAtText" class="now-card__fetched">数据获取于 {{ fetchedAtText }}</text>
              <text v-if="data?.source" class="now-card__fetched">数据来源：{{ data.source === 'caiyun' ? '彩云天气' : '中国天气网' }}</text>
            </view>
          </view>
          <text class="now-card__temp">{{ now.temp }}°</text>
        </view>
        <view class="now-card__body">
          <text class="now-card__weather">{{ now.weather || '—' }}</text>
          <view class="now-card__meta">
            <text class="now-card__meta-item">{{ now.wind || '—' }}</text>
            <text class="now-card__meta-item">湿度 {{ now.humidity || '—' }}</text>
            <text class="now-card__meta-item">AQI {{ now.aqi || '—' }}</text>
          </view>
        </view>
      </view>

      <!-- 未来两小时降雨（彩云分钟级） -->
      <view v-if="nowcast && nowcast.points.length" class="card nowcast">
        <view class="card__head">
          <text class="card__title">未来两小时</text>
          <text class="card__hint nowcast__desc">{{ nowcast.description || '暂无降水' }}</text>
        </view>
        <view class="nowcast__chart">
          <view v-for="point in nowcast.points" :key="point.time" class="nowcast__col">
            <view
              class="nowcast__bar"
              :class="nowcastBarClass(point.mm)"
              :style="{ height: nowcastBarHeight(point.mm) }"
            />
          </view>
        </view>
        <view class="nowcast__axis">
          <text>现在</text>
          <text>1 小时</text>
          <text>2 小时</text>
        </view>
        <text class="nowcast__source">数据由彩云天气提供</text>
      </view>

      <!-- 未来 24 小时 -->
      <view v-if="hours.length" class="card">
        <view class="card__head">
          <text class="card__title">未来 24 小时</text>
          <text class="card__hint">逐小时预报</text>
        </view>
        <scroll-view class="hour-scroll" scroll-x :show-scrollbar="false">
          <view
            v-for="(hour, index) in hours"
            :key="hour.time"
            class="hour-item"
            :class="{ 'hour-item--now': index === 0 }"
          >
            <text class="hour-item__time">{{ index === 0 ? '现在' : hour.time }}</text>
            <image
              v-if="hour.iconUrl && !failedIcons[hour.time]"
              class="hour-item__icon-img"
              :src="hour.iconUrl"
              mode="aspectFit"
              @error="onIconError(hour.time)"
            />
            <text
              v-else
              class="hour-item__icon iconfont"
              :class="hour.icon"
              :style="{ color: weatherIconColor(hour.icon) }"
            />
            <text class="hour-item__temp">{{ hour.temp }}°</text>
            <text class="hour-item__weather">{{ hour.weather || '—' }}</text>
            <text class="hour-item__wind">{{ hour.wind }}</text>
            <text class="hour-item__rain">{{ hour.rain || '0' }}mm</text>
          </view>
        </scroll-view>
      </view>

      <!-- 未来 15 天逐日预报 -->
      <view v-if="detailedDays.length" class="card">
        <view class="card__head">
          <text class="card__title">未来 15 天</text>
          <text class="card__hint">逐日预报</text>
        </view>
        <view class="day-list">
          <view
            v-for="day in detailedDays"
            :key="day.date"
            class="day-row"
            :class="{ 'day-row--weekend': isWeekend(day.week) }"
          >
            <view class="day-row__when">
              <text class="day-row__date">{{ formatWeatherDate(day.date) }}</text>
              <text class="day-row__week">{{ formatWeek(day.week) }}</text>
            </view>
            <view class="day-row__desc">
              <image
                v-if="dayIconUrl(day) && !failedIcons[day.date]"
                class="day-row__icon"
                :src="dayIconUrl(day)"
                mode="aspectFit"
                @error="onIconError(day.date)"
              />
              <text v-else class="iconfont icon-tianqi day-row__icon-fallback" />
              <view class="day-row__desc-texts">
                <text class="day-row__weather">{{ day.weather || '—' }}</text>
                <text class="day-row__wind">{{ day.wind || '—' }}</text>
              </view>
            </view>
            <view class="day-row__rain">
              <view class="day-row__rain-prob">
                <text class="day-row__rain-tag">降水</text>
                <text class="day-row__rain-value">{{ day.rainProb || '—' }}</text>
              </view>
              <text v-if="rainText(day)" class="day-row__rain-mm">{{ rainText(day) }}</text>
            </view>
            <view class="day-row__temp-box">
              <text class="day-row__temp">{{ day.min }}° / {{ day.max }}°</text>
              <text
                v-if="trends[day.date]"
                class="day-row__trend"
                :class="`day-row__trend--${trends[day.date].type}`"
              >
                {{ trends[day.date].text }}
              </text>
            </view>
          </view>
        </view>
      </view>

      <view class="calendar-entry" @click="goCalendar">
        <text class="iconfont icon-riqi calendar-entry__icon" />
        <text class="calendar-entry__text">查看未来 45 天日历</text>
        <text class="calendar-entry__arrow">›</text>
      </view>

      <view class="footer">
        <text class="footer__text">数据来源：中国天气网（中央气象台），16 天后为趋势预报</text>
        <text class="footer__refresh" @click="refresh">刷新</text>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onPullDownRefresh, onShow } from '@dcloudio/uni-app'
import { themeVarsRef } from '@/shared'
import {
  formatWeatherDate,
  formatWeek,
  getCachedRainNowcast,
  getCaiyunLastError,
  getRainNowcast,
  getWeather,
  getWeatherSource,
  resetCaiyunCooldown,
  saveWeatherSource,
  weatherIconUrlByText,
  type RainNowcast,
  type WeatherData,
  type WeatherDay,
  type WeatherSource,
} from '@/shared/utils/weather'

const data = ref<WeatherData | null>(null)
const nowcast = ref<RainNowcast | null>(null)
const loading = ref(true)

/** 数据源切换 */
const source = ref<WeatherSource>(getWeatherSource())
const sourceTabs: Array<{ label: string; value: WeatherSource }> = [
  { label: '彩云', value: 'caiyun' },
  { label: '天气网', value: 'weathercn' },
]

/** 彩云异常降级后，把数据源标记回天气网 */
const syncSourceWith = (fetched: WeatherData | null) => {
  if (source.value === 'caiyun' && fetched?.source === 'weathercn') {
    source.value = 'weathercn'
    saveWeatherSource('weathercn')
  }
}

const switchSource = async (next: WeatherSource) => {
  if (next === source.value) return
  source.value = next
  saveWeatherSource(next)
  // 手动切到彩云视为主动重试，解除冷却，确保真的发一次请求
  if (next === 'caiyun') resetCaiyunCooldown()
  nowcast.value = null
  await load(true)
  // 彩云不可用（无 token / 限流）时会自动降级，明确提示原因
  if (next === 'caiyun' && data.value?.source === 'weathercn') {
    uni.showModal({
      title: '彩云天气不可用',
      content: getCaiyunLastError() || '未配置 token、网络异常或请求超时，已使用中国天气网',
      showCancel: false,
    })
  }
}
const error = ref('')

const now = computed(() => data.value?.now || null)
const hours = computed(() => data.value?.hours || [])

/** 动画类型：按天气现象决定 */
const isNight = () => {
  const hour = new Date().getHours()
  return hour < 6 || hour >= 19
}

const animClass = computed(() => {
  const weather = now.value?.weather || ''
  if (weather.includes('雷')) return 'anim-storm'
  if (weather.includes('雨')) return 'anim-rain'
  if (weather.includes('雪')) return 'anim-snow'
  if (weather.includes('雾') || weather.includes('霾')) return 'anim-fog'
  if (weather.includes('晴')) return isNight() ? 'anim-night' : 'anim-sunny'
  if (weather.includes('云') || weather.includes('阴')) return 'anim-cloudy'
  return ''
})

/** 雨量等级：影响雨滴数量和速度 */
const rainLevel = computed(() => {
  const weather = now.value?.weather || ''
  if (weather.includes('暴雨')) return 'rain-heavy'
  if (weather.includes('大雨') || weather.includes('雷')) return 'rain-mid'
  return 'rain-light'
})

const rainCount = computed(() => {
  if (rainLevel.value === 'rain-heavy') return 40
  if (rainLevel.value === 'rain-mid') return 30
  return 18
})

/** 温度配色 */
const tempClass = computed(() => {
  const temp = Number(now.value?.temp)
  if (!Number.isFinite(temp)) return ''
  if (temp >= 30) return 'temp-hot'
  if (temp >= 15) return ''
  if (temp >= 5) return 'temp-cool'
  return 'temp-cold'
})

/** 雨滴 / 雪花 / 星星粒子（进入页面时生成一次） */
const rainDrops = Array.from({ length: 40 }, () => ({
  left: `${Math.floor(Math.random() * 100)}%`,
  animationDelay: `${(Math.random() * 1.6).toFixed(2)}s`,
  opacity: (0.25 + Math.random() * 0.35).toFixed(2),
}))

const stars = Array.from({ length: 26 }, () => {
  const size = 2 + Math.floor(Math.random() * 4)
  return {
    left: `${Math.floor(Math.random() * 100)}%`,
    top: `${Math.floor(Math.random() * 55)}%`,
    width: `${size}rpx`,
    height: `${size}rpx`,
    animationDelay: `${(Math.random() * 4).toFixed(2)}s`,
    animationDuration: `${(2.4 + Math.random() * 3).toFixed(2)}s`,
  }
})

const snowFlakes = Array.from({ length: 20 }, () => {
  const size = 6 + Math.floor(Math.random() * 8)
  return {
    left: `${Math.floor(Math.random() * 100)}%`,
    width: `${size}rpx`,
    height: `${size}rpx`,
    animationDelay: `${(Math.random() * 6).toFixed(2)}s`,
    animationDuration: `${(5 + Math.random() * 4).toFixed(2)}s`,
  }
})
const detailedDays = computed(() => (data.value?.days || []).filter((day) => day.detailed))

/** 升降温提醒：最高温/最低温任一变幅达到 4 度即提醒，取变幅较大的显示 */
const trends = computed(() => {
  const map: Record<string, { type: string; text: string }> = {}
  const currentTemp = now.value && now.value.temp ? Number(now.value.temp) : null
  detailedDays.value.forEach((day, index) => {
    const prev = index > 0 ? detailedDays.value[index - 1] : null
    const prevMax = prev ? prev.max : Number.isFinite(currentTemp) ? currentTemp : null
    const prevMin = prev ? prev.min : Number.isFinite(currentTemp) ? currentTemp : null
    const diffs: number[] = []
    if (day.max !== null && prevMax !== null) diffs.push(Math.round(day.max - prevMax))
    if (day.min !== null && prevMin !== null) diffs.push(Math.round(day.min - prevMin))
    if (!diffs.length) return
    const diff = diffs.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a))
    if (Math.abs(diff) < 4) return
    map[day.date] = {
      type: diff > 0 ? 'up' : 'down',
      text: `${diff > 0 ? '↑' : '↓'}${Math.abs(diff)}°`,
    }
  })
  return map
})

const load = async (force = false) => {
  loading.value = true
  error.value = ''
  try {
    const fetched = await getWeather(force, source.value)
    data.value = fetched
    syncSourceWith(fetched)
  } catch (e: any) {
    error.value = String(e?.message || e || '获取天气失败')
  } finally {
    loading.value = false
  }
  // 彩云模式下雨量随天气一起缓存，优先直接读取；中国天气网没有分钟级数据
  nowcast.value =
    source.value === 'caiyun' ? getCachedRainNowcast() || (await getRainNowcast(false)) : null
}

const refresh = () => load(true)

/** 已有数据时静默拉取最新预报，失败则保留当前展示，不打断阅读 */
const refreshSilently = async () => {
  try {
    const fresh = await getWeather(true, source.value)
    data.value = fresh
    syncSourceWith(fresh)
  } catch (e) {
    return
  }
  nowcast.value =
    source.value === 'caiyun' ? getCachedRainNowcast() || (await getRainNowcast(false)) : null
}

/** 数据实际获取时间，用于判断是否真的刷新过 */
const fetchedAtText = computed(() => {
  const time = data.value?.updatedAt
  if (!time) return ''
  const date = new Date(time)
  const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`)
  const today = new Date()
  const sameDay = date.toDateString() === today.toDateString()
  const clock = `${pad2(date.getHours())}:${pad2(date.getMinutes())}`
  // 跨天时带上日期，避免只看到时间误以为是今天的
  return sameDay ? clock : `${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${clock}`
})

const goCalendar = () => {
  uni.navigateTo({ url: '/pages/weather/calendar/index' })
}

/** 天气图标配色：晴黄、多云灰蓝、阴灰、降水蓝 */
const weatherIconColor = (icon: string) => {
  if (icon === 'icon-qingtian') return '#ffb300'
  if (icon === 'icon-_duoyun') return '#8fa6bf'
  if (icon === 'icon-yintian') return '#8c9aa8'
  return '#2f8ef2'
}

/** Meteocons 加载失败时回退 iconfont */
const failedIcons = ref<Record<string, boolean>>({})
const onIconError = (key: string) => {
  failedIcons.value[key] = true
}

const dayIconUrl = (day: WeatherDay) => weatherIconUrlByText(day.weather)

/** 周六 / 周日 */
const isWeekend = (week: string) => week === '六' || week === '日'

/** 未来两小时降雨柱状图 */
const nowcastMax = computed(() => {
  const list = nowcast.value?.points || []
  return Math.max(0.1, ...list.map((point) => point.mm))
})

const nowcastBarHeight = (mm: number) =>
  `${Math.max(mm > 0 ? 8 : 3, Math.round((mm / nowcastMax.value) * 100))}%`

const nowcastBarClass = (mm: number) => {
  if (mm >= 2) return 'nowcast__bar--heavy'
  if (mm > 0) return 'nowcast__bar--light'
  return 'nowcast__bar--none'
}

/** 白天/夜间降水量文案，如「白3.1/夜1.9mm」 */
const rainText = (day: WeatherDay) => {
  const parts: string[] = []
  if (Number(day.rainDay) > 0) parts.push(`白${day.rainDay}`)
  if (Number(day.rainNight) > 0) parts.push(`夜${day.rainNight}`)
  return parts.length ? `${parts.join('/')}mm` : ''
}

onShow(() => {
  if (!data.value) {
    load()
    return
  }
  // 已有数据时静默刷新，避免每次进入都停留在半小时前的缓存
  refreshSilently()
})

onPullDownRefresh(async () => {
  await load(true)
  uni.stopPullDownRefresh()
})
</script>

<style lang="scss" scoped>
.page {
  position: relative;
  min-height: calc(100vh - 140rpx);
  padding: $commonPadding $commonPadding calc($commonPadding * 3);
  background: transparent;
  box-sizing: border-box;
}

.weather-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
  background: $color-bg;

  &.temp-hot {
    background: linear-gradient(160deg, #fff2e0 0%, $color-bg 55%);
  }

  &.temp-cool {
    background: linear-gradient(160deg, #e8f4ff 0%, $color-bg 55%);
  }

  &.temp-cold {
    background: linear-gradient(160deg, #e8ecff 0%, $color-bg 55%);
  }
}

.now-card,
.card,
.calendar-entry,
.footer,
.state {
  position: relative;
  z-index: 1;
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

.now-card {
  position: relative;
  overflow: hidden;
  background: $color-surface;
  border-radius: $smallRadius;
  padding: $commonPadding;
  margin-bottom: 24rpx;
  box-shadow: $card-shadow;

  &--hot,
  &.temp-hot {
    background: linear-gradient(155deg, #fff5e8 0%, #ffffff 62%);
  }

  &--cool,
  &.temp-cool {
    background: linear-gradient(155deg, #eef7ff 0%, #ffffff 62%);
  }

  &--cold,
  &.temp-cold {
    background: linear-gradient(155deg, #eef1ff 0%, #ffffff 62%);
  }

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__place {
    display: flex;
    align-items: center;
    gap: 16rpx;
  }

  &__icon {
    font-size: 56rpx;
    color: $theme-color;
  }

  &__icon-img {
    width: 64rpx;
    height: 64rpx;
  }

  &__texts {
    display: flex;
    flex-direction: column;
    gap: 4rpx;
  }

  &__city {
    font-size: 28rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__time {
    font-size: 20rpx;
    color: $text-muted;
  }

  &__fetched {
    font-size: 20rpx;
    color: $text-weak;
  }

  &__temp {
    font-size: 76rpx;
    font-weight: 600;
    line-height: 1;
    color: $theme-color;
  }

  &__body {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 20rpx;
    padding-top: $smallPadding;
    border-top: 1rpx solid $color-border;
  }

  &__weather {
    font-size: 30rpx;
    font-weight: 500;
    color: $text-title;
  }

  &__meta {
    display: flex;
    align-items: center;
    gap: 20rpx;
  }

  &__meta-item {
    font-size: 22rpx;
    color: $text-muted;
  }
}

.now-card__head,
.now-card__body {
  position: relative;
  z-index: 1;
}

.sun-glow {
  position: absolute;
  top: -140rpx;
  right: -120rpx;
  width: 460rpx;
  height: 460rpx;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 186, 64, 0.32) 0%, rgba(255, 186, 64, 0) 68%);
  animation: wp-sun-pulse 6s ease-in-out infinite;
}

@keyframes wp-sun-pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 0.8;
  }
  50% {
    transform: scale(1.12);
    opacity: 1;
  }
}

.moon-glow {
  position: absolute;
  top: -120rpx;
  right: -100rpx;
  width: 400rpx;
  height: 400rpx;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(210, 225, 255, 0.28) 0%, rgba(210, 225, 255, 0) 70%);
  animation: wp-sun-pulse 8s ease-in-out infinite;
}

.star {
  position: absolute;
  border-radius: 50%;
  background: #ffffff;
  opacity: 0.15;
  animation: wp-star-twinkle ease-in-out infinite;
}

@keyframes wp-star-twinkle {
  0%,
  100% {
    opacity: 0.15;
    transform: scale(0.8);
  }
  50% {
    opacity: 0.9;
    transform: scale(1.15);
  }
}

.fog-band {
  position: absolute;
  left: -30%;
  width: 160%;
  height: 140rpx;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0));
  filter: blur(18rpx);
  animation: wp-fog-drift 26s linear infinite;

  &--1 {
    top: 22%;
  }

  &--2 {
    top: 55%;
    height: 180rpx;
    opacity: 0.7;
    animation-duration: 38s;
    animation-delay: -8s;
  }
}

@keyframes wp-fog-drift {
  from {
    transform: translateX(-8%);
  }
  to {
    transform: translateX(8%);
  }
}

.cloud {
  position: absolute;
  top: 180rpx;
  left: -260rpx;
  width: 240rpx;
  height: 64rpx;
  border-radius: 40rpx;
  background: rgba(122, 163, 214, 0.14);
  animation: wp-cloud-move 26s linear infinite;

  &::before,
  &::after {
    content: '';
    position: absolute;
    border-radius: 50%;
    background: inherit;
  }

  &::before {
    width: 100rpx;
    height: 100rpx;
    left: 30rpx;
    top: -44rpx;
  }

  &::after {
    width: 70rpx;
    height: 70rpx;
    right: 30rpx;
    top: -28rpx;
  }

  &--2 {
    top: 420rpx;
    width: 180rpx;
    height: 48rpx;
    opacity: 0.7;
    animation-duration: 36s;
    animation-delay: -12s;
  }
}

@keyframes wp-cloud-move {
  from {
    left: -260rpx;
  }
  to {
    left: 108%;
  }
}

.rain-drop {
  position: absolute;
  top: -30rpx;
  width: 2rpx;
  height: 46rpx;
  border-radius: 2rpx;
  background: linear-gradient(to bottom, rgba(94, 156, 255, 0), rgba(94, 156, 255, 0.75));
  animation: wp-rain-fall 1s linear infinite;
}

.rain-light .rain-drop {
  animation-duration: 1.1s;
}

.rain-mid .rain-drop {
  animation-duration: 0.75s;
}

.rain-heavy .rain-drop {
  animation-duration: 0.5s;
}

@keyframes wp-rain-fall {
  0% {
    transform: translateY(0);
    opacity: 0;
  }
  15% {
    opacity: 1;
  }
  100% {
    transform: translateY(120vh);
    opacity: 0;
  }
}

.snow-flake {
  position: absolute;
  top: -20rpx;
  border-radius: 50%;
  background: rgba(160, 200, 255, 0.9);
  animation: wp-snow-fall linear infinite;
}

@keyframes wp-snow-fall {
  0% {
    transform: translate3d(0, 0, 0);
    opacity: 0;
  }
  15% {
    opacity: 0.9;
  }
  50% {
    transform: translate3d(20rpx, 60vh, 0);
  }
  100% {
    transform: translate3d(-16rpx, 115vh, 0);
    opacity: 0;
  }
}

.storm-flash {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #ffffff;
  opacity: 0;
  animation: wp-storm-flash 8s ease-in-out infinite;
}

@keyframes wp-storm-flash {
  0%,
  90%,
  100% {
    opacity: 0;
  }
  91% {
    opacity: 0.22;
  }
  92% {
    opacity: 0;
  }
  93% {
    opacity: 0.16;
  }
  94% {
    opacity: 0;
  }
}

.card {
  background: $color-surface;
  border-radius: $smallRadius;
  padding: $commonPadding;
  margin-bottom: 24rpx;
  box-shadow: $card-shadow;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8rpx;
  }

  &__title {
    font-size: 26rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__hint {
    font-size: 20rpx;
    color: $text-muted;
  }
}

.day-row {
  display: flex;
  align-items: center;
  padding: $commonPadding 0;
  border-bottom: 1rpx solid $color-border;

  &:last-child {
    border-bottom: none;
  }

  &--weekend {
    background: rgba(var(--theme-color-rgb), 0.03);
  }

  &__when {
    width: 112rpx;
    display: flex;
    flex-direction: column;
    gap: 6rpx;
  }

  &__date {
    font-size: 32rpx;
    font-weight: 500;
    color: $text-title;
  }

  &__week {
    font-size: 24rpx;
    color: $text-muted;
  }

  &__desc {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 10rpx;
  }

  &__icon {
    width: 72rpx;
    height: 72rpx;
    flex-shrink: 0;
  }

  &__icon-fallback {
    font-size: 60rpx;
    color: $theme-color;
    flex-shrink: 0;
  }

  &__desc-texts {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 6rpx;
  }

  &__weather {
    font-size: 30rpx;
    color: $text-title;
  }

  &__wind {
    font-size: 24rpx;
    color: $text-muted;
  }

  &__rain {
    width: 158rpx;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 6rpx;
    flex-shrink: 0;
  }

  &__rain-prob {
    display: flex;
    align-items: center;
    gap: 6rpx;
  }

  &__rain-tag {
    font-size: 18rpx;
    line-height: 1.4;
    color: $text-muted;
    background: $color-surface-soft;
    padding: $smallPadding;
    border-radius: 4rpx;
  }

  &__rain-value {
    font-size: 26rpx;
    color: $text-muted;
  }

  &__rain-mm {
    font-size: 22rpx;
    color: $theme-color;
    white-space: nowrap;
  }

  &__temp-box {
    width: 150rpx;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 4rpx;
    flex-shrink: 0;
  }

  &__temp {
    font-size: 32rpx;
    font-weight: 600;
    text-align: right;
    color: $text-title;
  }

  &__trend {
    font-size: 24rpx;
    font-weight: 600;

    &--up {
      color: #e2543a;
    }

    &--down {
      color: #2f8ef2;
    }
  }
}

.nowcast {
  &__desc {
    max-width: 72%;
    text-align: right;
  }

  &__chart {
    display: flex;
    align-items: flex-end;
    gap: 2rpx;
    height: 160rpx;
    padding-top: $smallPadding;
  }

  &__col {
    flex: 1;
    height: 100%;
    display: flex;
    align-items: flex-end;
  }

  &__bar {
    width: 100%;
    border-radius: 4rpx 4rpx 0 0;

    &--none {
      background: rgba(140, 154, 168, 0.18);
    }

    &--light {
      background: #7fb6ff;
    }

    &--heavy {
      background: #2f8ef2;
    }
  }

  &__axis {
    display: flex;
    justify-content: space-between;
    margin-top: 10rpx;
    font-size: 20rpx;
    color: $text-muted;
  }

  &__source {
    margin-top: 8rpx;
    font-size: 20rpx;
    color: $text-weak;
  }
}

.source-tabs {
  display: flex;
  align-items: center;
  padding: $smallPadding;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.22);

  &__item {
    padding: $smallPadding;
    border-radius: 999rpx;
    font-size: 22rpx;
    color: rgba(255, 255, 255, 0.92);

    &--on {
      color: $theme-color;
      font-weight: 600;
      background: #ffffff;
      box-shadow: 0 4rpx 10rpx rgba(0, 0, 0, 0.08);
    }
  }
}

.refresh-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  padding: 0 0 $smallPadding;

  &__spinner {
    width: 24rpx;
    height: 24rpx;
    border: 3rpx solid rgba(var(--theme-color-rgb), 0.25);
    border-top-color: $theme-color;
    border-radius: 50%;
    animation: wp-refresh-spin 0.8s linear infinite;
  }

  &__text {
    font-size: 22rpx;
    color: $text-muted;
  }
}

@keyframes wp-refresh-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.hour-scroll {
  width: 100%;
  white-space: nowrap;
}

.hour-item {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 4rpx;
  width: 112rpx;
  padding: $smallPadding 0;
  margin-right: 8rpx;
  border-radius: $smallRadius;
  border: 2rpx solid transparent;
  background: $color-surface-soft;

  &--now {
    background: $theme-soft;
    border-color: $theme-line;
  }

  &__time {
    font-size: 20rpx;
    color: $text-muted;
  }

  &__icon {
    font-size: 48rpx;
    line-height: 1.2;
  }

  &__icon-img {
    width: 56rpx;
    height: 56rpx;
  }

  &__temp {
    font-size: 28rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__weather {
    font-size: 18rpx;
    color: $text-muted;
  }

  &__wind {
    font-size: 18rpx;
    color: $text-muted;
  }

  &__rain {
    font-size: 18rpx;
    color: $theme-color;
  }
}

.calendar-entry {
  display: flex;
  align-items: center;
  gap: 16rpx;
  background: $color-surface;
  border-radius: $smallRadius;
  padding: $commonPadding;
  margin-bottom: 24rpx;
  box-shadow: $card-shadow;

  &__icon {
    font-size: 40rpx;
    color: $theme-color;
  }

  &__text {
    flex: 1;
    font-size: 26rpx;
    color: $text-title;
  }

  &__arrow {
    font-size: 32rpx;
    color: $text-weak;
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
