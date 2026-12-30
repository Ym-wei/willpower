<template>
  <common-nav-bar :title="editingId ? '修改抄表' : '新增抄表'" />
  <view class="page" :style="[themeVarsRef]">

    <view class="tip">
      <text>{{ editingId ? '修改本次各房间的电表、水表读数（0 也是有效读数，留空表示未抄），两项都留空的房间不会记录。' : '填写本次各房间的电表、水表读数（0 也是有效读数，留空表示未抄），两项都留空的房间不会记录。' }}</text>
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
import { onLoad, onShow } from '@dcloudio/uni-app'
import { getCurrentTime } from '@/shared/utils/date'
import {
  addMeterRecord,
  getMeterRecords,
  getMeterTemplate,
  updateMeterRecord,
  type MeterItem,
  type MeterRecord,
} from '@/shared/db'
import { autoBackupMeter } from '@/shared/utils/meterSync'
import {
  electricReadingOf,
  findPreviousElectricDesc,
  findPreviousWaterDesc,
  waterReadingOf,
} from '@/shared/utils/meterWater'

interface DraftRow {
  room: string
  value: string
  water: string
}

type ReadingKey = 'value' | 'water'

const rows = ref<DraftRow[]>([])
/** 每个房间最近一次非空水表读数，用于占位提示（跳过没抄水表的月份） */
const prevWaterMap = ref<Record<string, number>>({})
/** 每个房间最近一次非空电表读数，用于占位提示（跳过没抄电表的月份） */
const prevElectricMap = ref<Record<string, number>>({})
const editingId = ref(0)
const initialized = ref(false)

onLoad((query: any) => {
  editingId.value = Number(query?.id || 0)
})

const load = async () => {
  const [records, template] = await Promise.all([getMeterRecords(), getMeterTemplate()])
  const editIndex = editingId.value
    ? records.findIndex((record) => Number(record.id) === editingId.value)
    : -1
  const editing = editIndex > -1 ? records[editIndex] : null
  if (editingId.value && !editing) {
    rows.value = []
    initialized.value = true
    uni.showToast({ title: '记录不存在', icon: 'none' })
    setTimeout(() => uni.navigateBack(), 400)
    return
  }
  // 新增时参照所有历史记录；修改时以被修改记录之前的记录为参照
  const fromIndex = editing ? editIndex + 1 : 0
  const waterMap: Record<string, number> = {}
  const electricMap: Record<string, number> = {}
  records.slice(fromIndex).forEach((record) => {
    record.items.forEach((item) => {
      const recordIndex = records.indexOf(record)
      if (!(item.room in waterMap)) {
        const prev = findPreviousWaterDesc(records, recordIndex, item.room)
        if (prev) waterMap[item.room] = prev.reading
      }
      if (!(item.room in electricMap)) {
        const prev = findPreviousElectricDesc(records, recordIndex, item.room)
        if (prev) electricMap[item.room] = prev.reading
      }
    })
  })
  prevWaterMap.value = waterMap
  prevElectricMap.value = electricMap

  const draftByRoom = new Map(rows.value.map((row) => [row.room, row]))
  const rooms: string[] = []
  template.forEach((item) => {
    if (!rooms.includes(item.room)) rooms.push(item.room)
  })
  // 修改时保留原记录里已不在模板中的房间，避免编辑时丢数据
  editing?.items.forEach((item) => {
    if (!rooms.includes(item.room)) rooms.push(item.room)
  })

  rows.value = rooms.map((room) => {
    // 从模板页返回时保留当前已填写的内容（包括被清空的内容）
    const draft = initialized.value ? draftByRoom.get(room) : null
    if (draft) return { room, value: draft.value, water: draft.water }
    const item = editing?.items.find((entry) => entry.room === room)
    return {
      room,
      value: electricReadingOf(item) !== null ? String(item?.value) : '',
      water: waterReadingOf(item) !== null ? String(item?.water) : '',
    }
  })
  initialized.value = true
}

onShow(load)

const goBack = () => {
  uni.navigateBack()
}

const goTemplate = () => {
  uni.navigateTo({ url: '/pages/meter/template/index' })
}

const electricPlaceholder = (room: string) => {
  const prev = prevElectricMap.value[room]
  return prev !== undefined ? `上次 ${prev}` : '读数'
}

const waterPlaceholder = (room: string) => {
  const prev = prevWaterMap.value[room]
  return prev !== undefined ? `上次 ${prev}` : '读数'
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
    const electric = rawElectric === '' ? undefined : Number(rawElectric)
    const water = rawWater === '' ? undefined : Number(rawWater)
    if (electric !== undefined && (!Number.isFinite(electric) || electric < 0)) {
      uni.showToast({ title: `「${room}」电表读数无效`, icon: 'none' })
      return
    }
    if (water !== undefined && (!Number.isFinite(water) || water < 0)) {
      uni.showToast({ title: `「${room}」水表读数无效`, icon: 'none' })
      return
    }
    items.push({
      room,
      ...(electric !== undefined ? { value: electric, valueEntered: true } : {}),
      ...(water !== undefined ? { water } : {}),
    })
  }
  if (!items.length) {
    uni.showToast({ title: '请至少填写一个房间的读数', icon: 'none' })
    return
  }
  try {
    if (editingId.value) {
      await updateMeterRecord(editingId.value, items)
    } else {
      await addMeterRecord(getCurrentTime(true), items)
    }
    // 新增或修改抄表记录后自动备份 meter.json
    autoBackupMeter()
    uni.showToast({ title: editingId.value ? '已修改' : '已保存', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 400)
  } catch (e) {
    console.error(editingId.value ? 'update meter record error:' : 'add meter record error:', e)
    uni.showToast({ title: '保存失败，请重试', icon: 'none' })
  }
}
</script>

<style lang="scss" scoped>
.page {
  min-height: calc(100vh - 140rpx);
  padding: $commonPadding $commonPadding calc($commonPadding * 8);
  background: $color-bg;
  box-sizing: border-box;
}

.tip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding: 0 $smallPadding $smallPadding;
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
  padding: $commonPadding;
  box-shadow: $card-shadow;
}

.room-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.room-item {
  padding: $smallPadding;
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
    padding: 0 $smallPadding;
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
  padding: $commonPadding 0;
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
  padding: $smallPadding $commonPadding calc($smallPadding + env(safe-area-inset-bottom));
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
