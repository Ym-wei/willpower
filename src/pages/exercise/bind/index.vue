<template>
  <view class="wrapper" :style="[themeVarsRef]">
    <common-nav-bar title="动作配图" />

    <view class="bar">
      <text class="bar__stat">已配 {{ boundCount }} / {{ total }}</text>
      <view class="bar__acts">
        <text class="bar__btn" @click="onPull">{{ pulling ? '拉取中…' : '拉取' }}</text>
        <text class="bar__btn" @click="onPush">{{ pushing ? '备份中…' : '备份' }}</text>
      </view>
    </view>

    <view class="body">
      <scroll-view class="rail" scroll-y :show-scrollbar="false">
        <view
          v-for="part in parts"
          :key="part.key"
          class="rail__item"
          :class="{ 'rail__item--on': part.key === curPart.key }"
          @click="switchPart(part)"
        >
          <text class="rail__label">{{ part.label }}</text>
          <text class="rail__sub">{{ boundOfPart(part) }}/{{ part.items.length }}</text>
        </view>
      </scroll-view>

      <scroll-view class="list" scroll-y :show-scrollbar="false">
        <view v-for="item in curPart.items" :key="item.key" class="row" @click="openSheet(item)">
          <view class="row__thumb">
            <image v-if="rowSrc(item)" class="row__img" :src="rowSrc(item)" mode="aspectFit" lazy-load />
            <text v-else class="row__empty">无图</text>
          </view>
          <view class="row__info">
            <text class="row__name">{{ item.name }}</text>
            <text class="row__sub">
              {{ item.equip ? `${item.equip} · ` : '' }}{{ bindings[item.key] ? '已配图' : '点击选择动图' }}
            </text>
          </view>
        </view>
        <view class="list__pad" />
      </scroll-view>
    </view>

    <view v-if="sheet" class="sheet">
      <view class="sheet__mask" @click="sheet = null" />
      <view class="sheet__panel">
        <view class="sheet__head">
          <text class="sheet__title">{{ sheet.name }}</text>
          <text class="sheet__close" @click="sheet = null">关闭</text>
        </view>
        <scroll-view class="sheet__grid" scroll-y :show-scrollbar="false">
          <view
            v-for="cand in sheet.cands"
            :key="cand"
            class="cand"
            :class="{ 'cand--on': bindings[sheet.key] === cand }"
            @click="pick(cand)"
          >
            <image class="cand__img" :src="fileSrc(cand)" mode="aspectFit" lazy-load />
          </view>
        </scroll-view>
        <view class="sheet__foot">
          <text class="sheet__foot-btn" @click="pick('')">不配图</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { themeVarsRef } from '@/shared'
import { EXERCISE_CATALOG, type CatalogItem, type CatalogPart } from '@/shared/constant/exerciseCatalog'
import { assetSrc, prefetchAssets, scanCachedAssets } from '@/shared/utils/xunjiAsset'
import { countBound, getMap, pullMap, pushMap, setBinding } from '@/shared/utils/fitMap'

const parts = EXERCISE_CATALOG
const curPart = ref<CatalogPart>(parts[0])
/** 缓存扫描完成后自增，触发图片地址重算 */
const tick = ref(0)
/** key -> 动图文件名的响应式副本 */
const bindings = ref<Record<string, string>>({ ...getMap() })
const sheet = ref<CatalogItem | null>(null)
const pulling = ref(false)
const pushing = ref(false)

const total = computed(() => parts.reduce((sum, part) => sum + part.items.length, 0))
const boundCount = computed(() => Object.keys(bindings.value).length)

const boundOfPart = (part: CatalogPart) => part.items.filter((item) => bindings.value[item.key]).length

const fileSrc = (file: string) => {
  void tick.value
  return assetSrc(file)
}

/** 行缩略图：未配图返回空串，界面显示占位 */
const rowSrc = (item: CatalogItem) => (bindings.value[item.key] ? fileSrc(bindings.value[item.key]) : '')

const switchPart = (part: CatalogPart) => {
  curPart.value = part
}

const openSheet = (item: CatalogItem) => {
  sheet.value = item
}

const pick = (asset: string) => {
  const current = sheet.value
  if (!current) return
  bindings.value = { ...setBinding(current.key, asset) }
  sheet.value = null
  uni.showToast({ title: asset ? '已保存' : '已清空', icon: 'none' })
}

const refresh = () => {
  bindings.value = { ...getMap() }
}

