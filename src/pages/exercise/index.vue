<template>
  <view class="wrapper" :style="[themeVarsRef]">
    <common-nav-bar :title="pickMode ? '选择动作' : '动作库'" />

    <view class="toolbar">
      <view class="search">
        <text class="iconfont icon-sousuo search__icon" />
        <input
          v-model="keyword"
          class="search__input"
          placeholder="输入动作名字搜索"
          placeholder-class="search__ph"
          confirm-type="search"
        />
        <view v-if="keyword" class="search__clear" @click="keyword = ''">
          <text class="iconfont icon-guanbi" />
        </view>
      </view>
      </view>

    <view v-if="!hasAccess" class="notice">
      <text class="notice__text">绑定 Gitee 仓库后，动作动图会自动下载并缓存到本机，之后离线也能看</text>
      <text class="notice__btn" @click="goBackup">去绑定</text>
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
            :class="{ 'rail__item--on': part.key === partKey && !subKey }"
            @click="switchPart(part.key)"
          >
            <text class="rail__label">{{ part.label }}</text>
          </view>
          <view v-if="part.key === partKey && part.subs.length" class="rail__subs">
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
          <text class="sub-header__text">{{ partLabel }} / {{ subLabel }}</text>
          <text class="sub-header__reset" @click="subKey = ''">全部肌群</text>
        </view>
        <template v-for="group in groups" :key="group.equipKey">
          <view class="group__title">{{ group.equip }}</view>
          <view class="grid">
            <view
              v-for="item in group.items"
              :key="item.key"
              class="card"
              :class="{ 'card--picked': isPicked(item) }"
              @click="onCardClick(item)"
            >
              <view class="card__thumb" :id="'asset-' + item.key" :data-asset="mediaOf(item)?.asset || ''">
                <image v-if="srcOf(item)" class="card__img" :src="srcOf(item)" mode="aspectFit" lazy-load />
                <text v-else class="card__ph">{{ item.name.slice(0, 1) }}</text>
                <text v-if="!srcOf(item) && videoOf(item)" class="card__badge">视频</text>
                <view v-if="pickMode && isPicked(item)" class="card__picked">
                  {{ multi ? pickIndex(item) : '✓' }}
                </view>
              </view>
              <text class="card__name">{{ item.name }}</text>
            </view>
          </view>
        </template>
        <common-empty v-if="!groups.length" title="没有匹配的动作" />
        <view class="tail" />
      </scroll-view>
    </view>

    <view v-if="pickMode" class="pickbar">
      <text class="pickbar__count">{{ multi ? `已选 ${picked.length} 个` : '点动作直接选中' }}</text>
      <view class="pickbar__btn" :class="{ 'pickbar__btn--off': multi && !picked.length }" @click="confirmPick">
        {{ multi ? '完成' : '取消' }}
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, ref, watch } from 'vue'
import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import { themeVarsRef } from '@/shared'
import { EXERCISE_CATALOG, type CatalogItem, type CatalogPart } from '@/shared/constant/exerciseCatalog'
import { filterCatalogItems, getEquipmentChips, groupCatalogByEquipment } from '@/shared/utils/catalogView'
import { getExerciseMedia } from '@/shared/utils/exerciseMedia'
import { setPickerResult } from '@/shared/utils/exercisePicker'
import { canCacheAsset, hasAssetAccess, isAssetReady, assetSrc, ensureAsset, scanCachedAssets } from '@/shared/utils/xunjiAsset'

const parts: CatalogPart[] = EXERCISE_CATALOG
const partKey = ref(parts[0].key)
const subKey = ref('')
const equipKey = ref('')
const keyword = ref('')
const tick = ref(0)
const hasAccess = ref(hasAssetAccess())

/** 从训练/模板编辑页进入的选择模式：点卡片勾选，完成回传 */
const pickMode = ref(false)
const multi = ref(true)
const picked = ref<CatalogItem[]>([])

const currentPart = computed(() => parts.find((part) => part.key === partKey.value) || parts[0])
const partLabel = computed(() => currentPart.value.label)
const subLabel = computed(() => currentPart.value.subs.find((sub) => sub.key === subKey.value)?.label || '')
const equipChips = computed(() => getEquipmentChips(currentPart.value))

/** 二级分类、器械和搜索共同过滤；分组顺序由官方器械 order 决定 */
const groups = computed(() => {
  const list = filterCatalogItems(currentPart.value, {
    subKey: subKey.value,
    equipKey: equipKey.value,
    keyword: keyword.value,
  })
  return groupCatalogByEquipment(list)
})

