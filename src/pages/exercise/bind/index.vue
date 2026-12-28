<template>
  <view class="wrapper" :style="[themeVarsRef]">
    <common-nav-bar title="动作配图" />

    <view class="bar">
      <text class="bar__stat">官方 {{ mediaCount }}/{{ total }} · 人工 {{ boundCount }}</text>
      <view class="bar__acts">
        <text class="bar__btn" @click="onPull">{{ pulling ? '拉取中…' : '拉取' }}</text>
        <text class="bar__btn" @click="onPush">{{ pushing ? '备份中…' : '备份' }}</text>
      </view>
    </view>

    <scroll-view class="chips" scroll-x :show-scrollbar="false">
      <view class="chip" :class="{ 'chip--on': !equipKey }" @click="equipKey = ''">全部</view>
      <view
        v-for="chip in equipChips"
        :key="chip.key"
        class="chip"
        :class="{ 'chip--on': equipKey === chip.key }"
        @click="switchEquip(chip.key)"
      >
        {{ chip.label }}
      </view>
    </scroll-view>

    <view class="body">
      <scroll-view class="rail" scroll-y :show-scrollbar="false">
        <template v-for="part in parts" :key="part.key">
          <view
            class="rail__item"
            :class="{ 'rail__item--on': part.key === curPart.key && !subKey }"
            @click="switchPart(part)"
          >
            <text class="rail__label">{{ part.label }}</text>
            <text class="rail__count">{{ mediaCountOfPart(part) }}/{{ part.items.length }}</text>
          </view>
          <view v-if="part.key === curPart.key && part.subs.length" class="rail__subs">
            <view
              v-for="sub in part.subs"
              :key="sub.key"
              class="rail__sub-item"
              :class="{ 'rail__sub-item--on': subKey === sub.key }"
              @click.stop="switchSub(sub.key)"
            >
              <text class="rail__sub-label">{{ sub.label }}</text>
            </view>
          </view>
        </template>
      </scroll-view>

      <scroll-view class="main" scroll-y :show-scrollbar="false">
        <view v-if="subLabel" class="sub-header">
          <text class="sub-header__text">{{ curPart.label }} / {{ subLabel }}</text>
          <text class="sub-header__reset" @click="subKey = ''">全部肌群</text>
        </view>
        <template v-for="group in groups" :key="group.equipKey">
          <view class="group__title">{{ group.equip }}</view>
          <view class="grid">
            <view v-for="item in group.items" :key="item.key" class="card" @click="openSheet(item)">
              <view class="card__thumb">
                <image v-if="rowSrc(item)" class="card__img" :src="rowSrc(item)" mode="aspectFit" lazy-load />
                <text v-else class="card__ph">{{ rowVideo(item) ? '视频' : '无图' }}</text>
                <text v-if="!rowSrc(item) && rowVideo(item)" class="card__badge">视频</text>
              </view>
              <text class="card__name">{{ item.name }}</text>
            </view>
          </view>
        </template>
        <common-empty v-if="!groups.length" title="没有匹配的动作" />
        <view class="tail" />
      </scroll-view>
    </view>

    <view v-if="sheet" class="sheet">
      <view class="sheet__mask" @click="sheet = null" />
      <view class="sheet__panel">
        <view class="sheet__head">
          <view class="sheet__title-wrap">
            <text class="sheet__title">{{ sheet.name }}</text>
            <text class="sheet__sub">{{ curPart.label }} · {{ sheet.equip || '其他' }}</text>
          </view>
          <text class="sheet__close" @click="sheet = null">关闭</text>
        </view>
        <view class="sheet__preview">
          <video
            v-if="sheetVideo"
            class="sheet__preview-media"
            :src="sheetVideo"
            autoplay
            muted
            loop
            controls
            object-fit="contain"
          />
          <image v-else-if="sheetImage" class="sheet__preview-media" :src="sheetImage" mode="aspectFit" />
          <text v-else class="sheet__preview-empty">暂无官方素材，可从下方候选选择</text>
          <text class="sheet__preview-tag">{{ sheetVideo ? '官方视频' : sheetImage ? '官方素材' : '待确认' }}</text>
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
import { computed, ref, watch } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { themeVarsRef } from '@/shared'
import { EXERCISE_CATALOG, type CatalogItem, type CatalogPart } from '@/shared/constant/exerciseCatalog'
import { filterCatalogItems, getEquipmentChips, groupCatalogByEquipment } from '@/shared/utils/catalogView'
import { assetSrc, prefetchAssets, scanCachedAssets } from '@/shared/utils/xunjiAsset'
import { getExerciseMedia } from '@/shared/utils/exerciseMedia'
import { countBound, getMap, pullMap, pushMap, setBinding } from '@/shared/utils/fitMap'