const onPull = async () => {
  if (pulling.value) return
  pulling.value = true
  try {
    const map = await pullMap()
    bindings.value = { ...map }
    uni.showToast({ title: `已拉取 ${Object.keys(map).length} 条`, icon: 'none' })
  } catch {
    uni.showToast({ title: '拉取失败，请检查仓库绑定', icon: 'none' })
  } finally {
    pulling.value = false
  }
}

const onPush = async () => {
  if (pushing.value) return
  pushing.value = true
  try {
    await pushMap()
    uni.showToast({ title: `已备份 ${countBound()} 条`, icon: 'none' })
  } catch {
    uni.showToast({ title: '备份失败，请检查仓库绑定', icon: 'none' })
  } finally {
    pushing.value = false
  }
}

onShow(async () => {
  refresh()
  await scanCachedAssets()
  tick.value++
  prefetchAssets(Object.values(bindings.value), 4)
})
</script>

<style lang="scss" scoped>
.wrapper {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: $color-bg;
  box-sizing: border-box;
}

.bar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12rpx 24rpx 16rpx;

  &__stat {
    font-size: 24rpx;
    color: $text-muted;
  }

  &__acts {
    display: flex;
    gap: 16rpx;
  }

  &__btn {
    padding: 8rpx 24rpx;
    border-radius: 999rpx;
    background: $color-surface;
    border: 1rpx solid $color-border;
    font-size: 24rpx;
    color: $text-secondary;
  }
}

.body {
  flex: 1;
  min-height: 0;
  display: flex;
}

.rail {
  width: 150rpx;
  height: 100%;
  flex-shrink: 0;
  background: $color-surface-soft;
  border-right: 1rpx solid $color-border;

  &__item {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 96rpx;

    &--on {
      background: $color-bg;
    }

    &--on::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 6rpx;
      height: 40rpx;
      border-radius: 0 6rpx 6rpx 0;
      background: $theme-color;
    }
  }

  &__label {
    font-size: 24rpx;
    color: $text-secondary;
  }

  &__item--on &__label {
    font-weight: 600;
    color: $theme-color;
  }

  &__sub {
    margin-top: 4rpx;
    font-size: 19rpx;
    color: $text-weak;
  }
}

.list {
  flex: 1;
  height: 100%;
  min-width: 0;
  padding: 0 16rpx;

  &__pad {
    height: 40rpx;
  }
}

.row {
  display: flex;
  align-items: center;
  padding: 12rpx;
  margin-top: 12rpx;
  border-radius: $smallRadius;
  background: $color-surface;

  &:active {
    opacity: 0.85;
  }

  &__thumb {
    width: 116rpx;
    height: 116rpx;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 12rpx;
    background: #ffffff;
    overflow: hidden;
  }

  &__img {
    width: 108rpx;
    height: 108rpx;
  }

  &__empty {
    font-size: 22rpx;
    color: $text-weak;
  }

  &__info {
    flex: 1;
    min-width: 0;
    margin-left: 18rpx;
  }

  &__name {
    display: block;
    font-size: 27rpx;
    font-weight: 500;
    color: $text-title;
  }

  &__sub {
    display: block;
    margin-top: 6rpx;
    font-size: 22rpx;
    color: $text-muted;
  }
}

.sheet {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 20;

  &__mask {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.45);
  }

  &__panel {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    max-height: 72vh;
    display: flex;
    flex-direction: column;
    border-radius: 24rpx 24rpx 0 0;
    background: $color-bg;
  }

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 24rpx 28rpx 12rpx;
  }

  &__title {
    font-size: 30rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__close {
    font-size: 25rpx;
    color: $text-muted;
  }

  &__grid {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-wrap: wrap;
    padding: 8rpx 18rpx 0;
  }

  &__foot {
    flex-shrink: 0;
    padding: 16rpx 28rpx 40rpx;
  }

  &__foot-btn {
    display: block;
    text-align: center;
    padding: 20rpx 0;
    border-radius: 999rpx;
    background: $color-surface;
    border: 1rpx solid $color-border;
    font-size: 26rpx;
    color: $text-secondary;
  }
}

.cand {
  width: 33.33%;
  padding: 8rpx;

  &__img {
    width: 100%;
    height: 180rpx;
    border-radius: 12rpx;
    background: #ffffff;
    border: 3rpx solid transparent;
    box-sizing: border-box;
  }

  &--on &__img {
    border-color: $theme-color;
  }
}
</style>
