<template>
  <view
    class="page"
    :class="{ 'page--active': pageActive }"
    :style="[{ paddingTop: statusBarHeight + 'px' }, themeVarsRef]"
  >
    <!-- 流动渐变背景 -->
    <view class="page__bg" />

    <!-- 顶部：渐变背景 + 气泡装饰 -->
    <view class="hero">
      <view class="hero__glow" />
      <view class="hero__bubble hero__bubble--1" />
      <view class="hero__bubble hero__bubble--2" />
      <view class="hero__bubble hero__bubble--3" />
      <view class="hero__inner">
        <view class="hero__text">
          <text class="hero__title">功能</text>
          <text class="hero__sub">记录每一步成长的足迹</text>
        </view>
        <view class="hero__avatar">
          <text class="iconfont icon-keaide" />
        </view>
      </view>
    </view>

    <!-- 无权限时：直接在页面配置权限口令 -->
    <view v-if="roleRef === 'none'" class="perm-card">
      <view class="perm-card__head">
        <view class="perm-card__icon">
          <text class="iconfont icon-suo" />
        </view>
        <view class="perm-card__meta">
          <text class="perm-card__title">开启应用权限</text>
          <text class="perm-card__desc">当前尚未开放功能，请输入权限口令以继续使用</text>
        </view>
      </view>
      <view class="perm-card__field">
        <input
          v-model="permCode"
          class="perm-card__input"
          placeholder="请输入权限口令"
          placeholder-class="perm-card__ph"
          maxlength="16"
          confirm-type="done"
          @confirm="onPermConfirm"
        />
        <view v-if="permCode" class="perm-card__clear" @click="permCode = ''">
          <text class="iconfont icon-guanbi" />
        </view>
      </view>
      <text class="perm-card__hint">输入一次后保存在本设备，重启无需重新输入；请向管理员获取。</text>
      <view class="perm-card__submit" @click="onPermConfirm">确认并进入</view>
    </view>

    <!-- 功能列表：常用功能用列表，非主要功能用九宫格 -->
    <view v-for="group in groups" :key="group.title" class="section">
      <view class="section__head">
        <text class="section__title">{{ group.title }}</text>
      </view>

      <!-- 列表布局：常用功能，左图标/中标题描述/右快捷新增 -->
      <view v-if="group.layout !== 'grid'" class="items">
        <view
          v-for="(tile, tileIndex) in group.items"
          :key="tile.key"
          class="item"
          :style="{ animationDelay: tileIndex * 0.09 + 0.12 + 's' }"
          @click="tile.action"
        >
          <view class="item__icon" :style="{ background: tile.iconBg }">
            <text
              class="iconfont"
              :class="tile.icon"
              :style="{ color: tile.iconColor, animationDelay: 0.18 + tileIndex * 0.08 + 's' }"
            />
          </view>
          <view class="item__info">
            <text class="item__title">{{ tile.title }}</text>
            <text class="item__desc">{{ tile.desc }}</text>
          </view>
          <block v-if="tile.showPlus">
            <view class="item__divider" />
            <text class="item__plus" @click.stop="tile.plusAction">+</text>
          </block>
        </view>
      </view>

      <!-- 九宫格布局：非主要功能，上图标/下标题描述 -->
      <view v-else class="grid">
        <view
          v-for="(tile, tileIndex) in group.items"
          :key="tile.key"
          class="grid__item"
          :style="{ animationDelay: tileIndex * 0.07 + 0.12 + 's' }"
          @click="tile.action"
        >
          <view class="grid__icon" :style="{ background: tile.iconBg }">
            <text
              class="iconfont"
              :class="tile.icon"
              :style="{ color: tile.iconColor, animationDelay: 0.18 + tileIndex * 0.08 + 's' }"
            />
          </view>
          <text class="grid__title">{{ tile.title }}</text>
          <text class="grid__desc">{{ tile.desc }}</text>
        </view>
      </view>
    </view>

    <!-- 打卡快捷面板 -->
    <common-popup ref="checkinPopupRef" title="快速打卡" height="82vh">
      <view class="checkin-panel">
        <view class="checkin-panel__head">
          <text class="checkin-panel__date">{{ todayTitle }}</text>
          <text class="checkin-panel__hint">长按选项可删除</text>
        </view>

        <view class="checkin-options">
          <view
            v-for="option in options"
            :key="option.id"
            class="checkin-option"
            :class="{ 'checkin-option--on': isChecked(option.id) }"
            :style="checkinOptionStyle(option)"
            @click="toggleCheckinOption(option)"
            @longpress="deleteCheckinOption(option)"
          >
            <text class="iconfont checkin-option__icon" :class="option.icon" :style="{ color: option.color }" />
            <text class="checkin-option__name">{{ option.name }}</text>
            <text class="checkin-option__check">{{ isChecked(option.id) ? '✓' : '' }}</text>
          </view>
          <view class="checkin-option checkin-option--add" @click="showAddOptionForm = true">＋ 新增选项</view>
        </view>

        <!-- 面板内新增选项 -->
        <view v-if="showAddOptionForm" class="inline-add">
          <input v-model="newOptionName" class="inline-add__input" placeholder="例如：熬夜、刷短视频" maxlength="12" />
          <view class="inline-add__icons">
            <view
              v-for="icon in iconOptions"
              :key="icon"
              class="inline-add__icon"
              :class="{ 'inline-add__icon--active': icon === newOptionIcon }"
              @click="newOptionIcon = icon"
            >
              <text class="iconfont" :class="icon" />
            </view>
          </view>
          <view class="inline-add__actions">
            <text class="inline-add__cancel" @click="showAddOptionForm = false">取消</text>
            <text class="inline-add__confirm" @click="submitNewOption">添加</text>
          </view>
        </view>

        <view class="checkin-btn" :class="{ 'checkin-btn--done': dayChecked }" @click="toggleDayCheckin">
          {{ dayChecked ? '已打卡 · 点击取消' : '打卡' }}
        </view>

        <textarea
          v-model="noteDraft"
          class="checkin-note"
          placeholder="添加备注..."
          maxlength="100"
          auto-height
          @blur="saveNote"
        />
      </view>
    </common-popup>

    <view class="footer">willpower · v{{ appVersionName }} · wgt-{{ appJson.wgtVersion }}</view>
  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getDateTitle, getMonthKey, getStatusBarHeight, getThemeConfig, getToday, getWeekdayText } from '@/shared'
