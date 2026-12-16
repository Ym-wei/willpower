<template>
  <view class="page" :class="{ 'page--active': pageActive }" :style="{ paddingTop: statusBarHeight + 'px' }">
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

    <!-- 功能列表：分组 + 左图标/中标题描述/右快捷新增 -->
    <view v-for="group in groups" :key="group.title" class="section">
      <view class="section__head">
        <text class="section__title">{{ group.title }}</text>
      </view>
      <view class="items">
        <view
          v-for="(tile, tileIndex) in group.items"
          :key="tile.key"
          class="item"
          :style="{ animationDelay: (tileIndex * 0.09 + 0.12) + 's' }"
          @click="tile.action"
        >
          <view class="item__icon" :style="{ background: tile.iconBg }">
            <text
              class="iconfont"
              :class="tile.icon"
              :style="{ color: tile.iconColor, animationDelay: (0.18 + tileIndex * 0.08) + 's' }"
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
          <input
            v-model="newOptionName"
            class="inline-add__input"
            placeholder="例如：熬夜、刷短视频"
            maxlength="12"
          />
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

        <view
          class="checkin-btn"
          :class="{ 'checkin-btn--done': dayChecked }"
          @click="toggleDayCheckin"
        >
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

    <view class="footer">willpower · v{{ appJson.versionName }} · wgt-{{ appJson.wgtVersion }}</view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getDateTitle, getMonthKey, getStatusBarHeight, getToday, getWeekdayText } from '@/shared'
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
import appJson from '@/manifest.json'

const statusBarHeight = getStatusBarHeight()

// 每次进入功能页重新触发入场与图标动效
const pageActive = ref(false)
onShow(() => {
  pageActive.value = false
  setTimeout(() => {
    pageActive.value = true
  }, 40)
})

const goCheckin = () => {
  uni.navigateTo({ url: '/pages/index/index' })
}

