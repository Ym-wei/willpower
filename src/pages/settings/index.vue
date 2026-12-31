<template>
  <common-nav-bar title="设置" />
  <view class="page" :style="[themeVarsRef]">
    <view class="content">
      <!-- KV 列表 -->
      <view class="kv-card">
        <view class="kv-item" @click="openPermPopup">
          <text class="kv-item__label">权限口令</text>
          <view class="kv-item__right">
            <text class="kv-item__value">{{ roleText }}</text>
            <text class="iconfont icon-Right kv-item__arrow" />
          </view>
        </view>

        <view class="kv-item" @click="openTokenPopup">
          <text class="kv-item__label">彩云天气 Token</text>
          <view class="kv-item__right">
            <text class="kv-item__value">{{ caiyunToken ? '已配置' : '未配置' }}</text>
            <text class="iconfont icon-Right kv-item__arrow" />
          </view>
        </view>

        <view class="kv-item" @click="openThemePopup">
          <text class="kv-item__label">主体配色</text>
          <view class="kv-item__right">
            <view class="kv-item__theme" :style="{ background: themeGradient }" />
            <text class="kv-item__value">{{ themeName }}</text>
            <text class="iconfont icon-Right kv-item__arrow" />
          </view>
        </view>

        <view class="kv-item" @click="openAutoThemePopup">
          <text class="kv-item__label">自动切换主题</text>
          <view class="kv-item__right">
            <text class="kv-item__value">{{ autoDays > 0 ? `每 ${autoDays} 天` : '不切换' }}</text>
            <text class="iconfont icon-Right kv-item__arrow" />
          </view>
        </view>

        <view class="kv-item" @click="openCachePopup">
          <text class="kv-item__label">缓存占用</text>
          <view class="kv-item__right">
            <text class="kv-item__value">{{ fmtBytes(totalCacheBytes) }}</text>
            <text class="iconfont icon-Right kv-item__arrow" />
          </view>
        </view>

        <view class="kv-item" @click="onCheckApkUpdate">
          <text class="kv-item__label">版本号</text>
          <view class="kv-item__right">
            <text class="kv-item__value">v{{ appVersionName }}</text>
            <text class="iconfont icon-Right kv-item__arrow" />
          </view>
        </view>

        <view v-if="roleRef !== 'none'" class="kv-item kv-item--danger" @click="onLogout">
          <text class="kv-item__label">退出登录</text>
          <view class="kv-item__right">
            <text class="kv-item__value">清除本机权限</text>
            <text class="iconfont icon-Right kv-item__arrow" />
          </view>
        </view>
      </view>

      <view class="hint">权限保存在本设备，重启应用后无需重新输入；仅存本机、不写入备份。</view>
    </view>

    <!-- 权限口令弹窗 -->
    <common-popup
      ref="permPopupRef"
      title="权限口令"
      height="62vh"
      btn-name="保存权限"
      show-bottom
      @submit="onSave"
      @close="code = ''"
    >
      <view class="popup-body">
        <view class="field">
          <input
            v-model="code"
            class="field__input"
            placeholder="请输入权限口令"
            placeholder-class="field__ph"
            maxlength="16"
            confirm-type="done"
            @confirm="onSave"
          />
          <view v-if="code" class="field__clear" @click="code = ''">
            <text class="iconfont icon-guanbi" />
          </view>
        </view>
        <view class="tips">口令用于切换当前可使用的功能范围，请向管理员获取。</view>
      </view>
    </common-popup>

    <!-- 彩云 token 弹窗 -->
    <common-popup
      ref="tokenPopupRef"
      title="彩云天气 Token"
      height="62vh"
      btn-name="保存 token"
      show-bottom
      @submit="onSaveToken"
    >
      <view class="popup-body">
        <view class="field">
          <input
            v-model="caiyunToken"
            class="field__input"
            placeholder="粘贴彩云 API token"
            placeholder-class="field__ph"
            maxlength="64"
            confirm-type="done"
            @confirm="onSaveToken"
          />
          <view v-if="caiyunToken" class="field__clear" @click="caiyunToken = ''">
            <text class="iconfont icon-guanbi" />
          </view>
        </view>
        <view class="tips">
          用于天气页「未来两小时」分钟级降雨。不填则隐藏该模块；token 仅保存在本机，不写入备份。
        </view>
      </view>
    </common-popup>

    <!-- 主体配色弹窗 -->
    <common-popup ref="themePopupRef" title="主体配色" height="76vh">
      <view class="popup-body">
        <view class="theme-grid">
          <view
            v-for="preset in presets"
            :key="preset.name"
            class="theme-card"
            :class="{ 'theme-card--active': activePresetName === preset.name }"
            @click="applyPreset(preset)"
          >
            <view class="theme-card__swatch" :style="{ background: presetBg(preset) }">
              <text v-if="activePresetName === preset.name" class="theme-card__check">✓</text>
            </view>
            <text class="theme-card__name">{{ preset.name }}</text>
          </view>
        </view>
        <view class="tips">点击预设方案立即生效。</view>
      </view>
    </common-popup>

    <!-- 自动切换主题弹窗 -->
    <common-popup ref="autoThemePopupRef" title="自动切换主题" height="54vh">
      <view class="popup-body">
        <view class="auto-grid">
          <view
            v-for="opt in autoDaysOptions"
            :key="opt.value"
            class="auto-item"
            :class="{ 'auto-item--active': autoDays === opt.value }"
            @click="selectAutoDays(opt.value)"
          >
            {{ opt.label }}
          </view>
        </view>
        <view class="tips">开启后从当前时刻起计算，每 N 天自动切换到下一个预设主题。</view>
      </view>
    </common-popup>

    <!-- 缓存占用弹窗 -->
    <common-popup ref="cachePopupRef" title="缓存占用" height="74vh">
      <view class="popup-body">
        <view class="cache-block">
          <view class="cache-block__head">
            <text class="cache-block__label">数据存储</text>
            <text class="cache-block__total">{{ fmtBytes(dataTotalBytes) }}</text>
          </view>
          <view class="cache-list">
            <view v-for="group in dataGroups" :key="group.name" class="cache-row">
              <text class="cache-row__name">{{ group.name }}</text>
              <text class="cache-row__size">{{ group.text }}</text>
            </view>
          </view>
        </view>

        <view class="cache-block">
          <view class="cache-block__head">
            <text class="cache-block__label">动作动图缓存</text>
            <text class="cache-block__total">{{ fmtBytes(imageBytes) }}</text>
          </view>
          <view class="cache-list">
            <view class="cache-row">
              <text class="cache-row__name">已缓存张数</text>
              <text class="cache-row__size">{{ imageCount }} / {{ imageTotal }}</text>
            </view>
          </view>
        </view>
      </view>
    </common-popup>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { themeVarsRef } from '@/shared'
