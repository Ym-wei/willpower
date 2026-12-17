<template>
  <view class="page" :style="[{ paddingTop: statusBarHeight + 'px' }, themeVarsRef]">
    <view class="nav">
      <view class="nav__back" @click="goBack">‹</view>
      <view class="nav__title">修改模板</view>
      <view class="nav__space" />
    </view>

    <view class="tip">新增抄表时会按以下房间列表生成输入项，单价用于计算电费（元/度）。</view>

    <view class="card">
      <view v-if="items.length" class="room-list">
        <view class="room-row room-row--head">
          <text class="room-row__index room-row__col-index">#</text>
          <text class="room-row__col-name">房间号</text>
          <text class="room-row__col-price">单价(元/度)</text>
          <text class="room-row__col-del" />
        </view>
        <view v-for="(item, index) in items" :key="item.room" class="room-row">
          <text class="room-row__index room-row__col-index">{{ index + 1 }}</text>
          <text class="room-row__name room-row__col-name">{{ item.room }}</text>
          <view class="room-row__price room-row__col-price">
            <input
              class="room-row__price-input"
              type="digit"
              :value="item.price || ''"
              placeholder="0"
              @input="(e: any) => onPriceInput(index, e)"
            />
          </view>
          <text class="room-row__del room-row__col-del" @click="removeRoom(index)">×</text>
        </view>
      </view>
      <view v-else class="empty">还没有房间，请在下方添加</view>

      <view class="add-row">
        <input
          v-model="newRoom"
          class="add-row__input add-row__input--room"
          type="number"
          placeholder="房间号，如 701"
        />
        <input
          v-model="newPrice"
          class="add-row__input add-row__input--price"
          type="digit"
          placeholder="单价"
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

const statusBarHeight = getStatusBarHeight()
const items = ref<MeterTemplateItem[]>([])
const newRoom = ref('')
const newPrice = ref('')
let loaded = false

onShow(async () => {
  if (loaded) return
  loaded = true
  items.value = await getMeterTemplate()
})

const goBack = () => {
  uni.navigateBack()
}

const parsePrice = (raw: string) => {
  const value = Number(String(raw ?? '').trim())
  return Number.isFinite(value) && value > 0 ? value : 0
}

const onPriceInput = (index: number, event: any) => {
  const raw = String(event?.detail?.value ?? '')
  if (!items.value[index]) return
  items.value[index].price = parsePrice(raw)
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
  const rawPrice = String(newPrice.value || '').trim()
  if (rawPrice && !Number.isFinite(Number(rawPrice))) {
    uni.showToast({ title: '单价格式不正确', icon: 'none' })
    return
  }
  items.value.push({ room, price: parsePrice(rawPrice) })
  newRoom.value = ''
  newPrice.value = ''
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
  color: $text-muted;
}

.card {
  background: $color-surface;
  border-radius: 20rpx;
  padding: 8rpx 24rpx 24rpx;
  box-shadow: $card-shadow;
}

.room-list {
  padding-bottom: 8rpx;
}

.room-row {
  display: flex;
  align-items: center;
  padding: 22rpx 0;
  border-bottom: 1rpx solid $color-border;

  &--head {
    padding: 18rpx 0;
    font-size: 22rpx;
    color: $text-muted;
    border-bottom: 1rpx solid $color-border;
  }

  &__col-index {
    width: 56rpx;
    flex-shrink: 0;
  }

  &__col-name {
    flex: 1;
    min-width: 0;
  }

  &__col-price {
    width: 200rpx;
    flex-shrink: 0;
  }

  &__col-del {
    width: 56rpx;
    flex-shrink: 0;
  }

  &__index {
    font-size: 22rpx;
    color: $text-weak;
  }

  &__name {
    font-size: 28rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__price-input {
    width: 100%;
    height: 60rpx;
    padding: 0 14rpx;
    background: $color-surface-soft;
    border-radius: 10rpx;
    font-size: 26rpx;
    color: $text-title;
    text-align: right;
    box-sizing: border-box;
  }

  &__del {
    width: 56rpx;
    height: 56rpx;
    line-height: 52rpx;
    text-align: center;
    font-size: 36rpx;
    color: $text-weak;
    background: $color-surface-soft;
    border-radius: 50%;
  }
}

.empty {
  padding: 48rpx 0;
  text-align: center;
  font-size: 24rpx;
  color: $text-weak;
}

.add-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 24rpx;

  &__input {
    flex: 1;
    height: 72rpx;
    padding: 0 20rpx;
    background: $color-surface-soft;
    border-radius: 12rpx;
    font-size: 28rpx;
    color: $text-title;
    box-sizing: border-box;
  }

  &__btn {
    height: 72rpx;
    line-height: 72rpx;
    padding: 0 36rpx;
    background: $theme-soft;
    color: $theme-color;
    font-size: 26rpx;
    font-weight: 500;
    border-radius: 12rpx;
  }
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
  border-radius: 44rpx;
  box-shadow: 0 8rpx 20rpx rgba(var(--theme-color-rgb), 0.28);
}
</style>
