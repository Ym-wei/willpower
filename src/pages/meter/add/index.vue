<template>
  <common-nav-bar title="新增抄表" />
  <view class="page" :style="[themeVarsRef]">

    <view class="tip">
      <text>填写本次各房间的电表、水表读数，两项都留空的房间不会记录。</text>
      <text class="tip__link" @click="goTemplate">修改房间模板 ›</text>
    </view>

    <view class="card">
      <view v-if="rows.length" class="room-list">
        <view v-for="(row, index) in rows" :key="row.room" class="room-item">
          <view class="room-item__head">
            <view class="room-item__badge">{{ index + 1 }}</view>
            <text class="room-item__room">{{ row.room }}</text>
          </view>
          <view class="room-item__fields">
            <view class="meter-field">
              <text class="meter-field__label">电表</text>
              <view class="meter-field__box">
                <input
                  class="meter-field__input"
                  type="digit"
                  :value="row.value"
                  :placeholder="electricPlaceholder(row.room)"
                  @input="(e: any) => onInput(index, 'value', e)"
                />
                <text class="meter-field__unit">度</text>
              </view>
            </view>
            <view class="meter-field">
              <text class="meter-field__label">水表</text>
              <view class="meter-field__box">
                <input
                  class="meter-field__input"
                  type="digit"
                  :value="row.water"
                  :placeholder="waterPlaceholder(row.room)"
                  @input="(e: any) => onInput(index, 'water', e)"
                />
                <text class="meter-field__unit">吨</text>
              </view>
            </view>
          </view>
        </view>
      </view>
      <view v-else class="empty">还没有房间，请先到模板中添加</view>
    </view>

    <view class="footer-bar">
      <view class="save-btn" @click="onSubmit">保存</view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getCurrentTime } from '@/shared/utils/date'
import {
  addMeterRecord,
  getMeterRecords,
  getMeterTemplate,
  type MeterItem,
  type MeterRecord,
} from '@/shared/db'
import { autoBackupMeter } from '@/shared/utils/meterSync'

interface DraftRow {
  room: string
  value: string
  water: string
}

type ReadingKey = 'value' | 'water'

const rows = ref<DraftRow[]>([])
const latest = ref<MeterRecord | null>(null)

const load = async () => {
  const [records, template] = await Promise.all([getMeterRecords(), getMeterTemplate()])
  latest.value = records[0] || null
  const filled = new Set(
    rows.value.filter((row) => row.value !== '' || row.water !== '').map((row) => row.room),
  )
  rows.value = template.map((item) => {
    const prevRow = filled.has(item.room) ? rows.value.find((row) => row.room === item.room) : null
    return {
      room: item.room,
      value: prevRow?.value || '',
      water: prevRow?.water || '',
    }
  })
}

onShow(load)

const goBack = () => {
  uni.navigateBack()
}

const goTemplate = () => {
  uni.navigateTo({ url: '/pages/meter/template/index' })
}

const electricPlaceholder = (room: string) => {
  const item = latest.value?.items.find((entry) => entry.room === room)
  return item ? `上次 ${item.value}` : '读数'
}

const waterPlaceholder = (room: string) => {
  const item = latest.value?.items.find((entry) => entry.room === room)
  return item?.water ? `上次 ${item.water}` : '读数'
}

const onInput = (index: number, key: ReadingKey, event: any) => {
  const raw = String(event?.detail?.value ?? '')
  if (!rows.value[index]) return
  rows.value[index][key] = raw
}

const onSubmit = async () => {
  const items: MeterItem[] = []
  for (const row of rows.value) {
    const room = row.room.trim()
    const rawElectric = String(row.value).trim()
    const rawWater = String(row.water).trim()
    if (!room || (!rawElectric && !rawWater)) continue
    const electric = rawElectric === '' ? 0 : Number(rawElectric)
    const water = rawWater === '' ? undefined : Number(rawWater)
    if (!Number.isFinite(electric) || electric < 0) {
      uni.showToast({ title: `「${room}」电表读数无效`, icon: 'none' })
      return
    }
    if (water !== undefined && (!Number.isFinite(water) || water < 0)) {
      uni.showToast({ title: `「${room}」水表读数无效`, icon: 'none' })
      return
    }
    items.push({ room, value: electric, ...(water === undefined ? {} : { water }) })
  }
  if (!items.length) {
    uni.showToast({ title: '请至少填写一个房间的读数', icon: 'none' })
    return
  }
  try {
    await addMeterRecord(getCurrentTime(true), items)
    // 新增抄表记录后自动备份 meter.json
    autoBackupMeter()
    uni.showToast({ title: '已保存', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 400)
  } catch (e) {
    console.error('add meter record error:', e)
    uni.showToast({ title: '保存失败，请重试', icon: 'none' })
  }
}
</script>

<style lang="scss" scoped>
.page {
  min-height: calc(100vh - 140rpx);
  padding: $commonPadding $commonPadding 180rpx;
  background: $color-bg;
  box-sizing: border-box;
}

.tip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding: 0 4rpx 20rpx;
  font-size: 22rpx;
  line-height: 1.5;
  color: $text-muted;

  &__link {
    color: $theme-color;
    flex-shrink: 0;
  }
}

.card {
  background: $color-surface;
  border-radius: $smallRadius;
  padding: 24rpx;
  box-shadow: $card-shadow;
}

.room-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.room-item {
  padding: 20rpx;
  border-radius: $smallRadius;
  background: $color-surface-soft;
  border: 1rpx solid $color-border;

  &__head {
    display: flex;
    align-items: center;
    gap: 14rpx;
    margin-bottom: 16rpx;
  }

  &__badge {
    width: 44rpx;
    height: 44rpx;
    line-height: 44rpx;
    text-align: center;
    border-radius: $smallRadius;
    font-size: 22rpx;
    font-weight: 600;
    color: $theme-color;
    background: $theme-soft;
    flex-shrink: 0;
  }

  &__room {
    flex: 1;
    min-width: 0;
    font-size: 30rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__fields {
    display: flex;
    flex-wrap: wrap;
    gap: 14rpx;
  }
}

.meter-field {
  width: calc(50% - 7rpx);
  display: flex;
  flex-direction: column;
  gap: 8rpx;

  &__label {
    font-size: 22rpx;
    color: $text-secondary;
  }

  &__box {
    display: flex;
    align-items: center;
    gap: 8rpx;
    height: 68rpx;
    padding: 0 14rpx;
    border-radius: $smallRadius;
    background: $color-surface;
    border: 1rpx solid $color-border;
    box-sizing: border-box;
  }

  &__input {
    flex: 1;
    min-width: 0;
    height: 100%;
    font-size: 26rpx;
    color: $text-title;
  }

  &__unit {
    font-size: 20rpx;
    color: $text-muted;
    flex-shrink: 0;
  }
}

.empty {
  padding: 48rpx 0;
  text-align: center;
  font-size: 24rpx;
  color: $text-muted;
}

.footer-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
  padding: 20rpx $commonPadding calc(20rpx + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, rgba(var(--color-bg-rgb, 245, 246, 248), 0), $color-bg 30%);
}

.save-btn {
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  background: $theme-gradient;
  color: #fff;
  font-size: 30rpx;
  font-weight: 500;
  border-radius: $smallRadius;
  box-shadow: 0 8rpx 20rpx rgba(var(--theme-color-rgb), 0.28);
}
</style>