/** 动作素材按 key 缓存，避免模板里每张卡重复解析（srcOf 每卡会调用 3 次） */
const mediaCache = new Map<string, { image: string; video: string; asset: string }>()
const mediaOf = (item: CatalogItem | null) => {
  if (!item) return null
  let media = mediaCache.get(item.key)
  if (!media) {
    media = getExerciseMedia(item.key)
    mediaCache.set(item.key, media)
  }
  return media
}

const videoOf = (item: CatalogItem | null) => mediaOf(item)?.video || ''

const srcOf = (item: CatalogItem | null) => {
  void tick.value
  if (!item) return ''
  const media = mediaOf(item)
  if (!media) return ''
  // 无云端 asset 时（官方 gif 兜底）直接展示
  if (!media.asset) return media.image || ''
  // 未缓存到本地时先占位，避免 <image> 主动发起大量远端请求把页面拖死；
  // 卡片进入视口后由懒加载下载到本机，完成后触发 tick 刷新，届时显示本地文件
  if (!isAssetReady(media.asset)) return ''
  return assetSrc(media.asset)
}

const switchPart = (key: string) => {
  if (partKey.value === key) {
    subKey.value = ''
    return
  }
  partKey.value = key
  subKey.value = ''
  equipKey.value = ''
}

const switchSub = (key: string) => {
  subKey.value = subKey.value === key ? '' : key
}

const switchEquip = (value: string) => {
  equipKey.value = equipKey.value === value ? '' : value
}

const openItem = (item: CatalogItem) => {
  uni.navigateTo({ url: `/pages/exercise/detail/index?key=${encodeURIComponent(item.key)}` })
}

const isPicked = (item: CatalogItem) => pickMode.value && picked.value.some((pickedItem) => pickedItem.key === item.key)
const pickIndex = (item: CatalogItem) => picked.value.findIndex((pickedItem) => pickedItem.key === item.key) + 1

const onCardClick = (item: CatalogItem) => {
  if (!pickMode.value) {
    openItem(item)
    return
  }
  if (!multi.value) {
    setPickerResult([item])
    uni.navigateBack()
    return
  }
  const index = picked.value.findIndex((pickedItem) => pickedItem.key === item.key)
  if (index >= 0) picked.value.splice(index, 1)
  else picked.value.push(item)
}

const confirmPick = () => {
  if (!multi.value) {
    uni.navigateBack()
    return
  }
  if (!picked.value.length) {
    uni.showToast({ title: '先选一个动作', icon: 'none' })
    return
  }
  setPickerResult(picked.value.slice())
  uni.navigateBack()
}

onLoad((options) => {
  pickMode.value = String(options?.pick || '') === '1'
  multi.value = String(options?.multi ?? '1') !== '0'
})

const instance = getCurrentInstance()
let observer: any = null
const loadingAssets = new Set<string>()

/** 懒加载：卡片进入视口才下载，下载成功后持久化到本机（_doc/xunji），之后无需重新拉取 */
const lazyLoadAsset = (rel: string) => {
  if (!rel || isAssetReady(rel)) return
  if (loadingAssets.has(rel)) return
  loadingAssets.add(rel)
  ensureAsset(rel)
    .then(() => {
      tick.value++
    })
    .catch(() => {
      // 单个失败等下次进入视口再重试
    })
    .finally(() => {
      loadingAssets.delete(rel)
    })
}

/** 监听卡片可见性，滚到哪张下载哪张；H5 端无本地缓存能力，交给 <image lazy-load> 兜底 */
const observeCards = () => {
  if (observer) {
    observer.disconnect()
    observer = null
  }
  if (!canCacheAsset()) return
  // uni-app 的 observe 对 class 多节点只会回调第一个，必须用唯一 id 逐个 observe
  observer = uni.createIntersectionObserver(instance?.proxy as any, { thresholds: [0] })
  observer.relativeTo('.main')
  for (const group of groups.value) {
    for (const item of group.items) {
      const media = mediaOf(item)
      if (!media?.asset) continue
      const rel = media.asset
      observer.observe(`#asset-${item.key}`, (res: any) => {
        if (res.intersectionRatio <= 0) return
        lazyLoadAsset(rel)
      })
    }
  }
}

watch(groups, async () => {
  await nextTick()
  observeCards()
})

