<template>
  <view class="wrapper" :style="[themeVarsRef]">
    <common-nav-bar title="模板详情" />

    <scroll-view v-if="tpl" class="body" scroll-y :show-scrollbar="false">
      <view class="head">
        <view class="head__bar" :style="{ background: tpl.color }" />
        <view class="head__main">
          <text class="head__name">{{ tpl.name }}</text>
          <text class="head__sub">
            {{ tpl.folderName || '未分组' }} · {{ tpl.movements.length }} 个动作 · {{ totalSets }} 组
          </text>
        </view>
      </view>

      <view class="factor">
        <text class="factor__label">开始重量系数</text>
        <view class="factor__chips">
          <view
            v-for="item in FACTORS"
            :key="item.value"
            class="factor__chip"
            :class="{ 'factor__chip--on': factor === item.value }"
            @click="factor = item.value"
          >
            {{ item.label }}
          </view>
        </view>
      </view>

      <view class="list">
        <view v-for="(movement, index) in tpl.movements" :key="movement.key" class="mv">
          <view class="mv__index">{{ index + 1 }}</view>
          <image v-if="thumbOf(movement.key)" class="mv__img" :src="thumbOf(movement.key)" mode="aspectFit" lazy-load />
          <view v-else class="mv__ph">{{ movement.name.slice(0, 1) }}</view>

          <view class="mv__body">
            <view class="mv__top">
              <text class="mv__name">{{ movement.name }}</text>
              <text v-if="movement.restTime" class="mv__rest">休息 {{ movement.restTime }}s</text>
            </view>
            <view class="sets">
              <text
                v-for="(set, setIndex) in movement.sets"
                :key="setIndex"
                class="sets__item"
                :class="{ 'sets__item--warm': set.setType === '热' }"
              >
                {{ setText(movement, set) }}
              </text>
              <text v-if="!movement.sets.length" class="sets__empty">未预设组数，开练时可添加</text>
            </view>
          </view>
        </view>
      </view>

      <view class="tail" />
    </scroll-view>

    <view v-if="tpl" class="footer">
      <view class="footer__btn" :class="{ 'footer__btn--disabled': !tpl.movements.length }" @click="start">
        {{ tpl.movements.length ? '开始训练' : '空模板，暂不可开练' }}
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { themeVarsRef } from '@/shared'
import { getExerciseMedia } from '@/shared/utils/exerciseMedia'
import { scanCachedAssets } from '@/shared/utils/xunjiAsset'
import { resolveMovementKind, resolveCardioUnit } from '@/shared/constant/officialMovementType'
import {
  countTemplateSets,
  getTemplate,
  type TemplateSetSeed,
  type WorkoutTemplate,
} from '@/shared/utils/templateStore'
import { formatCardioDuration } from '@/shared/utils/workoutSession'

const FACTORS = [
  { label: '100%', value: 1 },
  { label: '90%', value: 0.9 },
  { label: '75%', value: 0.75 },
  { label: '50%', value: 0.5 },
]

const tpl = ref<WorkoutTemplate | null>(null)
const factor = ref(1)
const tick = ref(0)

const totalSets = computed(() => (tpl.value ? countTemplateSets(tpl.value) : 0))

const trimNumber = (value: number) => String(Math.round(value * 100) / 100)

const setText = (movement: WorkoutTemplate['movements'][number], set: TemplateSetSeed) => {
  const kind = resolveMovementKind(movement)
  const durationText = set.time ? formatCardioDuration(set.time) : ''
  if (kind === 'record') return durationText ? `用时 ${durationText}` : '用时待填'
  if (kind === 'cardio') {
    const unit = resolveCardioUnit(movement.key, set.unit || 'km')
    const parts: string[] = []
    if (set.weight > 0) parts.push(`${trimNumber(set.weight)}${unit}`)
    if (durationText) parts.push(`用时 ${durationText}`)
    return parts.length ? parts.join(' · ') : unit === 'km' ? '距离待填' : '待填写'
  }
  const tags: string[] = []
  if (set.setType === '热') tags.push('热身')
  if (set.weight > 0) tags.push(`${trimNumber(set.weight)}kg`)
  if (set.reps > 0) tags.push(`${set.reps}次`)
  return tags.length ? tags.join(' ') : '待填写'
}

const thumbOf = (key: string) => {
  void tick.value
  return getExerciseMedia(key).image
}

