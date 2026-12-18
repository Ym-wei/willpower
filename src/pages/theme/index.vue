<template>
  <view class="page" :style="[{ paddingTop: statusBarHeight + 'px' }, themeVarsRef]">
    <view class="nav">
      <view class="nav__back" @click="goBack">‹</view>
      <view class="nav__title">主题配色</view>
      <view class="nav__space" />
    </view>

    <view class="content">
      <!-- 实时预览 -->
      <view class="preview">
        <view class="preview__head">
          <text class="preview__label">实时预览</text>
          <text class="preview__sub">切换下方颜色即时生效</text>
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

      <!-- 基础颜色体系 -->
      <view class="card">
        <view class="card__head">
          <text class="card__title">基础颜色体系</text>
          <text class="card__sub">点击色块选快捷色，或输入色值</text>
        </view>

        <view v-for="field in baseFields" :key="field.key" class="color-field">
          <view class="color-field__top">
            <view
              class="color-field__swatch"
              :class="{ 'color-field__swatch--active': activeKey === field.key }"
              :style="{ background: draft[field.key] }"
              @click="toggleActive(field.key)"
            />
            <view class="color-field__meta">
              <view class="color-field__label">
                <text class="color-field__name">{{ field.label }}</text>
                <text class="color-field__en">{{ field.en }}</text>
              </view>
              <text class="color-field__usage">{{ field.usage }}</text>
            </view>
            <input
              class="color-field__input"
              :value="draft[field.key]"
              maxlength="7"
              placeholder="#000000"
              placeholder-class="color-field__ph"
              @click.stop="activeKey = field.key"
              @input="onHexInput(field.key, $event)"
            />
          </view>
          <view v-if="activeKey === field.key" class="color-field__palette">
            <view
              v-for="color in quickColors"
              :key="color"
              class="color-field__chip"
              :style="{ background: color }"
              @click="pickColor(field.key, color)"
            />
          </view>
        </view>
      </view>

      <!-- 渐变色 -->
      <view class="card">
        <view class="card__head">
          <text class="card__title">渐变色</text>
          <text class="card__sub">点击预设切换，不支持自定义</text>
        </view>
        <view class="gradients">
          <view
            v-for="preset in gradientPresets"
            :key="preset.name"
            class="gradient-item"
            @click="applyGradient(preset)"
          >
            <view
              class="gradient-item__swatch"
              :class="{ 'gradient-item__swatch--active': activeGradient?.name === preset.name }"
              :style="{ background: gradientBg(preset) }"
            >
              <text v-if="activeGradient?.name === preset.name" class="gradient-item__check">✓</text>
            </view>
            <text class="gradient-item__name">{{ preset.name }}</text>
          </view>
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
import { getStatusBarHeight } from '@/shared'
import {
  applyTheme,
  getThemeConfig,
  setThemeConfig,
  THEME_PRESETS,
  GRADIENT_PRESETS,
  DEFAULT_THEME,
  themeVarsRef,
  type ThemeConfig,
  type GradientPreset,
} from '@/shared/theme'

type ColorKey = keyof ThemeConfig

interface ColorField {
  key: ColorKey
  label: string
  en: string
  usage: string
}

const statusBarHeight = getStatusBarHeight()
const presets = THEME_PRESETS
const gradientPresets = GRADIENT_PRESETS
const quickColors = [
  '#2f8ef2', '#5b7cf5', '#ff9f43', '#ff7a45',
  '#ff5c58', '#1fae7a', '#7c5cff', '#4a5464',
  '#f5f6f8', '#ffffff', '#1f2329', '#6b7280',
]

const baseFields: ColorField[] = [
  { key: 'primary', label: '品牌主色', en: 'Primary', usage: '核心品牌色、主要按钮' },
  { key: 'secondary', label: '品牌辅助色', en: 'Secondary', usage: '辅助品牌表达、次级操作' },
  { key: 'accent', label: '强调色', en: 'Accent', usage: '特殊功能、重点信息' },
  { key: 'background', label: '页面背景色', en: 'Background', usage: 'APP 整体页面背景' },
  { key: 'surface', label: '卡片背景色', en: 'Surface', usage: '卡片、弹窗、模块背景' },
  { key: 'textPrimary', label: '主要文字色', en: 'Text Primary', usage: '标题、正文' },
  { key: 'textSecondary', label: '次要文字色', en: 'Text Secondary', usage: '描述、辅助信息' },
  { key: 'textDisabled', label: '禁用文字色', en: 'Text Disabled', usage: '不可操作的文字' },
  { key: 'border', label: '分割线颜色', en: 'Border / Divider', usage: '边框、分割线' },
]

const allFields = [...baseFields]

const draft = reactive<ThemeConfig>({ ...DEFAULT_THEME })
const activePreset = ref('')
const activeKey = ref<ColorKey | ''>('')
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

const gradientBg = (preset: GradientPreset) =>
  `linear-gradient(135deg, ${preset.start} 0%, ${preset.end} 100%)`

const applyGradient = (preset: GradientPreset) => {
  draft.gradientStart = preset.start
  draft.gradientEnd = preset.end
  activePreset.value = ''
  activeKey.value = ''
  preview()
}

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
})

const goBack = () => uni.navigateBack()

const preview = () => {
  applyTheme({ ...draft })
}

const applyPreset = (preset: (typeof presets)[number]) => {
  Object.assign(draft, preset.colors)
  activePreset.value = preset.name
  activeKey.value = ''
  preview()
}

