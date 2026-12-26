<template>
  <view class="wrapper" :style="[themeVarsRef]">
    <common-nav-bar title="动作库" />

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
      <view class="bind" @click="goBind">
        <text class="bind__text">配图</text>
      </view>
    </view>

    <view v-if="!hasAccess" class="notice">
      <text class="notice__text">未绑定 Gitee，精确 webp 缓存不可用；官方视频和在线动图仍可加载</text>
      <text class="notice__btn" @click="goBackup">去绑定</text>
    </view>

    <scroll-view class="chips" scroll-x :show-scrollbar="false">
      <view
        v-for="chip in EQUIP_CHIPS"
        :key="chip"
        class="chip"
        :class="{ 'chip--on': equip === chip }"
        @click="switchEquip(chip)"
      >
        {{ chip || '全部' }}
      </view>
    </scroll-view>

    <view class="body">
      <scroll-view class="rail" scroll-y :show-scrollbar="false">
        <view
          v-for="part in parts"
          :key="part.key"
          class="rail__item"
          :class="{ 'rail__item--on': part.key === partKey }"
          @click="switchPart(part.key)"
        >
          <text class="rail__label">{{ part.label }}</text>
        </view>
      </scroll-view>

      <scroll-view class="main" scroll-y :show-scrollbar="false">
        <template v-for="group in groups" :key="group.equip">
          <view class="group__title">{{ group.equip }}</view>
          <view class="grid">
            <view v-for="item in group.items" :key="item.key" class="card" @click="openItem(item)">
              <view class="card__thumb">
                <image v-if="srcOf(item)" class="card__img" :src="srcOf(item)" mode="aspectFit" lazy-load />
                <text v-else class="card__ph">{{ item.name.slice(0, 1) }}</text>
                <text v-if="!srcOf(item) && videoOf(item)" class="card__badge">视频</text>
              </view>
              <text class="card__name">{{ item.name }}</text>
            </view>
          </view>
        </template>
        <common-empty v-if="!groups.length" title="没有匹配的动作" />
        <view class="tail" />
      </scroll-view>
    </view>

    <view v-if="active" class="modal">
      <view class="modal__mask" @click="active = null" />
      <view class="modal__panel">
        <view class="modal__thumb">
          <video
            v-if="videoOf(active)"
            class="modal__video"
            :src="videoOf(active)"
            autoplay
            muted
            loop
            controls
            object-fit="contain"
          />
          <image v-else-if="srcOf(active)" class="modal__img" :src="srcOf(active)" mode="aspectFit" />
          <text v-else class="card__ph">{{ active.name.slice(0, 1) }}</text>
        </view>
        <view class="modal__info">
          <text class="modal__name">{{ active.name }}</text>
          <text class="modal__sub">{{ partLabel }} · {{ active.equip || '其他' }}</text>
          <text v-if="active.equipments.length" class="modal__sub">{{ active.equipments.join(' / ') }}</text>
          <text class="modal__sub">{{
            videoOf(active) ? '官方演示视频' : srcOf(active) ? '官方精确动图' : '暂无官方素材'
          }}</text>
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
import { getMap } from '@/shared/utils/fitMap'
import { getExerciseMedia } from '@/shared/utils/exerciseMedia'
import { assetSrc, hasAssetAccess, prefetchAssets, scanCachedAssets } from '@/shared/utils/xunjiAsset'

/** 器械筛选，空串表示全部；顺序与训记一致 */
const EQUIP_CHIPS = ['', '杠铃', '哑铃', '壶铃', '绳索', '悍马', '史密斯', '器械', 'T杆', '自重', '其他']

const parts: CatalogPart[] = EXERCISE_CATALOG
const partKey = ref(parts[0].key)
const equip = ref('')
const keyword = ref('')
const tick = ref(0)
const bindings = ref<Record<string, string>>({ ...getMap() })
const active = ref<CatalogItem | null>(null)
const hasAccess = ref(hasAssetAccess())

const partLabel = computed(() => parts.find((part) => part.key === partKey.value)?.label || '')