const start = () => {
  if (!tpl.value || !tpl.value.movements.length) {
    uni.showToast({ title: '该模板没有动作', icon: 'none' })
    return
  }
  uni.navigateTo({
    url: `/pages/workout/index?templateId=${tpl.value.id}&factor=${factor.value}`,
  })
}

onLoad((options) => {
  tpl.value = getTemplate(String(options?.id || '')) || null
  if (!tpl.value) uni.showToast({ title: '模板不存在', icon: 'none' })
})

onShow(async () => {
  await scanCachedAssets()
  tick.value++
})
</script>

<style lang="scss" scoped>
.wrapper {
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

.head {
  display: flex;
  align-items: stretch;
  margin: 18rpx 24rpx 8rpx;
  border-radius: $smallRadius;
  background: $color-surface;
  overflow: hidden;

  &__bar {
    width: 12rpx;
    flex-shrink: 0;
  }

  &__main {
    flex: 1;
    min-width: 0;
    padding: $commonPadding;
  }

  &__name {
    display: block;
    font-size: 36rpx;
    font-weight: 700;
    color: $text-title;
  }

  &__sub {
    display: block;
    margin-top: 10rpx;
    font-size: 24rpx;
    color: $text-muted;
  }
}

.factor {
  margin: 12rpx 24rpx 4rpx;
  padding: $smallPadding $commonPadding;
  border-radius: $smallRadius;
  background: $color-surface;

  &__label {
    font-size: 25rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__chips {
    display: flex;
    margin-top: 16rpx;
  }

  &__chip {
    flex: 1;
    margin-right: 14rpx;
    height: 60rpx;
    line-height: 60rpx;
    text-align: center;
    border-radius: 999rpx;
    background: $color-bg;
    border: 1rpx solid $color-border;
    font-size: 24rpx;
    color: $text-secondary;

    &:last-child {
      margin-right: 0;
    }

    &--on {
      background: $theme-color;
      border-color: $theme-color;
      color: #ffffff;
      font-weight: 600;
    }
  }
}

.list {
  padding: $smallPadding $commonPadding 0;
}

.mv {
  display: flex;
  align-items: flex-start;
  margin-bottom: 18rpx;
  padding: $commonPadding $smallPadding;
  border-radius: $smallRadius;
  background: $color-surface;

  &__index {
    flex-shrink: 0;
    width: 40rpx;
    height: 40rpx;
    line-height: 40rpx;
    text-align: center;
    border-radius: 50%;
    background: $color-bg;
    color: $text-muted;
    font-size: 22rpx;
    margin-right: 14rpx;
    margin-top: 6rpx;
  }

  &__img {
    flex-shrink: 0;
    width: 96rpx;
    height: 96rpx;
    border-radius: 12rpx;
    background: #ffffff;
    margin-right: 18rpx;
  }

  &__ph {
    flex-shrink: 0;
    width: 96rpx;
    height: 96rpx;
    line-height: 96rpx;
    text-align: center;
    border-radius: 12rpx;
    background: $color-bg;
    color: $text-muted;
    font-size: 38rpx;
    margin-right: 18rpx;
  }

  &__body {
    flex: 1;
    min-width: 0;
  }

  &__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__name {
    font-size: 29rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__rest {
    flex-shrink: 0;
    margin-left: 12rpx;
    font-size: 21rpx;
    color: $text-muted;
  }
}

.sets {
  display: flex;
  flex-wrap: wrap;
  margin-top: 14rpx;

  &__item {
    padding: $smallPadding;
    margin: 0 12rpx 12rpx 0;
    border-radius: 8rpx;
    background: $color-bg;
    font-size: 22rpx;
    color: $text-secondary;

    &--warm {
      background: rgba(255, 159, 67, 0.14);
      color: #d97706;
    }
  }

  &__empty {
    font-size: 22rpx;
    color: $text-weak;
  }
}

.tail {
  height: 150rpx;
}

.footer {
  flex-shrink: 0;
  padding: $smallPadding $commonPadding calc($smallPadding + env(safe-area-inset-bottom));
  background: $color-surface;
  border-top: 1rpx solid $color-border;

  &__btn {
    height: 88rpx;
    line-height: 88rpx;
    text-align: center;
    border-radius: 999rpx;
    background: $theme-gradient;
    color: #ffffff;
    font-size: 30rpx;
    font-weight: 600;

    &:active {
      opacity: 0.9;
    }

    &--disabled {
      background: $color-border;
      color: $text-weak;
    }
  }
}
</style>