import { resetRole, roleRef, setAccessByCode } from '@/shared/permission'
import { getCaiyunToken, saveCaiyunToken } from '@/shared/utils/weather'
import { getAssetCacheStats } from '@/shared/utils/xunjiAsset'
import { downloadVersion } from '@/shared/utils/function'
import { buildApkDownloadUrl, checkApkUpdate, getLocalApkVersionName } from '@/shared/utils/apkUpdate'
import { MOVE_THUMB } from '@/shared/constant/moveThumb'
import {
  THEME_PRESETS,
  getThemeConfig,
  setThemeConfig,
  getAutoSwitchDays,
  setAutoSwitchDays,
  type ThemeConfig,
} from '@/shared/theme'

const presets = THEME_PRESETS
const autoDaysOptions = [0, 1, 2, 3, 4, 5, 6, 7].map((value) => ({
  value,
  label: value === 0 ? '不切换' : `${value} 天`,
}))

const code = ref('')
const caiyunToken = ref(getCaiyunToken())
const autoDays = ref(getAutoSwitchDays())
const appVersionName = ref(getLocalApkVersionName())
let checkingApkUpdate = false

const permPopupRef = ref<any>(null)
const tokenPopupRef = ref<any>(null)
const themePopupRef = ref<any>(null)
const autoThemePopupRef = ref<any>(null)
const cachePopupRef = ref<any>(null)