/** 按器械分组，保持训记的原始顺序 */
const groups = computed(() => {
  const part = parts.find((item) => item.key === partKey.value)
  if (!part) return [] as Array<{ equip: string; items: CatalogItem[] }>
  let list = part.items
  if (equip.value) list = list.filter((item) => item.equip === equip.value)
  const kw = keyword.value.trim()
  if (kw) list = list.filter((item) => item.name.includes(kw))
  const out: Array<{ equip: string; items: CatalogItem[] }> = []
  list.forEach((item) => {
    const key = item.equip || '其他'
    const last = out[out.length - 1]
    if (last && last.equip === key) last.items.push(item)
    else out.push({ equip: key, items: [item] })
  })
  return out
})

const mediaOf = (item: CatalogItem | null) => (item ? getExerciseMedia(item.key) : null)

const videoOf = (item: CatalogItem | null) => mediaOf(item)?.video || ''

const srcOf = (item: CatalogItem | null) => {
  void tick.value
  if (!item) return ''
  const media = getExerciseMedia(item.key)
  if (media.image) return media.image
  // 旧映射只在官方完全没有素材时兜底，避免模糊匹配顶替官方精确素材
  if (media.kind === 'none' && bindings.value[item.key]) return assetSrc(bindings.value[item.key])
  return ''
}

const assetFilesOf = (items: CatalogItem[]) =>
  items.flatMap((item) => {
    const media = getExerciseMedia(item.key)
    if (media.asset) return [media.asset]
    if (media.kind === 'none' && bindings.value[item.key]) return [bindings.value[item.key]]
    return []
  })

const switchPart = (key: string) => {
  partKey.value = key
}

const switchEquip = (value: string) => {
  equip.value = equip.value === value ? '' : value
}

const openItem = (item: CatalogItem) => {
  active.value = item
}

watch(groups, () => {
  const files = groups.value.flatMap((group) => assetFilesOf(group.items))
  prefetchAssets(files, 4)
})

onShow(async () => {
  hasAccess.value = hasAssetAccess()
  bindings.value = { ...getMap() }
  await scanCachedAssets()
  tick.value++
  const files = groups.value.flatMap((group) => assetFilesOf(group.items))
  prefetchAssets(files, 4)
})

const goBind = () => {
  uni.navigateTo({ url: '/pages/exercise/bind/index' })
}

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
  padding: 16rpx 24rpx 8rpx;
}

.search {
  flex: 1;
  display: flex;
  align-items: center;
  height: 76rpx;
  padding: 0 24rpx;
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

.bind {
  flex-shrink: 0;
  height: 68rpx;
  padding: 0 22rpx;
  margin-left: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  background: $color-surface;
  border: 1rpx solid $color-border;

  &__text {
    font-size: 24rpx;
    color: $text-secondary;
  }
}

.notice {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 4rpx 24rpx 8rpx;
  padding: 18rpx 24rpx;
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
    padding: 8rpx 20rpx;
    border-radius: 999rpx;
    background: $color-accent;
    font-size: 22rpx;
    color: #ffffff;
  }
}

.chips {
  flex-shrink: 0;
  white-space: nowrap;
  padding: 4rpx 16rpx 12rpx;
}

.chip {
  display: inline-block;
  margin: 0 8rpx;
  padding: 10rpx 26rpx;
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
  width: 132rpx;
  height: 100%;
  flex-shrink: 0;
  background: $color-surface-soft;
  border-right: 1rpx solid $color-border;

  &__item {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 92rpx;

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
}

.main {
  flex: 1;
  height: 100%;
  min-width: 0;
}

.group__title {
  padding: 18rpx 20rpx 10rpx;
  font-size: 30rpx;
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
  padding: 12rpx 12rpx 16rpx;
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
    padding: 2rpx 12rpx;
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

.modal {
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
    left: 60rpx;
    right: 60rpx;
    top: 50%;
    transform: translateY(-50%);
    padding: 24rpx;
    border-radius: 24rpx;
    background: $color-surface;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  &__thumb {
    width: 100%;
    height: 420rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #ffffff;
    border-radius: 16rpx;
    overflow: hidden;
  }

  &__img {
    width: 100%;
    height: 100%;
  }

  &__video {
    width: 100%;
    height: 100%;
    background: #000000;
  }

  &__info {
    margin-top: 20rpx;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  &__name {
    font-size: 32rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__sub {
    margin-top: 8rpx;
    font-size: 23rpx;
    color: $text-muted;
  }
}
</style>
