<template>
  <view class="page" :style="[themeVarsRef]">
    <common-nav-bar title="动作详情" />

    <scroll-view v-if="item" class="body" scroll-y :show-scrollbar="false">
      <view class="stage">
        <video
          v-if="video"
          class="stage__video"
          :src="video"
          :poster="image"
          autoplay
          muted
          loop
          controls
          object-fit="contain"
        />
        <image v-else-if="image" class="stage__img" :src="image" mode="aspectFit" />
        <text v-else class="stage__ph">{{ item.name.slice(0, 1) }}</text>
      </view>

      <view class="head">
        <text class="head__name">{{ item.name }}</text>
        <view class="tags">
          <text class="tag tag--part">{{ partLabel }}</text>
          <text v-if="subLabel" class="tag">{{ subLabel }}</text>
          <text class="tag">{{ item.equip }}</text>
          <text v-if="degree" class="tag">凳子倾斜 {{ degree }}°</text>
        </view>
      </view>

      <view v-if="mainMuscles.length || subMuscles.length" class="card">
        <text class="card__title">训练肌群</text>
        <view v-if="mainMuscles.length" class="muscle">
          <text class="muscle__label">主要</text>
          <view class="muscle__tags">
            <text v-for="m in mainMuscles" :key="m" class="muscle__tag muscle__tag--main">{{ m }}</text>
          </view>
        </view>
        <view v-if="subMuscles.length" class="muscle">
          <text class="muscle__label">辅助</text>
          <view class="muscle__tags">
            <text v-for="m in subMuscles" :key="m" class="muscle__tag">{{ m }}</text>
          </view>
        </view>
      </view>

      <view class="card">
        <text class="card__title">动作要点</text>
        <template v-if="steps.length">
          <view v-for="(line, index) in steps" :key="index" class="step">
            <text class="step__no">{{ index + 1 }}</text>
            <text class="step__text">{{ line }}</text>
          </view>
        </template>
        <text v-else class="card__empty">官方暂未整理该动作的要点</text>
      </view>

      <view v-if="tips.length" class="card">
        <text class="card__title">注意事项</text>
        <view v-for="(line, index) in tips" :key="index" class="step">
          <text class="step__no step__no--tip">{{ index + 1 }}</text>
          <text class="step__text">{{ line }}</text>
        </view>
      </view>

      <view v-if="moreUrls.length" class="card">
        <view class="card__head">
          <text class="card__title card__title--inline">多角度示范</text>
          <text class="card__count">{{ moreUrls.length }} 个视频</text>
        </view>
        <scroll-view class="angles" scroll-x :show-scrollbar="false">
          <view class="angles__inner">
            <view v-for="(url, index) in moreUrls" :key="index" class="angle">
              <video class="angle__video" :src="url" controls muted object-fit="cover" />
            </view>
          </view>
        </scroll-view>
      </view>

      <view v-if="article" class="card card--link" @click="copyArticle">
        <view class="link">
          <text class="link__title">查看图文精讲</text>
          <text class="link__arrow">›</text>
        </view>
      </view>

      <view class="tail" />
    </scroll-view>

    <common-empty v-else title="未找到该动作" />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { themeVarsRef } from '@/shared'
import { EXERCISE_CATALOG, type CatalogItem, type CatalogPart } from '@/shared/constant/exerciseCatalog'
import { EXERCISE_INFO } from '@/shared/constant/exerciseInfo'
import { getExerciseMedia } from '@/shared/utils/exerciseMedia'
import { ensureAsset, scanCachedAssets } from '@/shared/utils/xunjiAsset'

/** 官方多角度示范视频的 CDN 前缀（需页面 no-referrer） */
const OFFICIAL_CDN = 'https://tupian.xunjiapp.cn/xunjipro/'

const key = ref('')
/** 缓存扫描/下载完成后自增，触发图片地址重算 */
const cachedTick = ref(0)

const found = computed<{ item: CatalogItem; part: CatalogPart } | null>(() => {
  for (const part of EXERCISE_CATALOG) {
    const item = part.items.find((it) => it.key === key.value)
    if (item) return { item, part }
  }
  return null
})

const item = computed(() => found.value?.item || null)
const info = computed(() => (key.value ? EXERCISE_INFO[key.value] : undefined))
const partLabel = computed(() => found.value?.part.label || '')
const subLabel = computed(() => {
  const subs = found.value?.part.subs || []
  return (item.value?.sub || [])
    .map((subKey) => subs.find((sub) => sub.key === subKey)?.label || '')
    .filter(Boolean)
    .join(' / ')
})

const media = computed(() => (item.value ? getExerciseMedia(item.value.key) : null))
const image = computed(() => {
  void cachedTick.value
  return media.value?.image || ''
})
const video = computed(() => media.value?.video || '')

const steps = computed(() => info.value?.steps || [])
const tips = computed(() => info.value?.tips || [])
const mainMuscles = computed(() => info.value?.main || [])
const subMuscles = computed(() => info.value?.sub || [])
const degree = computed(() => info.value?.degree || '')
const moreUrls = computed(() => (info.value?.more || []).map((file) => OFFICIAL_CDN + file))
const article = computed(() => info.value?.article || '')