import {
  addOption,
  getMonthDayMarks,
  getMonthRecords,
  getOptions,
  removeOption,
  setDayChecked,
  setDayNote,
  toggleRecord,
  type CheckOption,
  type DayMark,
} from '@/shared/db'
import { roleRef, setAccessByCode } from '@/shared/permission'
import appJson from '@/manifest.json'
import { getLocalApkVersionName } from '@/shared/utils/apkUpdate'

const statusBarHeight = getStatusBarHeight()
const appVersionName = ref(getLocalApkVersionName())

// 每次进入功能页重新触发入场与图标动效
const pageActive = ref(false)
onShow(() => {
  appVersionName.value = getLocalApkVersionName()
  pageActive.value = false
  setTimeout(() => {
    pageActive.value = true
  }, 40)
})

// ===== 无权限时的口令配置（直接展示在主页） =====
const permCode = ref('')

const onPermConfirm = () => {
  if (!permCode.value.trim()) {
    uni.showToast({ title: '请输入权限口令', icon: 'none' })
    return
  }
  const result = setAccessByCode(permCode.value)
  if (!result.ok) {
    uni.showToast({ title: result.message, icon: 'none' })
    permCode.value = ''
    return
  }
  permCode.value = ''
  uni.showToast({ title: result.message, icon: 'success' })
}

const goCheckin = () => {
  uni.navigateTo({ url: '/pages/index/index' })
}

const goStats = () => {
  uni.navigateTo({ url: '/pages/stats/index' })
}

const goFitnessStats = () => {
  uni.navigateTo({ url: '/pages/history/stats/index' })
}

const goBody = () => {
  uni.navigateTo({ url: '/pages/body/index' })
}

const goMeter = () => {
  uni.navigateTo({ url: '/pages/meter/index' })
}

const goMeterStats = () => {
  uni.navigateTo({ url: '/pages/meter/stats/index' })
}