const goStats = () => {
  uni.navigateTo({ url: '/pages/stats/index' })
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

const goSettings = () => {
  uni.showToast({ title: '设置页开发中', icon: 'none' })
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
    const [opts, recs, mks] = await Promise.all([
      getOptions(),
      getMonthRecords(month),
      getMonthDayMarks(month),
    ])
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
const palette = ['#ff5c58', '#ff9f43', '#f368e0', '#5f27cd', '#0abde3', '#10ac84', '#576574']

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

const groups = [
  {
    title: '常用功能',
    items: [
      {
        key: 'checkin',
        title: '意志力打卡',
        desc: '记录每一次自律与坚持',
        icon: 'icon-jilu',
        iconBg: '#eaf3ff',
        iconColor: '#4a90ff',
        action: goCheckin,
        plusAction: quickAddCheckin,
        showPlus: true,
      },
      {
        key: 'meter',
        title: '抄电表',
        desc: '房间读数与月度用量',
        icon: 'icon-iconfontchangemeter-copy',
        iconBg: '#fff5e8',
        iconColor: '#f59a23',
        action: goMeter,
        plusAction: goMeterAdd,
        showPlus: true,
      },
      {
        key: 'memo',
        title: '笔记',
        desc: '随手记录流水与备忘',
        icon: 'icon-jilu',
        iconBg: '#fff1f1',
        iconColor: '#ff5c58',
        action: goMemo,
        plusAction: goMemoAdd,
        showPlus: true,
      },
    ],
  },
  {
    title: '数据管理',
    items: [
      {
        key: 'stats',
        title: '统计报表',
        desc: '看见坚持的轨迹',
        icon: 'icon-tongji',
        iconBg: '#eafaf1',
        iconColor: '#2fb673',
        action: goStats,
        plusAction: goStats,
        showPlus: false,
      },
      {
        key: 'meterStats',
        title: '抄电表统计',
        desc: '房间用量与月度趋势',
        icon: 'icon-riqi',
        iconBg: '#e6f6f8',
        iconColor: '#12a5b8',
        action: goMeterStats,
        plusAction: goMeterStats,
        showPlus: false,
      },
      {
        key: 'backup',
        title: '数据备份',
        desc: '云端同步与恢复',
        icon: 'icon-beifenjiezhijieyongshenqing',
        iconBg: '#f2edff',
        iconColor: '#7c6cf0',
        action: goBackup,
        plusAction: goBackup,
        showPlus: false,
      },
    ],
  },
  // {
  //   title: '系统设置',
  //   items: [
  //     {
  //       key: 'settings',
  //       title: '设置',
  //       desc: '偏好与选项管理',
  //       icon: 'icon-shezhi',
  //       iconBg: '#eef1f5',
  //       iconColor: '#7a8799',
  //       action: goSettings,
  //       plusAction: goSettings,
  //       showPlus: false,
  //     },
  //   ],
  // },
]
</script>

<style lang="scss" scoped>
.page {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background: linear-gradient(180deg, #e9f2ff 0%, #f2f7ff 14%, #fafcff 30%, #ffffff 46%);
  padding-bottom: 64rpx;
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
    background:
      radial-gradient(circle at 22% 14%, rgba(170, 210, 255, 0.55) 0%, rgba(170, 210, 255, 0) 46%),
      radial-gradient(circle at 82% 10%, rgba(200, 185, 255, 0.45) 0%, rgba(200, 185, 255, 0) 44%),
      radial-gradient(circle at 70% 42%, rgba(160, 230, 225, 0.4) 0%, rgba(160, 230, 225, 0) 38%),
      radial-gradient(circle at 12% 50%, rgba(255, 210, 230, 0.35) 0%, rgba(255, 210, 230, 0) 36%);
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
    background: radial-gradient(circle, rgba(120, 175, 255, 0.32) 0%, rgba(255, 255, 255, 0) 70%);
    opacity: 0;
  }

  &__bubble {
    position: absolute;
    background: rgba(255, 255, 255, 0.85);
    box-shadow: 0 6rpx 20rpx rgba(90, 140, 220, 0.15);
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
    padding: 32rpx;
  }

  &__title {
    display: block;
    font-size: 40rpx;
    font-weight: 500;
    color: #2b3038;
  }

  &__sub {
    display: block;
    margin-top: 8rpx;
    font-size: 22rpx;
    color: #8a95a5;
  }

  &__avatar {
    width: 100rpx;
    height: 100rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.7);
    border: 4rpx solid #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;

    .iconfont {
      font-size: 56rpx;
      color: #8cc4ff;
    }
  }
}

.section {
  position: relative;
  z-index: 1;
  margin: 0 24rpx 24rpx;

  &__head {
    padding: 8rpx 8rpx 12rpx;
  }

  &__title {
    font-size: 28rpx;
    font-weight: 500;
    color: #5a6472;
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
  padding: 28rpx;
  // 毛玻璃卡片：半透明 + 背景模糊（App 端自动降级为半透明白）
  background: rgba(255, 255, 255, 0.72);
  border: 1rpx solid rgba(255, 255, 255, 0.78);
  backdrop-filter: blur(20rpx);
  -webkit-backdrop-filter: blur(20rpx);
  border-radius: 20rpx;
  box-sizing: border-box;
  box-shadow: 0 10rpx 30rpx rgba(86, 126, 196, 0.12);
  opacity: 0;
  transform: translateY(40rpx) scale(0.94);

  &:active {
    opacity: 0.9;
  }

  &__icon {
    width: 80rpx;
    height: 80rpx;
    border-radius: 22rpx;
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
    color: #2b3038;
  }

  &__desc {
    margin-top: 8rpx;
    font-size: 24rpx;
    color: #98a2b1;
  }

  &__divider {
    width: 1rpx;
    height: 44rpx;
    margin-left: 16rpx;
    background: rgba(150, 170, 200, 0.28);
  }

  &__plus {
    margin-left: 16rpx;
    padding: 8rpx 12rpx;
    font-size: 52rpx;
    font-weight: 300;
    line-height: 1;
    color: #ff8a8a;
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

.page--active .item {
  animation: card-pop 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

// 图标入场后定格，不再呼吸
.page--active .item__icon .iconfont {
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
    color: #1f2329;
  }

  &__hint {
    font-size: 22rpx;
    color: #c0c4cc;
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
  padding: 22rpx 20rpx;
  border-radius: 16rpx;
  border: 2rpx solid #eef1f5;
  background: #fafbfc;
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
    background: #ffffff;
    color: #9aa0a6;
    font-size: 26rpx;
  }
}

.inline-add {
  padding: 20rpx;
  margin-bottom: 16rpx;
  border-radius: 16rpx;
  background: #f5f6f8;

  &__input {
    height: 76rpx;
    padding: 0 20rpx;
    border-radius: 12rpx;
    background: #ffffff;
    font-size: 28rpx;
    color: #1f2329;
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
    border-radius: 14rpx;
    border: 2rpx solid #eef1f5;
    background: #ffffff;
    color: $text-secondary;
    font-size: 34rpx;
    box-sizing: border-box;

    &--active {
      border-color: $theme-color;
      color: $theme-color;
      background: rgba(255, 92, 88, 0.08);
    }
  }

  &__actions {
    display: flex;
    justify-content: flex-end;
    margin-top: 20rpx;
  }

  &__cancel {
    padding: 12rpx 32rpx;
    font-size: 26rpx;
    color: #9aa0a6;
  }

  &__confirm {
    margin-left: 16rpx;
    padding: 12rpx 32rpx;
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
  border-radius: 44rpx;
  background: $theme-gradient;
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 600;
  box-shadow: 0 10rpx 20rpx rgba(255, 92, 88, 0.2);

  &--done {
    background: #10ac84;
    box-shadow: 0 10rpx 20rpx rgba(16, 172, 132, 0.2);
  }
}

.checkin-note {
  width: 100%;
  min-height: 80rpx;
  margin-top: 20rpx;
  padding: 20rpx 24rpx;
  border-radius: 16rpx;
  background: #f7f8fa;
  font-size: 26rpx;
  line-height: 40rpx;
  color: $text-body;
  box-sizing: border-box;
}

.footer {
  text-align: center;
  font-size: 22rpx;
  color: #c0c4cc;
  margin-top: 40rpx;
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
