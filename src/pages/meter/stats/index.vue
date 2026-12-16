<template>
  <view class="page" :style="{ paddingTop: statusBarHeight + 'px' }">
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

    <view v-if="roomStats.length" class="card">
      <view class="card__head">
        <text class="card__title">各房间用量</text>
        <text class="card__hint">按房间号排序 · 点击查看记录</text>
      </view>
      <view
        v-for="item in roomStats"
        :key="item.room"
        class="room"
        @click="openRoom(item.room)"
      >
        <view class="room__head">
          <text class="room__name-badge" :style="roomStyle(item.room)">{{ item.room }}</text>
          <text class="room__latest">{{ item.latest }}</text>
        </view>
        <view class="room__meta">
          <text class="room__diff">{{ item.diffText }}</text>
          <view class="room__right">
            <text class="room__total">累计 {{ item.usage }}</text>
            <text class="room__arrow">›</text>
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
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getStatusBarHeight } from '@/shared'
import { getMeterRecords, type MeterRecord } from '@/shared/db'

const statusBarHeight = getStatusBarHeight()
const records = ref<MeterRecord[]>([])

const ROOM_COLORS = [
  { color: '#ff7a45', bg: '#fff2ea' },
  { color: '#2f80ed', bg: '#eaf3ff' },
  { color: '#27ae60', bg: '#e9f8ef' },
  { color: '#d48806', bg: '#fff7e0' },
  { color: '#8e5cf7', bg: '#f3edff' },
  { color: '#13a8a8', bg: '#e6f7f7' },
  { color: '#eb4f8a', bg: '#ffecf4' },
  { color: '#5b6cff', bg: '#eef1ff' },
  { color: '#d46b08', bg: '#fff4e6' },
  { color: '#7cb305', bg: '#f4fbe6' },
]

const roomStyle = (room: string) => {
  let hash = 0
  for (let i = 0; i < room.length; i++) {
    hash = (hash * 31 + room.charCodeAt(i)) >>> 0
  }
  const item = ROOM_COLORS[hash % ROOM_COLORS.length]
  return { color: item.color, background: item.bg }
}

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

const totalUsage = computed(() => {
  const sum = roomStats.value.reduce((total, item) => total + item.usage, 0)
  return Math.round(sum * 100) / 100
})

const load = async () => {
  records.value = await getMeterRecords()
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
  background: #f5f6f8;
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
    background: #ffffff;
    color: #666666;
    font-size: 40rpx;
  }

  &__title {
    font-size: 34rpx;
    font-weight: 600;
    color: #1f2329;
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
    background: #ffffff;
    border-radius: 20rpx;
    box-shadow: 0 8rpx 24rpx rgba(17, 24, 39, 0.04);
  }

  &__value {
    font-size: 40rpx;
    font-weight: 700;
    color: #1f2329;
  }

  &__label {
    margin-top: 8rpx;
    font-size: 22rpx;
    color: #9aa0a6;
  }
}

.card {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 24rpx;
  box-shadow: 0 8rpx 24rpx rgba(17, 24, 39, 0.04);

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8rpx;
  }

  &__title {
    font-size: 26rpx;
    font-weight: 500;
    color: #5f6672;
  }

  &__hint {
    font-size: 22rpx;
    color: #c0c4cc;
  }
}

.room {
  padding: 22rpx 0;
  border-bottom: 1rpx solid #f5f6f8;

  &:last-child {
    border-bottom: none;
  }

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__name-badge {
    padding: 6rpx 18rpx;
    border-radius: 12rpx;
    font-size: 26rpx;
    font-weight: 700;
  }

  &__latest {
    font-size: 32rpx;
    font-weight: 700;
    color: #1f2329;
  }

  &__meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 8rpx;
  }

  &__diff {
    font-size: 22rpx;
    color: #9aa0a6;
  }

  &__right {
    display: flex;
    align-items: center;
  }

  &__total {
    font-size: 22rpx;
    color: #ff5c58;
  }

  &__arrow {
    margin-left: 10rpx;
    font-size: 32rpx;
    color: #c0c4cc;
    line-height: 1;
  }
}

.empty-wrap {
  padding-top: 60rpx;
}
</style>
