<template>
  <common-nav-bar title="主题配色" />
  <view class="page" :style="[themeVarsRef]">

    <view class="content">
      <!-- 实时预览 -->
      <view class="preview">
        <view class="preview__head">
          <text class="preview__label">实时预览</text>
          <text class="preview__sub">点击预设方案即时生效</text>
        </view>
        <view class="preview__gradient" :style="{ background: gradientPreview }">
          <text class="preview__gradient-text">{{ activeGradient ? activeGradient.name : 'Gradient' }}</text>
        </view>
        <view class="preview__surface">
          <view class="preview__row">
            <view class="preview__btn">主要按钮</view>
            <view class="preview__btn preview__btn--secondary">次级按钮</view>
            <view class="preview__accent">强调</view>
          </view>
          <view class="preview__texts">
            <text class="preview__title">主要文字 Text Primary</text>
            <text class="preview__desc">次要文字 Text Secondary · 辅助说明</text>
            <text class="preview__disabled">禁用文字 Text Disabled</text>
          </view>
          <view class="preview__divider" />
        </view>
      </view>

      <!-- 预设方案 -->
      <view class="card">
        <view class="card__head">
          <text class="card__title">预设方案</text>
          <text class="card__sub">点击整套切换</text>
        </view>
        <view class="presets">
          <view
            v-for="preset in presets"
            :key="preset.name"
            class="preset"
            @click="applyPreset(preset)"
          >
            <view
              class="preset__swatch"
              :class="{ 'preset__swatch--active': activePreset === preset.name }"
              :style="presetBg(preset)"
            >
              <text v-if="activePreset === preset.name" class="preset__check">✓</text>
            </view>
            <text class="preset__name">{{ preset.name }}</text>
          </view>
        </view>
      </view>

      <!-- 自动切换主题 -->
      <view class="card">
        <view class="card__head">
          <text class="card__title">自动切换主题</text>
          <text class="card__sub">按间隔轮换预设方案</text>
        </view>
        <view class="auto-days">
          <view
            v-for="opt in autoDaysOptions"
            :key="opt.value"
            class="auto-days__item"
            :class="{ 'auto-days__item--active': autoDays === opt.value }"
            @click="autoDays = opt.value"
          >
            {{ opt.label }}
          </view>
        </view>
        <view class="auto-days__tip">
          {{ autoDays > 0 ? `保存后每 ${autoDays} 天自动切换到下一个预设主题` : '当前不自动切换主题' }}
        </view>
      </view>

      <view class="hint">修改会即时预览，点「保存」后生效并记住；直接返回则放弃本次修改。</view>
    </view>

    <view class="footer">
      <view class="footer__reset" @click="onReset">恢复默认</view>
      <view class="footer__save" @click="onSave">保存</view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { onLoad, onUnload } from '@dcloudio/uni-app'
import {
  applyTheme,
  getThemeConfig,
  setThemeConfig,
  getAutoSwitchDays,
  setAutoSwitchDays,
  THEME_PRESETS,
  GRADIENT_PRESETS,
  DEFAULT_THEME,
  themeVarsRef,
  type ThemeConfig,
  type GradientPreset,
} from '@/shared/theme'

const presets = THEME_PRESETS
const gradientPresets = GRADIENT_PRESETS
const autoDaysOptions = [0, 1, 2, 3, 4, 5, 6, 7].map((value) => ({
  value,
  label: value === 0 ? '不切换' : `${value} 天`,
}))

const draft = reactive<ThemeConfig>({ ...DEFAULT_THEME })
const activePreset = ref('')
const autoDays = ref(0)
let savedConfig: ThemeConfig = { ...DEFAULT_THEME }
let savedSnapshot = ''

const snapshot = (config: ThemeConfig) => JSON.stringify(config)

const gradientPreview = computed(() => {
  const start = /^#[0-9a-fA-F]{6}$/.test(draft.gradientStart) ? draft.gradientStart : DEFAULT_THEME.gradientStart
  const end = /^#[0-9a-fA-F]{6}$/.test(draft.gradientEnd) ? draft.gradientEnd : DEFAULT_THEME.gradientEnd
  return `linear-gradient(135deg, ${start} 0%, ${end} 100%)`
})

/** 当前渐变匹配到的预设（按起止色精确匹配） */
const activeGradient = computed<GradientPreset | null>(() => {
  const start = String(draft.gradientStart || '').toLowerCase()
  const end = String(draft.gradientEnd || '').toLowerCase()
  return (
    gradientPresets.find(
      (preset) => preset.start.toLowerCase() === start && preset.end.toLowerCase() === end,
    ) || null
  )
})

const presetBg = (preset: (typeof presets)[number]) => {
  const c = preset.colors
  return { background: `linear-gradient(135deg, ${c.gradientStart} 0%, ${c.gradientEnd} 100%)` }
}

onLoad(() => {
  savedConfig = getThemeConfig()
  Object.assign(draft, savedConfig)
  savedSnapshot = snapshot(savedConfig)
  const hit = presets.find((p) => snapshot(p.colors) === savedSnapshot)
  activePreset.value = hit ? hit.name : ''
  autoDays.value = getAutoSwitchDays()
})

const preview = () => {
  applyTheme({ ...draft })
}