const parts = EXERCISE_CATALOG
const curPart = ref<CatalogPart>(parts[0])
const subKey = ref('')
const equipKey = ref('')
const tick = ref(0)
const bindings = ref<Record<string, string>>({ ...getMap() })
const sheet = ref<CatalogItem | null>(null)
const pulling = ref(false)
const pushing = ref(false)

const total = computed(() => parts.reduce((sum, part) => sum + part.items.length, 0))
const boundCount = computed(() => Object.keys(bindings.value).length)
const mediaCount = computed(() =>
  parts.reduce((sum, part) => sum + part.items.filter((item) => getExerciseMedia(item.key).hasVisual).length, 0)
)
const mediaCountOfPart = (part: CatalogPart) => part.items.filter((item) => getExerciseMedia(item.key).hasVisual).length
const subLabel = computed(() => curPart.value.subs.find((sub) => sub.key === subKey.value)?.label || '')
const equipChips = computed(() => getEquipmentChips(curPart.value))

/** 二级分类与器械过滤后，按官方器械顺序稳定分组 */
const groups = computed(() => {
  const list = filterCatalogItems(curPart.value, {
    subKey: subKey.value,
    equipKey: equipKey.value,
  })
  return groupCatalogByEquipment(list)
})

const fileSrc = (file: string) => {
  void tick.value
  return assetSrc(file)
}

const rowVideo = (item: CatalogItem) => getExerciseMedia(item.key).video

const rowSrc = (item: CatalogItem) => {
  void tick.value
  const media = getExerciseMedia(item.key)
  if (media.image) return media.image
  if (media.kind === 'none' && bindings.value[item.key]) return fileSrc(bindings.value[item.key])
  return ''
}

const sheetMedia = computed(() => (sheet.value ? getExerciseMedia(sheet.value.key) : null))
const sheetVideo = computed(() => sheetMedia.value?.video || '')
const sheetImage = computed(() => {
  if (!sheet.value) return ''
  if (sheetMedia.value?.image) return sheetMedia.value.image
  const userAsset = bindings.value[sheet.value.key]
  return sheetMedia.value?.kind === 'none' && userAsset ? fileSrc(userAsset) : ''
})

const switchPart = (part: CatalogPart) => {
  if (curPart.value.key === part.key) {
    subKey.value = ''
    return
  }
  curPart.value = part
  subKey.value = ''
  equipKey.value = ''
}

const switchSub = (key: string) => {
  subKey.value = subKey.value === key ? '' : key
}

