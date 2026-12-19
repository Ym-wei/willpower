<template>
  <view class="page" :style="[{ paddingTop: statusBarHeight + 'px' }, themeVarsRef]">
    <view class="nav">
      <view class="nav__back" @click="goBack">‹</view>
      <view class="nav__title">修改模板</view>
      <view class="nav__space" />
    </view>

    <view class="tip">新增抄表时会按以下房间列表生成输入项：电费单价用于计算电费（元/度），房租、水费、垃圾费、楼梯灯费、网费、管理费为该房间各项固定费用。</view>

    <view class="card">
      <view v-if="items.length" class="room-list">
        <view v-for="(item, index) in items" :key="item.room" class="room-item">
          <view class="room-item__head">
            <view class="room-item__badge">{{ index + 1 }}</view>
            <text class="room-item__room">{{ item.room }}</text>
            <text class="room-item__del" @click="removeRoom(index)">×</text>
          </view>
          <view class="room-item__fields">
            <view v-for="field in feeFields" :key="field.key" class="fee-field">
              <text class="fee-field__label">{{ field.label }}</text>
              <view class="fee-field__box">
                <input
                  class="fee-field__input"
                  type="digit"
                  :value="item[field.key] || ''"
                  placeholder="0"
                  @input="(e: any) => onFeeInput(index, field.key, e)"
                />
                <text class="fee-field__unit">{{ field.unit }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>
      <view v-else class="empty">还没有房间，请在下方添加</view>

      <view class="add-row">
        <input
          v-model="newRoom"
          class="add-row__input"
          type="number"
          placeholder="房间号，如 701"
        />
        <view class="add-row__btn" @click="addRoom">添加</view>
      </view>
    </view>

    <view class="footer-bar">
      <view class="save-btn" @click="onSave">保存模板</view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getStatusBarHeight } from '@/shared'
import { getMeterTemplate, saveMeterTemplate, type MeterTemplateItem } from '@/shared/db'

type FeeKey = 'rent' | 'price' | 'water' | 'garbage' | 'stairLight' | 'network' | 'manage'

interface FeeField {
  key: FeeKey
  label: string
  unit: string
}

// 展示顺序：房租、电费、水费、垃圾费、楼梯灯费、网费、管理费
const feeFields: FeeField[] = [
  { key: 'rent', label: '房租', unit: '元/月' },
  { key: 'price', label: '电费', unit: '元/度' },
  { key: 'water', label: '水费', unit: '元/月' },
  { key: 'garbage', label: '垃圾费', unit: '元/月' },
  { key: 'stairLight', label: '楼梯灯费', unit: '元/月' },
  { key: 'network', label: '网费', unit: '元/月' },
  { key: 'manage', label: '管理费', unit: '元/月' },
]

const statusBarHeight = getStatusBarHeight()
const items = ref<MeterTemplateItem[]>([])
const newRoom = ref('')
let loaded = false

onShow(async () => {
  if (loaded) return
  loaded = true
  items.value = await getMeterTemplate()
})

const goBack = () => {
  uni.navigateBack()
}

const parseFee = (raw: string) => {
  const value = Number(String(raw ?? '').trim())
  return Number.isFinite(value) && value > 0 ? value : 0
}

const onFeeInput = (index: number, key: FeeKey, event: any) => {
  const raw = String(event?.detail?.value ?? '')
  if (!items.value[index]) return
  items.value[index][key] = parseFee(raw)
}

const addRoom = () => {
  const room = String(newRoom.value || '').trim()
  if (!room) {
    uni.showToast({ title: '请输入房间号', icon: 'none' })
    return
  }
  if (items.value.some((item) => item.room === room)) {
    uni.showToast({ title: '房间已存在', icon: 'none' })
    return
  }
  items.value.push({ room, price: 0, rent: 0, garbage: 0, water: 0, stairLight: 0, network: 0, manage: 0 })
  newRoom.value = ''
}

const removeRoom = (index: number) => {
  items.value.splice(index, 1)
}

const onSave = async () => {
  if (!items.value.length) {
    uni.showToast({ title: '请至少保留一个房间', icon: 'none' })
    return
  }
  try {
    await saveMeterTemplate(items.value)
    uni.showToast({ title: '模板已保存', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 400)
  } catch (e) {
    console.error('save meter template error:', e)
    uni.showToast({ title: '保存失败，请重试', icon: 'none' })
  }
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 0 $commonPadding 180rpx;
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

.tip {
  padding: 0 4rpx 20rpx;
  font-size: 22rpx;
  line-height: 1.6;
  color: $text-muted;
}

.card {
  background: $color-surface;
  border-radius: 20rpx;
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
  border-radius: 18rpx;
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
    border-radius: 12rpx;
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

  &__del {
    width: 48rpx;
    height: 48rpx;
    line-height: 44rpx;
    text-align: center;
    border-radius: 50%;
    font-size: 34rpx;
    color: $text-muted;
    background: $color-surface;
    flex-shrink: 0;
  }

  &__fields {
    display: flex;
    flex-wrap: wrap;
    gap: 14rpx;
  }
}

.fee-field {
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
    border-radius: 12rpx;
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

.add-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 24rpx;

  &__input {
    flex: 1;
    min-width: 0;
    height: 76rpx;
    padding: 0 20rpx;
    box-sizing: border-box;
    border-radius: 14rpx;
    background: $color-bg;
    border: 1rpx solid $color-border;
    font-size: 26rpx;
    color: $text-title;
  }

  &__btn {
    width: 128rpx;
    height: 76rpx;
    line-height: 76rpx;
    text-align: center;
    border-radius: 14rpx;
    font-size: 26rpx;
    font-weight: 600;
    color: #ffffff;
    background: $theme-gradient;
    flex-shrink: 0;
  }
}

.footer-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
  padding: 20rpx $commonPadding calc(20rpx + env(safe-area-inset-bottom));
  background: $color-bg;
}

.save-btn {
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  border-radius: 44rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
  background: $theme-gradient;
  box-shadow: 0 10rpx 20rpx rgba(var(--theme-color-rgb), 0.2);
}
</style>