onShow(async () => {
  hasAccess.value = hasAssetAccess()
  mediaCache.clear()
  await scanCachedAssets()
  tick.value++
  await nextTick()
  observeCards()
})

onUnload(() => {
  observer?.disconnect()
  observer = null
})

const goBackup = () => {
  uni.navigateTo({ url: '/pages/backup/index' })
}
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

.toolbar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding: $smallPadding $commonPadding;
}

.search {
  flex: 1;
  display: flex;
  align-items: center;
  height: 76rpx;
  padding: 0 $commonPadding;
  border-radius: 999rpx;
  background: $color-surface;
  border: 1rpx solid $color-border;
  min-width: 0;

  &__icon {
    margin-right: 12rpx;
    font-size: 30rpx;
    color: $text-muted;
  }

  &__input {
    flex: 1;
    height: 100%;
    font-size: 26rpx;
    color: $text-title;
  }

  &__ph {
    color: $text-weak;
  }

  &__clear {
    width: 40rpx;
    height: 40rpx;
    line-height: 40rpx;
    text-align: center;
    border-radius: 50%;
    background: $color-border;

    .iconfont {
      font-size: 22rpx;
      color: $text-muted;
    }
  }
}

.notice {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 4rpx 24rpx 8rpx;
  padding: $smallPadding $commonPadding;
  border-radius: $smallRadius;
  background: rgba(255, 159, 67, 0.12);
  border: 1rpx solid rgba(255, 159, 67, 0.3);

  &__text {
    flex: 1;
    font-size: 24rpx;
    color: $text-secondary;
  }

  &__btn {
    flex-shrink: 0;
    margin-left: 16rpx;
    padding: $smallPadding;
    border-radius: 999rpx;
    background: $color-accent;
    font-size: 22rpx;
    color: #ffffff;
  }
}

.chips {
  flex-shrink: 0;
  white-space: nowrap;
  padding: $smallPadding;
}

.chip {
  display: inline-block;
  margin: 0 8rpx;
  padding: $smallPadding $commonPadding;
  border-radius: 999rpx;
  background: $color-surface;
  border: 1rpx solid $color-border;
  font-size: 24rpx;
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

  &__item--on &__label {
    font-weight: 600;
    color: $theme-color;
  }

  &__subs {
    padding: $smallPadding 0;
    background: rgba(0, 0, 0, 0.025);
  }

  &__sub-item {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 62rpx;
    padding: $smallPadding;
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
  padding: $smallPadding;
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
  padding: $smallPadding;
  font-size: 30rpx;
  font-weight: 600;
  color: $text-title;
}

.grid {
  display: flex;
  flex-wrap: wrap;
  padding: 0 $smallPadding;
}

.card {
  width: calc(50% - 8rpx);
  margin-bottom: 16rpx;
  padding: $smallPadding;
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
    height: 200rpx;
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
    right: 10rpx;
    bottom: 8rpx;
    padding: $smallPadding;
    border-radius: 999rpx;
    background: rgba(0, 0, 0, 0.58);
    color: #ffffff;
    font-size: 18rpx;
    line-height: 1.5;
  }

  &__ph {
    font-size: 44rpx;
    color: $text-weak;
  }

  &__name {
    display: block;
    margin-top: 10rpx;
    font-size: 25rpx;
    line-height: 1.35;
    color: $text-title;
    text-align: center;
  }
}

.tail {
  height: 40rpx;
}

/* ===== 动作选择模式 ===== */
.card--picked {
  box-shadow: 0 0 0 4rpx $theme-color inset;
}

.card__picked {
  position: absolute;
  right: 10rpx;
  top: 10rpx;
  min-width: 44rpx;
  height: 44rpx;
  padding: 0 $smallPadding;
  box-sizing: border-box;
  border-radius: 22rpx;
  background: $theme-color;
  color: #ffffff;
  font-size: 24rpx;
  line-height: 44rpx;
  text-align: center;
}

.pickbar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $smallPadding $commonPadding calc($smallPadding + env(safe-area-inset-bottom));
  background: $color-surface;
  border-top: 1rpx solid $color-border;

  &__count {
    font-size: 26rpx;
    color: $text-secondary;
  }

  &__btn {
    min-width: 180rpx;
    height: 76rpx;
    line-height: 76rpx;
    text-align: center;
    border-radius: 999rpx;
    background: $theme-color;
    color: #ffffff;
    font-size: 28rpx;
    font-weight: 600;

    &--off {
      opacity: 0.45;
    }
  }
}
</style>