const goBackup = () => {
  uni.navigateTo({ url: '/pages/backup/index' })
}

const goWeather = () => {
  uni.navigateTo({ url: '/pages/weather/index' })
}



const goSettings = () => {
  uni.navigateTo({ url: '/pages/settings/index' })
}

const goExercise = () => {
  uni.navigateTo({ url: '/pages/exercise/index' })
}

const goHistory = () => {
  uni.navigateTo({ url: '/pages/history/index' })
}

const goTemplate = () => {
  uni.navigateTo({ url: '/pages/template/index' })
}

// ===== 打卡快捷面板 =====
const checkinPopupRef = ref<any>(null)
const today = getToday()
const month = getMonthKey(new Date())
const todayTitle = computed(() => `${getDateTitle(today)} ${getWeekdayText(today)}`)

const options = ref<CheckOption[]>([])
const dayRecords = ref<number[]>([])
const marks = ref<Record<string, DayMark>>({})
const dayChecked = ref(false)
const noteDraft = ref('')

const loadCheckin = async () => {
  try {
    const [opts, recs, mks] = await Promise.all([getOptions(), getMonthRecords(month), getMonthDayMarks(month)])
    options.value = opts
    dayRecords.value = recs[today] || []
    marks.value = mks
    dayChecked.value = !!mks[today]?.checked
    noteDraft.value = mks[today]?.note || ''
  } catch (e) {
    console.error('load checkin error:', e)
  }
}

const quickAddCheckin = async () => {
  await loadCheckin()
  checkinPopupRef.value?.open()
}

const isChecked = (optionId: number) => dayRecords.value.includes(optionId)