const switchEquip = (value: string) => {
  equipKey.value = equipKey.value === value ? '' : value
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

const cachedFiles = (list: CatalogItem[]) =>
  list.flatMap((item) => {
    const media = getExerciseMedia(item.key)
    if (media.asset) return [media.asset]
    if (media.kind === 'none' && bindings.value[item.key]) return [bindings.value[item.key]]
    return []
  })

watch(groups, () => {
  prefetchAssets(
    groups.value.flatMap((group) => cachedFiles(group.items)),
    4
  )
})

onShow(async () => {
  bindings.value = { ...getMap() }
  await scanCachedAssets()
  tick.value++
  prefetchAssets(
    groups.value.flatMap((group) => cachedFiles(group.items)),
    4
  )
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
  padding: 12rpx 24rpx 8rpx;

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

.chips {
  flex-shrink: 0;
  white-space: nowrap;
  padding: 4rpx 16rpx 10rpx;
}

.chip {
  display: inline-block;
  margin: 0 8rpx;
  padding: 8rpx 24rpx;
  border-radius: 999rpx;
  background: $color-surface;
  border: 1rpx solid $color-border;
  font-size: 23rpx;
  color: $text-secondary;

  &--on {
    background: $theme-color;
    border-color: $theme-color;
    color: #ffffff;
  }
}

.body {
  flex: 1;
  min-height: 0;
  display: flex;
}

.rail {
  width: 156rpx;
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
    height: 88rpx;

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

  &__count {
    margin-top: 4rpx;
    font-size: 18rpx;
    color: $text-weak;
  }

  &__item--on &__label {
    font-weight: 600;
    color: $theme-color;
  }

  &__subs {
    padding: 4rpx 0 8rpx;
    background: rgba(0, 0, 0, 0.025);
  }

  &__sub-item {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 62rpx;
    padding: 6rpx 10rpx;
    box-sizing: border-box;

    &--on {
      background: $color-bg;
    }
  }

  &__sub-label {
    font-size: 21rpx;
    line-height: 1.25;
    color: $text-muted;
    text-align: center;
  }

  &__sub-item--on &__sub-label {
    font-weight: 600;
    color: $theme-color;
  }
}

.sub-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 12rpx 20rpx 0;
  padding: 12rpx 18rpx;
  border-radius: 12rpx;
  background: rgba(0, 0, 0, 0.04);

  &__text {
    font-size: 24rpx;
    color: $text-title;
    font-weight: 600;
  }

  &__reset {
    font-size: 22rpx;
    color: $theme-color;
  }
}

.main {
  flex: 1;
  height: 100%;
  min-width: 0;
}

.group__title {
  padding: 16rpx 20rpx 8rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: $text-title;
}

.grid {
  display: flex;
  flex-wrap: wrap;
  padding: 0 16rpx;
}

.card {
  width: calc(50% - 8rpx);
  margin-bottom: 16rpx;
  padding: 10rpx 10rpx 14rpx;
  border-radius: $smallRadius;
  background: $color-surface;
  box-sizing: border-box;

  &:nth-child(odd) {
    margin-right: 16rpx;
  }

  &:active {
    opacity: 0.9;
  }

  &__thumb {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 190rpx;
    border-radius: 10rpx;
    background: #ffffff;
    overflow: hidden;
  }

  &__img {
    width: 100%;
    height: 100%;
  }

  &__badge {
    position: absolute;
    right: 8rpx;
    bottom: 6rpx;
    padding: 2rpx 10rpx;
    border-radius: 999rpx;
    background: rgba(0, 0, 0, 0.58);
    color: #ffffff;
    font-size: 17rpx;
    line-height: 1.5;
  }

  &__ph {
    font-size: 22rpx;
    color: $text-weak;
  }

  &__name {
    display: block;
    margin-top: 8rpx;
    font-size: 24rpx;
    line-height: 1.35;
    color: $text-title;
    text-align: center;
  }
}

.tail {
  height: 40rpx;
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
    max-height: 84vh;
    display: flex;
    flex-direction: column;
    border-radius: 24rpx 24rpx 0 0;
    background: $color-bg;
  }

  &__preview {
    position: relative;
    flex-shrink: 0;
    height: 320rpx;
    margin: 4rpx 28rpx 12rpx;
    border-radius: 16rpx;
    background: #ffffff;
    overflow: hidden;
  }

  &__preview-media {
    width: 100%;
    height: 100%;
  }

  &__preview-empty {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    font-size: 24rpx;
    color: $text-weak;
  }

  &__preview-tag {
    position: absolute;
    left: 12rpx;
    top: 12rpx;
    padding: 4rpx 16rpx;
    border-radius: 999rpx;
    background: rgba(0, 0, 0, 0.58);
    color: #ffffff;
    font-size: 20rpx;
  }

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 22rpx 28rpx 10rpx;
  }

  &__title-wrap {
    display: flex;
    flex-direction: column;
  }

  &__title {
    font-size: 30rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__sub {
    margin-top: 4rpx;
    font-size: 22rpx;
    color: $text-muted;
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