const copyArticle = () => {
  if (!article.value) return
  uni.setClipboardData({
    data: article.value,
    success: () => uni.showToast({ title: '链接已复制，可在浏览器打开', icon: 'none' }),
  })
}

onLoad((options) => {
  key.value = decodeURIComponent(String(options?.key || ''))
})

onShow(async () => {
  await scanCachedAssets()
  cachedTick.value++
  const asset = media.value?.asset
  if (asset) {
    try {
      // 动图落盘，下次进入直接读本地
      await ensureAsset(asset)
      cachedTick.value++
    } catch {
      // 下载失败仍用远端地址展示
    }
  }
})
</script>

<style lang="scss" scoped>
.page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: $color-bg;
}

.body {
  flex: 1;
  min-height: 0;
}

.stage {
  margin: 20rpx 24rpx 0;
  height: 420rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 24rpx;
  background: #ffffff;
  overflow: hidden;

  &__video,
  &__img {
    width: 100%;
    height: 100%;
  }

  &__video {
    background: #000000;
  }

  &__ph {
    font-size: 88rpx;
    color: $text-weak;
  }
}

.head {
  padding: $commonPadding $commonPadding $smallPadding;

  &__name {
    display: block;
    font-size: 40rpx;
    font-weight: 700;
    line-height: 1.3;
    color: $text-title;
  }
}

.tags {
  display: flex;
  flex-wrap: wrap;
  margin-top: 14rpx;
}

.tag {
  margin: 0 12rpx 10rpx 0;
  padding: $smallPadding;
  border-radius: 999rpx;
  background: rgba(0, 0, 0, 0.05);
  font-size: 22rpx;
  line-height: 1.4;
  color: $text-secondary;

  &--part {
    background: rgba(var(--theme-color-rgb, 47, 142, 242), 0.12);
    color: $theme-color;
    font-weight: 600;
  }
}

.card {
  margin: 20rpx 24rpx 0;
  padding: $commonPadding;
  border-radius: 24rpx;
  background: $color-surface;

  &__head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
  }

  &__title {
    display: flex;
    align-items: center;
    font-size: 30rpx;
    font-weight: 700;
    color: $text-title;

    &::before {
      content: '';
      width: 6rpx;
      height: 28rpx;
      margin-right: 12rpx;
      border-radius: 6rpx;
      background: $theme-color;
    }

    &--inline {
      margin-bottom: 18rpx;
    }
  }

  &__count {
    font-size: 22rpx;
    color: $text-muted;
  }

  &__empty {
    display: block;
    font-size: 25rpx;
    color: $text-muted;
  }

  &--link:active {
    opacity: 0.85;
  }
}

.muscle {
  display: flex;
  align-items: flex-start;
  margin-top: 16rpx;

  &:first-of-type {
    margin-top: 0;
  }

  &__label {
    flex-shrink: 0;
    width: 80rpx;
    line-height: 48rpx;
    font-size: 24rpx;
    color: $text-muted;
  }

  &__tags {
    flex: 1;
    display: flex;
    flex-wrap: wrap;
  }

  &__tag {
    margin: 0 12rpx 12rpx 0;
    padding: $smallPadding;
    border-radius: 999rpx;
    background: #f2f3f5;
    font-size: 24rpx;
    line-height: 1.4;
    color: $text-secondary;

    &--main {
      background: rgba(var(--theme-color-rgb, 47, 142, 242), 0.12);
      color: $theme-color;
      font-weight: 600;
    }
  }
}

.step {
  display: flex;
  align-items: flex-start;
  margin-top: 18rpx;

  &__no {
    flex-shrink: 0;
    width: 36rpx;
    height: 36rpx;
    margin: 4rpx 14rpx 0 0;
    line-height: 36rpx;
    text-align: center;
    border-radius: 50%;
    background: rgba(var(--theme-color-rgb, 47, 142, 242), 0.12);
    color: $theme-color;
    font-size: 20rpx;
    font-weight: 600;

    &--tip {
      background: rgba(255, 159, 67, 0.16);
      color: #f08c1a;
    }
  }

  &__text {
    flex: 1;
    font-size: 27rpx;
    line-height: 1.65;
    color: $text-secondary;
  }
}

.angles {
  white-space: nowrap;

  &__inner {
    display: inline-flex;
  }
}

.angle {
  flex-shrink: 0;
  width: 320rpx;
  height: 200rpx;
  margin-right: 18rpx;
  border-radius: 16rpx;
  overflow: hidden;
  background: #000000;

  &__video {
    width: 100%;
    height: 100%;
  }
}

.link {
  display: flex;
  align-items: center;
  justify-content: space-between;

  &__title {
    font-size: 28rpx;
    font-weight: 600;
    color: $theme-color;
  }

  &__arrow {
    font-size: 36rpx;
    line-height: 1;
    color: $text-weak;
  }
}

.tail {
  height: calc(60rpx + env(safe-area-inset-bottom));
}
</style>