const roleText = computed(() => {
  if (roleRef.value === 'all') return '全部功能'
  if (roleRef.value === 'meter') return '仅抄电表功能'
  return '未开放功能'
})

/* ===== 主题 ===== */
const sameColors = (a: ThemeConfig, b: ThemeConfig) => JSON.stringify(a) === JSON.stringify(b)
const activePresetName = ref('')

const refreshThemeInfo = () => {
  const current = getThemeConfig()
  const hit = presets.find((preset) => sameColors(preset.colors, current))
  activePresetName.value = hit ? hit.name : '自定义'
}

const themeName = computed(() => activePresetName.value || '自定义')

const themeGradient = computed(() => {
  const c = getThemeConfig()
  return `linear-gradient(135deg, ${c.gradientStart} 0%, ${c.gradientEnd} 100%)`
})

const presetBg = (preset: (typeof presets)[number]) => {
  const c = preset.colors
  return `linear-gradient(135deg, ${c.gradientStart} 0%, ${c.gradientEnd} 100%)`
}

const applyPreset = (preset: (typeof presets)[number]) => {
  setThemeConfig(preset.colors)
  activePresetName.value = preset.name
  uni.showToast({ title: `已切换：${preset.name}`, icon: 'none' })
}

const selectAutoDays = (days: number) => {
  const saved = setAutoSwitchDays(days)
  autoDays.value = saved
  uni.showToast({ title: saved > 0 ? `每 ${saved} 天自动切换` : '已关闭自动切换', icon: 'none' })
  autoThemePopupRef.value?.close()
}

/* ===== 缓存占用 ===== */
const fmtBytes = (bytes: number) => {
  if (!bytes) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  return `${(kb / 1024).toFixed(2)} MB`
}

const byteLen = (value: any) => {
  const text = JSON.stringify(value) ?? ''
  try {
    return new TextEncoder().encode(text).length
  } catch {
    return text.length
  }
}

interface DataGroupRule {
  name: string
  test: (key: string) => boolean
}

const eq = (...keys: string[]) => (key: string) => keys.includes(key)

/** 数据存储按功能分组，未匹配的归入「其他」 */
const DATA_GROUP_RULES: DataGroupRule[] = [
  { name: '训练记录', test: eq('willpower_records', 'willpower_days', 'willpower_options', 'willpower_seeded', 'willpower_defaults_v2') },
  { name: '健身记录', test: eq('willpower_exercise_records', 'willpower_exercise_pins', 'willpower_exercise_custom') },
  { name: '抄表数据', test: eq('willpower_meter_records', 'willpower_meter_template') },
  { name: '训练历史', test: eq('wp_history_cache') },
  { name: '训练模板', test: eq('wp_templates_v1', 'wp_template_folders_v1') },
  { name: '进行中训练', test: eq('wp_workout_active_v1') },
  { name: '笔记', test: eq('willpower_notes') },
  { name: '天气', test: (k) => k.startsWith('wp_weather') || k.startsWith('wp_caiyun') || k === 'caiyun_token' },
  { name: '外观主题', test: (k) => k.startsWith('wp_theme') },
  { name: '备份配置', test: (k) => k.startsWith('gitee_') || k === 'willpower_backup_dir' || k.startsWith('wp_synced') || k.startsWith('wp_backup') },
  { name: '权限', test: eq('wp_access_role', 'accountType', 'accessToken', 'refreshToken') },
  { name: '统计布局', test: (k) => k.startsWith('wp_statistics') || k.startsWith('statistics_') || k === 'STA_Moves_storekey' },
  { name: '经期', test: (k) => k.startsWith('wp_period') },
  { name: '身体数据', test: (k) => k.startsWith('wp_body') },
  { name: '资源版本', test: eq('wp_xunji_assets_version') },
]

const dataTotalBytes = ref(0)
const dataGroups = ref<{ name: string; bytes: number; text: string }[]>([])
const imageCount = ref(0)
const imageBytes = ref(0)
const imageTotal = new Set(Object.values(MOVE_THUMB)).size
const totalCacheBytes = computed(() => dataTotalBytes.value + imageBytes.value)