const toggleActive = (key: ColorKey) => {
  activeKey.value = activeKey.value === key ? '' : key
}

const pickColor = (key: ColorKey, color: string) => {
  draft[key] = color
  activePreset.value = ''
  activeKey.value = ''
  preview()
}

const onHexInput = (key: ColorKey, event: any) => {
  const value = String(event.detail.value || '').trim()
  draft[key] = value.startsWith('#') ? value : `#${value}`
  activePreset.value = ''
  if (/^#[0-9a-fA-F]{6}$/.test(draft[key])) preview()
}

const onSave = () => {
  for (const field of allFields) {
    if (!/^#[0-9a-fA-F]{6}$/.test(draft[field.key])) {
      uni.showToast({ title: `${field.label}色值格式不正确`, icon: 'none' })
      return
    }
  }
  savedConfig = setThemeConfig({ ...draft })
  savedSnapshot = snapshot(savedConfig)
  uni.showToast({ title: '主题已保存', icon: 'success' })
  setTimeout(() => uni.navigateBack(), 400)
}

const onReset = () => {
  Object.assign(draft, DEFAULT_THEME)
  activePreset.value = ''
  activeKey.value = ''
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
  min-height: 100vh;
  background: $color-bg;
  box-sizing: border-box;
  padding-bottom: 180rpx;
}

.nav {
  height: 88rpx;
  display: flex;
  align-items: center;
  padding: 0 24rpx;

  &__back {
    width: 64rpx;
    height: 64rpx;
    line-height: 60rpx;
    text-align: center;
    font-size: 48rpx;
    color: $text-title;
    background: $color-surface;
    border-radius: 50%;
    box-shadow: $card-shadow;
  }

  &__title {
    flex: 1;
    text-align: center;
    font-size: 32rpx;
    font-weight: 600;
    color: $text-title;
    margin-right: 64rpx;
  }

  &__space {
    width: 64rpx;
  }
}

.content {
  padding: 8rpx 24rpx 0;
}

.preview {
  padding: 26rpx;
  border-radius: 24rpx;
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
    border-radius: 18rpx;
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
    padding: 24rpx;
    border-radius: 20rpx;
    background: $color-surface;
    border: 1rpx solid $color-border;
  }

  &__row {
    display: flex;
    align-items: center;
    gap: 16rpx;
  }

  &__btn {
    padding: 14rpx 30rpx;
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
    padding: 8rpx 18rpx;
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
  border-radius: 24rpx;
  padding: 26rpx;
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
    border-radius: 14rpx;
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

.gradients {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
}

.gradient-item {
  width: calc(25% - 11rpx);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;

  &__swatch {
    width: 100%;
    height: 62rpx;
    border-radius: 14rpx;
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

.color-field {
  padding: 18rpx 0;
  border-bottom: 1rpx solid $color-border;

  &:last-child {
    border-bottom: none;
    padding-bottom: 4rpx;
  }

  &__top {
    display: flex;
    align-items: center;
  }

  &__swatch {
    width: 56rpx;
    height: 56rpx;
    border-radius: 14rpx;
    border: 2rpx solid $color-border;
    box-sizing: border-box;
    margin-right: 16rpx;
    flex-shrink: 0;
  }

  &__swatch--active {
    border-color: $color-primary;
    box-shadow: 0 0 0 4rpx rgba(var(--color-primary-rgb), 0.14);
  }

  &__meta {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4rpx;
  }

  &__label {
    display: flex;
    align-items: baseline;
    gap: 10rpx;
  }

  &__name {
    font-size: 26rpx;
    font-weight: 500;
    color: $text-title;
    flex-shrink: 0;
  }

  &__en {
    font-size: 19rpx;
    color: $text-muted;
  }

  &__usage {
    font-size: 20rpx;
    color: $text-muted;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__input {
    width: 176rpx;
    height: 60rpx;
    flex-shrink: 0;
    margin-left: 12rpx;
    padding: 0 14rpx;
    box-sizing: border-box;
    background: $color-bg;
    border: 1rpx solid $color-border;
    border-radius: 12rpx;
    font-size: 24rpx;
    color: $text-body;
    text-align: center;
  }

  &__ph {
    color: $text-weak;
  }

  &__palette {
    display: flex;
    flex-wrap: wrap;
    gap: 14rpx;
    margin-top: 16rpx;
    padding-left: 72rpx;
  }

  &__chip {
    width: 44rpx;
    height: 44rpx;
    border-radius: 50%;
    border: 2rpx solid $color-border;
    box-sizing: border-box;
  }
}

.gradient-preview {
  height: 88rpx;
  border-radius: 18rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8rpx;

  &__text {
    font-size: 26rpx;
    font-weight: 600;
    color: #ffffff;
    letter-spacing: 2rpx;
  }
}

.hint {
  font-size: 22rpx;
  color: $text-muted;
  line-height: 1.6;
  padding: 0 8rpx;
}

.footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  gap: 20rpx;
  padding: 20rpx 24rpx calc(20rpx + env(safe-area-inset-bottom));
  background: $color-surface;
  border-top: 1rpx solid $color-border;
  box-shadow: 0 -4rpx 16rpx rgba(17, 24, 39, 0.05);

  &__reset,
  &__save {
    height: 88rpx;
    line-height: 88rpx;
    text-align: center;
    border-radius: 44rpx;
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