const applyPreset = (preset: (typeof presets)[number]) => {
  Object.assign(draft, preset.colors)
  activePreset.value = preset.name
  preview()
}

const onSave = () => {
  savedConfig = setThemeConfig({ ...draft })
  savedSnapshot = snapshot(savedConfig)
  setAutoSwitchDays(autoDays.value)
  uni.showToast({ title: '主题已保存', icon: 'success' })
  setTimeout(() => uni.navigateBack(), 400)
}

const onReset = () => {
  Object.assign(draft, DEFAULT_THEME)
  activePreset.value = ''
  autoDays.value = 0
  applyTheme({ ...DEFAULT_THEME })
}

// 未保存直接返回时，还原到已保存的主题
onUnload(() => {
  if (snapshot(draft) !== savedSnapshot) {
    applyTheme(savedConfig)
  }
})
</script>

<style lang="scss" scoped>
.page {
  min-height: calc(100vh - 140rpx);
  background: $color-bg;
  box-sizing: border-box;
  padding-top: $commonPadding;
  padding-bottom: calc($commonPadding * 8);
}

.content {
  padding: $smallPadding $commonPadding 0;
}

.preview {
  padding: $commonPadding;
  border-radius: $smallRadius;
  background: $theme-soft;
  border: 1rpx solid $theme-line;
  margin-bottom: 24rpx;

  &__head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: 18rpx;
  }

  &__label {
    font-size: 26rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__sub {
    font-size: 20rpx;
    color: $text-muted;
  }

  &__gradient {
    height: 88rpx;
    border-radius: $smallRadius;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 16rpx;
  }

  &__gradient-text {
    font-size: 26rpx;
    font-weight: 600;
    color: #ffffff;
    letter-spacing: 2rpx;
  }

  &__surface {
    padding: $commonPadding;
    border-radius: $smallRadius;
    background: $color-surface;
    border: 1rpx solid $color-border;
  }

  &__row {
    display: flex;
    align-items: center;
    gap: 16rpx;
  }

  &__btn {
    padding: $smallPadding $commonPadding;
    border-radius: 999rpx;
    background: $theme-gradient;
    color: #ffffff;
    font-size: 24rpx;
    font-weight: 600;
  }

  &__btn--secondary {
    background: $theme-secondary;
  }

  &__accent {
    padding: $smallPadding;
    border-radius: 999rpx;
    background: $accent-orange;
    color: #ffffff;
    font-size: 22rpx;
    font-weight: 600;
  }

  &__texts {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
    margin-top: 22rpx;
  }

  &__title {
    font-size: 28rpx;
    font-weight: 600;
    color: $color-text-primary;
  }

  &__desc {
    font-size: 24rpx;
    color: $color-text-secondary;
  }

  &__disabled {
    font-size: 22rpx;
    color: $color-text-disabled;
  }

  &__divider {
    height: 2rpx;
    margin-top: 20rpx;
    background: $color-border;
  }
}

.card {
  background: $color-surface;
  border-radius: $smallRadius;
  padding: $commonPadding;
  margin-bottom: 24rpx;
  box-shadow: $card-shadow;

  &__head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: 22rpx;
  }

  &__title {
    font-size: 30rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__sub {
    font-size: 20rpx;
    color: $text-muted;
  }
}

.presets {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
}

.preset {
  width: calc(25% - 11rpx);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;

  &__swatch {
    width: 100%;
    height: 62rpx;
    border-radius: $smallRadius;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 4rpx solid transparent;
    box-sizing: border-box;
  }

  &__swatch--active {
    border-color: $color-primary;
  }

  &__check {
    font-size: 30rpx;
    font-weight: 700;
    color: #ffffff;
    text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.18);
  }

  &__name {
    font-size: 20rpx;
    color: $text-body;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }
}

.auto-days {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;

  &__item {
    width: calc(25% - 11rpx);
    height: 72rpx;
    line-height: 72rpx;
    text-align: center;
    font-size: 26rpx;
    color: $text-secondary;
    background: $color-bg;
    border: 1rpx solid $color-border;
    border-radius: $smallRadius;
    box-sizing: border-box;

    &--active {
      color: $theme-color;
      font-weight: 600;
      background: $theme-soft;
      border-color: $theme-line;
    }
  }

  &__tip {
    margin-top: 18rpx;
    font-size: 22rpx;
    color: $text-muted;
    line-height: 1.6;
  }
}

.hint {
  font-size: 22rpx;
  color: $text-muted;
  line-height: 1.6;
  padding: 0 $smallPadding;
}

.footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  gap: 20rpx;
  padding: $smallPadding $commonPadding calc($smallPadding + env(safe-area-inset-bottom));
  background: $color-surface;
  border-top: 1rpx solid $color-border;
  box-shadow: 0 -4rpx 16rpx rgba(17, 24, 39, 0.05);

  &__reset,
  &__save {
    height: 88rpx;
    line-height: 88rpx;
    text-align: center;
    border-radius: $smallRadius;
    font-size: 30rpx;
    font-weight: 600;
  }

  &__reset {
    flex: 1;
    background: $color-bg;
    color: $text-secondary;
    border: 1rpx solid $color-border;
    box-sizing: border-box;
  }

  &__save {
    flex: 2;
    background: $theme-gradient;
    color: #ffffff;
  }
}
</style>