const refreshDataCache = () => {
  const info = uni.getStorageInfoSync()
  const acc = new Map<string, number>()
  DATA_GROUP_RULES.forEach((rule) => acc.set(rule.name, 0))
  let other = 0
  for (const key of info.keys || []) {
    const bytes = byteLen(uni.getStorageSync(key))
    const rule = DATA_GROUP_RULES.find((item) => item.test(key))
    if (rule) acc.set(rule.name, (acc.get(rule.name) || 0) + bytes)
    else other += bytes
  }
  const groups = DATA_GROUP_RULES.map((rule) => {
    const bytes = acc.get(rule.name) || 0
    return { name: rule.name, bytes, text: fmtBytes(bytes) }
  }).filter((group) => group.bytes > 0)
  if (other > 0) groups.push({ name: '其他', bytes: other, text: fmtBytes(other) })
  dataGroups.value = groups
  dataTotalBytes.value = groups.reduce((sum, group) => sum + group.bytes, 0)
}

const refreshImageCache = async () => {
  const stats = await getAssetCacheStats()
  imageCount.value = stats.count
  imageBytes.value = stats.totalBytes
}

onShow(() => {
  appVersionName.value = getLocalApkVersionName()
  caiyunToken.value = getCaiyunToken()
  autoDays.value = getAutoSwitchDays()
  refreshThemeInfo()
  refreshDataCache()
  refreshImageCache()
})

const openPermPopup = () => {
  code.value = ''
  permPopupRef.value?.open()
}
const openTokenPopup = () => {
  tokenPopupRef.value?.open()
}
const openThemePopup = () => {
  refreshThemeInfo()
  themePopupRef.value?.open()
}
const openAutoThemePopup = () => {
  autoDays.value = getAutoSwitchDays()
  autoThemePopupRef.value?.open()
}
const openCachePopup = () => {
  refreshDataCache()
  refreshImageCache()
  cachePopupRef.value?.open()
}

const onSave = () => {
  if (!code.value.trim()) {
    uni.showToast({ title: '请输入权限口令', icon: 'none' })
    return
  }
  const result = setAccessByCode(code.value)
  if (!result.ok) {
    uni.showToast({ title: result.message, icon: 'none' })
    return
  }
  code.value = ''
  uni.showToast({ title: result.message, icon: 'success' })
  permPopupRef.value?.close()
}

const onSaveToken = () => {
  const token = caiyunToken.value.trim()
  saveCaiyunToken(token)
  uni.showToast({ title: token ? '已保存' : '已清空', icon: 'none' })
  tokenPopupRef.value?.close()
}

const onLogout = () => {
  uni.showModal({
    title: '退出登录',
    content: '清除本机保存的权限后，需要重新输入口令才能使用功能。确定退出吗？',
    success: (res) => {
      if (!res.confirm) return
      resetRole()
      uni.showToast({ title: '已退出', icon: 'none' })
    },
  })
}

/* ===== APK 版本更新 ===== */
const onCheckApkUpdate = () => {
  // #ifndef APP-PLUS
  uni.showToast({ title: '请在 App 中检查更新', icon: 'none' })
  return
  // #endif
  if (checkingApkUpdate) return
  checkingApkUpdate = true
  uni.showLoading({ title: '正在检查更新', mask: true })
  checkApkUpdate()
    .then(({ hasUpdate, info }) => {
      uni.hideLoading()
      if (!info) {
        uni.showToast({ title: '仓库中暂未发布 APK 版本', icon: 'none' })
        return
      }
      if (!hasUpdate) {
        uni.showToast({ title: `已是最新版本 v${appVersionName.value}`, icon: 'none' })
        return
      }
      const lines: string[] = []
      if (info.apkDesc) lines.push(String(info.apkDesc))
      if (info.size) lines.push(`安装包大小：${fmtBytes(Number(info.size))}`)
      lines.push('是否下载并安装？')
      uni.showModal({
        title: `发现新版本 v${info.versionName || ''}`,
        content: lines.join('\n'),
        confirmText: '立即更新',
        cancelText: '暂不更新',
        success: (res) => {
          if (!res.confirm || !info.apkPath) return
          downloadVersion(buildApkDownloadUrl(String(info.apkPath)))
        },
      })
    })
    .catch((e: any) => {
      uni.hideLoading()
      console.error('检查 APK 更新失败', e)
      uni.showToast({ title: e?.message || '检查更新失败', icon: 'none' })
    })
    .finally(() => {
      checkingApkUpdate = false
    })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: calc(100vh - 140rpx);
  background: $color-bg;
  box-sizing: border-box;
  padding-top: $commonPadding;
  padding-bottom: calc($commonPadding * 5);
}