const hexToRgba = (hex: string, alpha: number) => {
  const value = hex.replace('#', '')
  const red = parseInt(value.slice(0, 2), 16)
  const green = parseInt(value.slice(2, 4), 16)
  const blue = parseInt(value.slice(4, 6), 16)
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`
}

const checkinOptionStyle = (option: CheckOption) => {
  if (!isChecked(option.id)) return {}
  return { borderColor: option.color, backgroundColor: hexToRgba(option.color, 0.1) }
}

const toggleCheckinOption = async (option: CheckOption) => {
  const next = dayRecords.value.includes(option.id)
    ? dayRecords.value.filter((id) => id !== option.id)
    : [...dayRecords.value, option.id]
  dayRecords.value = next
  try {
    await toggleRecord(today, option.id)
  } catch (e) {
    console.error('toggle record error:', e)
    uni.showToast({ title: '保存失败，请重试', icon: 'none' })
    await loadCheckin()
  }
}

const toggleDayCheckin = async () => {
  const checked = !dayChecked.value
  dayChecked.value = checked
  try {
    await setDayChecked(today, checked)
    uni.showToast({ title: checked ? '打卡成功' : '已取消打卡', icon: 'success' })
  } catch (e) {
    console.error('set day checked error:', e)
    uni.showToast({ title: '保存失败，请重试', icon: 'none' })
    await loadCheckin()
  }
}

const saveNote = async () => {
  const note = noteDraft.value.trim()
  if (note === (marks.value[today]?.note || '')) return
  try {
    await setDayNote(today, note)
  } catch (e) {
    console.error('save note error:', e)
    uni.showToast({ title: '备注保存失败', icon: 'none' })
  }
}

// 面板内新增选项
const showAddOptionForm = ref(false)
const newOptionName = ref('')
const newOptionIcon = ref('icon-keaide')
const iconOptions = ['icon-keaide', 'icon-wo', 'icon-jilu', 'icon-yundong-', 'icon-zhijin']
const theme = getThemeConfig()
const palette = [theme.primary, theme.secondary, theme.accent, theme.gradientStart, theme.gradientEnd]

const submitNewOption = async () => {
  const name = newOptionName.value.trim()
  if (!name) {
    uni.showToast({ title: '请输入选项名称', icon: 'none' })
    return
  }
  if (options.value.some((option) => option.name === name)) {
    uni.showToast({ title: '选项已存在', icon: 'none' })
    return
  }
  try {
    await addOption(name, palette[options.value.length % palette.length], newOptionIcon.value)
    showAddOptionForm.value = false
    newOptionName.value = ''
    await loadCheckin()
  } catch (e) {
    console.error('add option error:', e)
    uni.showToast({ title: '添加失败，请重试', icon: 'none' })
  }
}

const deleteCheckinOption = (option: CheckOption) => {
  uni.showModal({
    title: '删除选项',
    content: `确定删除「${option.name}」吗？关联记录会一并删除`,
    success: async (res) => {
      if (!res.confirm) return
      try {
        await removeOption(option.id)
        await loadCheckin()
      } catch (e) {
        console.error('delete option error:', e)
        uni.showToast({ title: '删除失败，请重试', icon: 'none' })
      }
    },
  })
}

// 抄电表快捷新增
const goMeterAdd = () => {
  uni.navigateTo({ url: '/pages/meter/add/index' })
}

// 笔记
const goMemo = () => {
  uni.navigateTo({ url: '/pages/memo/index' })
}

const goMemoAdd = () => {
  uni.navigateTo({ url: '/pages/memo/edit/index' })
}

const allGroups = [
  {
    title: '常用功能',
    layout: 'list',
    items: [
      {
        key: 'checkin',
        title: '意志力打卡',
        desc: '记录每一次自律与坚持',
        icon: 'icon-jilu',
        iconBg: 'var(--theme-soft)',
        iconColor: 'var(--theme-color)',
        action: goCheckin,
        plusAction: quickAddCheckin,
        showPlus: true,
      },
      {
        key: 'meter',
        title: '抄电表',
        desc: '房间读数与月度用量',
        icon: 'icon-iconfontchangemeter-copy',
        iconBg: 'var(--theme-soft)',
        iconColor: 'var(--theme-color)',
        action: goMeter,
        plusAction: goMeterAdd,
        showPlus: true,
      },
      {
        key: 'memo',
        title: '笔记',
        desc: '随手记录流水与备忘',
        icon: 'icon-jilu',
        iconBg: 'var(--theme-soft)',
        iconColor: 'var(--theme-color)',
        action: goMemo,
        plusAction: goMemoAdd,
        showPlus: true,
      },
      {
        key: 'weather',
        title: '天气预报',
        desc: '白云 15 天预报与 40 天趋势',
        icon: 'icon-tianqi',
        iconBg: 'var(--theme-soft)',
        iconColor: 'var(--theme-color)',
        action: goWeather,
        plusAction: goWeather,
        showPlus: false,
      },
    ],
  },
  {
    title: '数据管理',
    layout: 'grid',
    items: [
      {
        key: 'stats',
        title: '打卡统计',
        desc: '意志力打卡的统计报表',
        icon: 'icon-tongji',
        iconBg: 'var(--color-secondary-soft)',
        iconColor: 'var(--color-secondary)',
        action: goStats,
        plusAction: goStats,
        showPlus: false,
      },
      {
        key: 'meterStats',
        title: '抄电表统计',
        desc: '房间用量与月度趋势',
        icon: 'icon-riqi',
        iconBg: 'var(--color-secondary-soft)',
        iconColor: 'var(--color-secondary)',
        action: goMeterStats,
        plusAction: goMeterStats,
        showPlus: false,
      },
      {
        key: 'exercise',
        title: '动作库',
        desc: '按部位浏览训练动作',
        icon: 'icon-yundong-',
        iconBg: 'var(--color-secondary-soft)',
        iconColor: 'var(--color-secondary)',
        action: goExercise,
        plusAction: goExercise,
        showPlus: false,
      },
      {
        key: 'history',
        title: '健身历史',
        desc: '按天回看训练记录',
        icon: 'icon-jilu',
        iconBg: 'var(--theme-accent-soft)',
        iconColor: 'var(--color-accent)',
        action: goHistory,
        plusAction: goHistory,
        showPlus: false,
      },
      {
        key: 'fitnessStats',
        title: '健身统计',
        desc: '训练趋势与肌群分布',
        icon: 'icon-tongji',
        iconBg: 'var(--theme-accent-soft)',
        iconColor: 'var(--color-accent)',
        action: goFitnessStats,
        plusAction: goFitnessStats,
        showPlus: false,
      },
      {
        key: 'body',
        title: '身体数据',
        desc: '体重围度变化趋势',
        icon: 'icon-jilu',
        iconBg: 'var(--theme-soft)',
        iconColor: 'var(--theme-color)',
        action: goBody,
        plusAction: goBody,
        showPlus: false,
      },
      {
        key: 'template',
        title: '训练模板',
        desc: '套用模板开始一次训练',
        icon: 'icon-fuzhi',
        iconBg: 'var(--theme-soft)',
        iconColor: 'var(--theme-color)',
        action: goTemplate,
        plusAction: goTemplate,
        showPlus: false,
      },
    ],
  },
  {
    title: '系统设置',
    layout: 'grid',
    items: [
      {
        key: 'backup',
        title: '数据备份',
        desc: '云端同步与恢复',
        icon: 'icon-beifenjiezhijieyongshenqing',
        iconBg: 'var(--theme-accent-soft)',
        iconColor: 'var(--color-accent)',
        action: goBackup,
        plusAction: goBackup,
        showPlus: false,
      },
      {
        key: 'settings',
        title: '设置',
        desc: '权限口令与功能范围',
        icon: 'icon-shezhi',
        iconBg: 'var(--theme-accent-soft)',
        iconColor: 'var(--color-accent)',
        action: goSettings,
        plusAction: goSettings,
        showPlus: false,
      },
    ],
  },
]

// 受限权限仅保留抄电表相关功能与设置入口
const METER_ALLOWED_KEYS = ['meter', 'meterStats', 'settings']
const NONE_ALLOWED_KEYS = ['settings']
const groups = computed(() => {
  const role = roleRef.value
  if (role === 'all') return allGroups
  const allowed = role === 'meter' ? METER_ALLOWED_KEYS : NONE_ALLOWED_KEYS
  return allGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item: any) => allowed.includes(item.key)),
    }))
    .filter((group) => group.items.length > 0)
})
</script>

<style lang="scss" scoped>
.page {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background: linear-gradient(180deg, $theme-soft 0%, $color-surface-soft 16%, $color-bg 34%, $color-surface 50%);
  padding-bottom: calc($commonPadding * 2 + $smallPadding);
  box-sizing: border-box;

  // 极光背景层：静态多色柔光，onShow 时一次性扩散淡入
  &__bg {
    position: absolute;
    top: -35%;
    left: -35%;
    right: -35%;
    bottom: 0;
    z-index: 0;
    pointer-events: none;
    opacity: 0;
    background: radial-gradient(
        circle at 22% 14%,
        rgba(var(--color-primary-rgb, 47, 142, 242), 0.3) 0%,
        rgba(var(--color-primary-rgb, 47, 142, 242), 0) 46%
      ),
      radial-gradient(
        circle at 82% 10%,
        rgba(var(--color-secondary-rgb, 91, 124, 245), 0.26) 0%,
        rgba(var(--color-secondary-rgb, 91, 124, 245), 0) 44%
      ),
      radial-gradient(
        circle at 70% 42%,
        rgba(var(--color-accent-rgb, 255, 159, 67), 0.16) 0%,
        rgba(var(--color-accent-rgb, 255, 159, 67), 0) 38%
      ),
      radial-gradient(
        circle at 12% 50%,
        rgba(var(--color-secondary-rgb, 91, 124, 245), 0.16) 0%,
        rgba(var(--color-secondary-rgb, 91, 124, 245), 0) 36%
      );
    will-change: transform, opacity;
  }

  &--active &__bg {
    animation: bg-bloom 1.1s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  &--active .section__head {
    animation: fade-in 0.5s ease both;
  }
}

.hero {
  position: relative;
  z-index: 1;
  height: 160rpx;
  overflow: hidden;

  &__glow {
    position: absolute;
    top: -160rpx;
    left: -100rpx;
    width: 460rpx;
    height: 460rpx;
    background: radial-gradient(
      circle,
      rgba(var(--color-primary-rgb, 47, 142, 242), 0.28) 0%,
      rgba(var(--color-surface-rgb, 255, 255, 255), 0) 70%
    );
    opacity: 0;
  }

  &__bubble {
    position: absolute;
    background: rgba(var(--color-surface-rgb, 255, 255, 255), 0.85);
    box-shadow: 0 6rpx 20rpx rgba(var(--color-primary-rgb, 47, 142, 242), 0.12);
    border-radius: 50%;
    opacity: 0;
    will-change: transform;
  }

  &__bubble--1 {
    width: 220rpx;
    height: 220rpx;
    top: -90rpx;
    right: -50rpx;
  }

  &__bubble--2 {
    width: 100rpx;
    height: 100rpx;
    top: 70rpx;
    right: 190rpx;
  }

  &__bubble--3 {
    width: 50rpx;
    height: 50rpx;
    top: 30rpx;
    left: 240rpx;
  }

  &__inner {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: $commonPadding;
  }

  &__title {
    display: block;
    font-size: 40rpx;
    font-weight: 500;
    color: $text-title;
  }

  &__sub {
    display: block;
    margin-top: 8rpx;
    font-size: 22rpx;
    color: $text-muted;
  }

  &__avatar {
    width: 100rpx;
    height: 100rpx;
    border-radius: 50%;
    background: rgba(var(--color-surface-rgb, 255, 255, 255), 0.7);
    border: 4rpx solid $color-surface;
    display: flex;
    align-items: center;
    justify-content: center;

    .iconfont {
      font-size: 56rpx;
      color: $theme-color;
    }
  }
}

.section {
  position: relative;
  z-index: 1;
  margin: 0 24rpx 24rpx;

  &__head {
    padding: $smallPadding;
  }

  &__title {
    font-size: 28rpx;
    font-weight: 500;
    color: $text-secondary;
  }
}

.items {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.item {
  display: flex;
  align-items: center;
  min-height: 148rpx;
  padding: $commonPadding;
  // 毛玻璃卡片：半透明 + 背景模糊（App 端自动降级为半透明白）
  background: rgba(var(--color-surface-rgb, 255, 255, 255), 0.72);
  border: 1rpx solid rgba(var(--color-surface-rgb, 255, 255, 255), 0.78);
  backdrop-filter: blur(20rpx);
  -webkit-backdrop-filter: blur(20rpx);
  border-radius: $smallRadius;
  box-sizing: border-box;
  box-shadow: 0 10rpx 30rpx rgba(var(--color-primary-rgb, 47, 142, 242), 0.1);
  opacity: 0;
  transform: translateY(40rpx) scale(0.94);

  &:active {
    opacity: 0.9;
  }

  &__icon {
    width: 80rpx;
    height: 80rpx;
    border-radius: $smallRadius;
    flex-shrink: 0;
    margin-right: 24rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    .iconfont {
      font-size: 44rpx;
      line-height: 1;
    }
  }

  &__info {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  &__title {
    font-size: 32rpx;
    font-weight: 500;
    color: $text-title;
  }

  &__desc {
    margin-top: 8rpx;
    font-size: 24rpx;
    color: $text-muted;
  }

  &__divider {
    width: 1rpx;
    height: 44rpx;
    margin-left: 16rpx;
    background: $color-border;
  }

  &__plus {
    margin-left: 16rpx;
    padding: $smallPadding;
    font-size: 52rpx;
    font-weight: 300;
    line-height: 1;
    color: $color-accent;
  }
}

// ===== 九宫格：非主要功能，3 列卡片 =====
.grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;

  &__item {
    width: calc((100% - 32rpx) / 3);
    min-height: 138rpx;
    padding: $smallPadding;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: rgba(var(--color-surface-rgb, 255, 255, 255), 0.72);
    border: 1rpx solid rgba(var(--color-surface-rgb, 255, 255, 255), 0.78);
    border-radius: $smallRadius;
    box-sizing: border-box;
    box-shadow: 0 8rpx 24rpx rgba(var(--color-primary-rgb, 47, 142, 242), 0.1);
    opacity: 0;
    transform: translateY(40rpx) scale(0.94);

    &:active {
      opacity: 0.9;
    }
  }

  &__icon {
    width: 52rpx;
    height: 52rpx;
    border-radius: $smallRadius;
    display: flex;
    align-items: center;
    justify-content: center;

    .iconfont {
      font-size: 30rpx;
      line-height: 1;
    }
  }

  &__title {
    margin-top: 10rpx;
    font-size: 22rpx;
    font-weight: 500;
    color: $text-title;
    text-align: center;
  }

  &__desc {
    margin-top: 4rpx;
    font-size: 17rpx;
    color: $text-muted;
    text-align: center;
    line-height: 1.3;
  }
}

// ===== onShow 一次性夸张入场（播完即停，不再循环） =====
.page--active .hero__glow {
  animation: glow-bloom 1.2s ease-out 0.05s both;
}

.page--active .hero__bubble--1 {
  animation: bubble-pop 0.85s cubic-bezier(0.34, 1.56, 0.64, 1) 0.05s both;
}

.page--active .hero__bubble--2 {
  animation: bubble-pop-soft 0.85s cubic-bezier(0.34, 1.56, 0.64, 1) 0.16s both;
}

.page--active .hero__bubble--3 {
  animation: bubble-pop-soft 0.85s cubic-bezier(0.34, 1.56, 0.64, 1) 0.26s both;
}

.page--active .hero__inner {
  animation: hero-drop 0.9s cubic-bezier(0.34, 1.56, 0.64, 1) 0.12s both;
}

.page--active .item,
.page--active .grid__item {
  animation: card-pop 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

// 图标入场后定格，不再呼吸
.page--active .item__icon .iconfont,
.page--active .grid__icon .iconfont {
  animation: icon-pop 0.85s cubic-bezier(0.34, 1.56, 0.64, 1) 0.12s both;
}

.checkin-panel {
  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24rpx;
  }

  &__date {
    font-size: 30rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__hint {
    font-size: 22rpx;
    color: $text-weak;
  }
}

.checkin-options {
  display: flex;
  flex-wrap: wrap;
}

.checkin-option {
  width: calc(50% - 8rpx);
  margin-bottom: 16rpx;
  display: flex;
  align-items: center;
  padding: $commonPadding $smallPadding;
  border-radius: $smallRadius;
  border: 2rpx solid $color-border;
  background: $color-surface-soft;
  box-sizing: border-box;

  &:nth-child(odd) {
    margin-right: 16rpx;
  }

  &__icon {
    margin-right: 12rpx;
    font-size: 32rpx;
  }

  &__name {
    flex: 1;
    font-size: 26rpx;
    color: $text-body;
  }

  &__check {
    width: 28rpx;
    text-align: right;
    font-size: 26rpx;
    font-weight: 700;
    color: $theme-color;
  }

  &--on &__name {
    font-weight: 600;
  }

  &--add {
    justify-content: center;
    border-style: dashed;
    background: $color-surface;
    color: $text-muted;
    font-size: 26rpx;
  }
}

.inline-add {
  padding: $smallPadding;
  margin-bottom: 16rpx;
  border-radius: $smallRadius;
  background: $color-bg;

  &__input {
    height: 76rpx;
    padding: 0 $smallPadding;
    border-radius: $smallRadius;
    background: $color-surface;
    font-size: 28rpx;
    color: $text-title;
  }

  &__icons {
    display: flex;
    align-items: center;
    margin-top: 20rpx;
  }

  &__icon {
    width: 64rpx;
    height: 64rpx;
    margin-right: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: $smallRadius;
    border: 2rpx solid $color-border;
    background: $color-surface;
    color: $text-secondary;
    font-size: 34rpx;
    box-sizing: border-box;

    &--active {
      border-color: $theme-color;
      color: $theme-color;
      background: rgba(var(--theme-color-rgb), 0.08);
    }
  }

  &__actions {
    display: flex;
    justify-content: flex-end;
    margin-top: 20rpx;
  }

  &__cancel {
    padding: $smallPadding $commonPadding;
    font-size: 26rpx;
    color: $text-muted;
  }

  &__confirm {
    margin-left: 16rpx;
    padding: $smallPadding $commonPadding;
    border-radius: 999rpx;
    background: $theme-color;
    font-size: 26rpx;
    color: #ffffff;
  }
}

.checkin-btn {
  margin-top: 8rpx;
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  border-radius: $smallRadius;
  background: $theme-gradient;
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 600;
  box-shadow: 0 10rpx 20rpx rgba(var(--theme-color-rgb), 0.2);

  &--done {
    background: $success-color;
    box-shadow: 0 10rpx 20rpx rgba(16, 172, 132, 0.2);
  }
}

.checkin-note {
  width: 100%;
  min-height: 80rpx;
  margin-top: 20rpx;
  padding: $smallPadding $commonPadding;
  border-radius: $smallRadius;
  background: $color-surface-soft;
  font-size: 26rpx;
  line-height: 40rpx;
  color: $text-body;
  box-sizing: border-box;
}

.footer {
  text-align: center;
  font-size: 22rpx;
  color: $text-weak;
  margin-top: 40rpx;
}

// ===== 无权限时的口令配置卡片（直接展示在主页） =====
.perm-card {
  position: relative;
  z-index: 1;
  margin: 0 24rpx 24rpx;
  padding: $commonPadding;
  border-radius: $smallRadius;
  background: rgba(var(--color-surface-rgb, 255, 255, 255), 0.82);
  border: 1rpx solid rgba(var(--color-surface-rgb, 255, 255, 255), 0.9);
  box-shadow: 0 12rpx 32rpx rgba(var(--color-primary-rgb, 47, 142, 242), 0.12);
  box-sizing: border-box;

  &__head {
    display: flex;
    align-items: center;
    margin-bottom: 28rpx;
  }

  &__icon {
    width: 88rpx;
    height: 88rpx;
    border-radius: $smallRadius;
    display: flex;
    align-items: center;
    justify-content: center;
    background: $theme-soft;
    border: 1rpx solid $theme-line;
    flex-shrink: 0;
    margin-right: 20rpx;

    .iconfont {
      font-size: 44rpx;
      color: $theme-color;
    }
  }

  &__meta {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 8rpx;
  }

  &__title {
    font-size: 30rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__desc {
    font-size: 22rpx;
    color: $text-secondary;
    line-height: 1.5;
  }

  &__field {
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
    height: 92rpx;
    padding: 0 $commonPadding;
    box-sizing: border-box;
    background: $color-bg;
    border: 1rpx solid $color-border;
    border-radius: $smallRadius;
  }

  &__input {
    flex: 1;
    height: 100%;
    font-size: 30rpx;
    color: $text-title;
  }

  &__ph {
    color: $text-weak;
  }

  &__clear {
    width: 44rpx;
    height: 44rpx;
    line-height: 44rpx;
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

  &__hint {
    display: block;
    margin-top: 18rpx;
    font-size: 22rpx;
    color: $text-muted;
    line-height: 1.6;
  }

  &__submit {
    height: 88rpx;
    line-height: 88rpx;
    text-align: center;
    border-radius: $smallRadius;
    background: $theme-gradient;
    color: #ffffff;
    font-size: 30rpx;
    font-weight: 600;
    margin-top: 24rpx;
    box-shadow: 0 10rpx 20rpx rgba(var(--theme-color-rgb), 0.2);
  }
}

// ===== onShow 一次性入场动画（均不循环） =====

// 背景扩散淡入
@keyframes bg-bloom {
  0% {
    opacity: 0;
    transform: scale(0.86);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

// 光斑放大淡入
@keyframes glow-bloom {
  0% {
    opacity: 0;
    transform: scale(0.4);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

// 气泡弹出（过冲回弹后定格）
@keyframes bubble-pop {
  0% {
    opacity: 0;
    transform: scale(0.3) translateY(40rpx);
  }
  100% {
    opacity: 0.85;
    transform: scale(1) translateY(0);
  }
}

// 小气泡弹出（定格更淡）
@keyframes bubble-pop-soft {
  0% {
    opacity: 0;
    transform: scale(0.3) translateY(30rpx);
  }
  100% {
    opacity: 0.4;
    transform: scale(1) translateY(0);
  }
}

// 头图标题+头像整体落下
@keyframes hero-drop {
  0% {
    opacity: 0;
    transform: translateY(-40rpx);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

// 卡片弹入（放大过冲回弹）
@keyframes card-pop {
  0% {
    opacity: 0;
    transform: translateY(40rpx) scale(0.94);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

// 图标旋转弹入
@keyframes icon-pop {
  0% {
    transform: scale(0.2) rotate(-45deg);
  }
  100% {
    transform: scale(1) rotate(0deg);
  }
}

// 分组标题淡入
@keyframes fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>