.content {
  padding: $smallPadding $commonPadding 0;
}

.kv-card {
  background: $color-surface;
  border-radius: $smallRadius;
  box-shadow: $card-shadow;
  overflow: hidden;
}

.kv-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 104rpx;
  padding: 0 24rpx;
  border-bottom: 1rpx solid $color-border;
  box-sizing: border-box;

  &:last-child {
    border-bottom: none;
  }

  &:active {
    background: $color-bg;
  }

  &__label {
    font-size: 28rpx;
    color: $text-title;
  }

  &__right {
    display: flex;
    align-items: center;
    gap: 10rpx;
    min-width: 0;
  }

  &__value {
    font-size: 25rpx;
    color: $text-secondary;
    max-width: 360rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__theme {
    width: 32rpx;
    height: 32rpx;
    border-radius: 50%;
    flex-shrink: 0;
  }

  &__arrow {
    font-size: 26rpx;
    color: $text-weak;
    flex-shrink: 0;
  }

  &--danger {
    .kv-item__label {
      color: #e5484d;
    }
  }
}

.hint {
  margin-top: 24rpx;
  font-size: 22rpx;
  color: $text-muted;
  line-height: 1.6;
  padding: 0 $smallPadding;
}

.popup-body {
  padding: 8rpx 0 20rpx;
}

.field {
  position: relative;
  display: flex;
  align-items: center;
  height: 88rpx;
  padding: 0 $smallPadding;
  box-sizing: border-box;
  background: $color-bg;
  border: 1rpx solid $color-border;
  border-radius: $smallRadius;

  &__input {
    flex: 1;
    height: 100%;
    font-size: 28rpx;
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
    flex-shrink: 0;
    margin-left: 10rpx;
    border-radius: 50%;
    background: $color-border;

    .iconfont {
      font-size: 24rpx;
      color: $text-muted;
    }
  }
}

.tips {
  margin-top: 20rpx;
  padding: $smallPadding;
  border-radius: $smallRadius;
  background: $color-surface-soft;
  font-size: 23rpx;
  color: $text-secondary;
  line-height: 1.6;
}

/* 主题预设 */
.theme-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.theme-card {
  width: calc(50% - 8rpx);
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 14rpx 16rpx;
  box-sizing: border-box;
  border: 2rpx solid $color-border;
  border-radius: $smallRadius;
  background: $color-bg;

  &--active {
    border-color: $theme-color;
    background: $theme-soft;
  }

  &__swatch {
    width: 64rpx;
    height: 64rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  &__check {
    font-size: 28rpx;
    font-weight: 700;
    color: #ffffff;
    text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.18);
  }

  &__name {
    font-size: 27rpx;
    font-weight: 500;
    color: $text-title;
  }
}

/* 自动切换天数 */
.auto-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
}

.auto-item {
  width: calc(25% - 11rpx);
  height: 76rpx;
  line-height: 76rpx;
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

/* 缓存信息 */
.cache-block {
  padding: 16rpx 0;
  border-top: 1rpx solid $color-border;

  &:first-of-type {
    padding-top: 0;
    border-top: 0;
  }

  &__head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: 8rpx;
  }

  &__label {
    font-size: 27rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__total {
    font-size: 24rpx;
    color: $text-secondary;
  }
}

.cache-list {
  margin-top: 4rpx;
}

.cache-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 54rpx;

  &__name {
    font-size: 24rpx;
    color: $text-secondary;
  }

  &__size {
    font-size: 24rpx;
    color: $text-muted;
    font-variant-numeric: tabular-nums;
  }
}
</style>
