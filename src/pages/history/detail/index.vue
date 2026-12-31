<template>
  <view class="page">
    <view :style="{ height: `${statusBarHeight}px` }" />

    <!-- 顶部：关闭 / 多条圆点 / 存为模版 -->
    <view class="topbar">
      <view class="topbar__close" @click="goBack"><text>✕</text></view>
      <view class="topbar__dots">
        <view
          v-for="(item, idx) in list"
          :key="item.id || idx"
          class="topbar__dot"
          :class="{ 'topbar__dot--on': idx === current }"
          @click="current = idx"
        />
      </view>
      <view class="topbar__save" @click="saveAsTemplate"><text>存为模版</text></view>
    </view>

    <swiper
      v-if="list.length"
      class="body-swiper"
      :current="current"
      :duration="220"
      @change="onSwiperChange"
    >
      <swiper-item v-for="(item, idx) in list" :key="item.id || idx" class="body-slide">
        <scroll-view class="body" scroll-y :show-scrollbar="false">
          <!-- 标题 + 设置颜色 -->
          <view class="title-row">
            <text class="title-row__title">{{ item.title || '训练' }}</text>
            <view class="title-row__color" @click="colorOpen = true">
              <view class="title-row__swatch" :style="{ background: colorOfTrain(item) }" />
              <text>颜色</text>
            </view>
          </view>

          <!-- 顶部摘要 -->
          <view class="stats">
            <view v-for="(stat, si) in statsOf(item)" :key="si" class="stat">
              <text class="stat__value">{{ stat.value }}</text>
              <text class="stat__label">{{ stat.label }}</text>
            </view>
          </view>

          <!-- 动作明细标题 -->
          <view class="section-head">
            <text class="section-head__title">动作明细</text>
            <text class="section-head__meta">{{ item.movements.length }} 个动作 · {{ totalSetsOf(item) }} 组</text>
          </view>

          <!-- 动作明细 -->
          <view v-for="(movement, mi) in item.movements" :key="movement.key + '-' + mi" class="move">
            <view class="move__head">
              <view class="move__thumb">
                <image
                  v-if="srcOf(movement)"
                  class="move__img"
                  :src="srcOf(movement)"
                  mode="aspectFit"
                  lazy-load
                  @error="onMediaError(movement)"
                />
                <text v-else class="move__initial">{{ movement.name.slice(0, 1) }}</text>
              </view>
              <view class="move__meta">
                <text class="move__name">{{ movement.name }}</text>
                <view class="move__tags">
                  <text class="move__tag" :class="`move__tag--${kindOf(movement)}`">{{ kindLabelOf(movement) }}</text>
                  <text v-if="partLabelOf(movement)" class="move__tag move__tag--part">{{ partLabelOf(movement) }}</text>
                  <text class="move__tag move__tag--count">{{ movement.sets.length }} 组</text>
                </view>
              </view>
            </view>

            <view v-if="movement.sets.length" class="move__sets">
              <view
                v-for="(set, si) in movement.sets"
                :key="si"
                class="setrow"
                :class="{ 'setrow--undone': !isDoneSet(movement, set) }"
              >
                <view class="setrow__no">
                  <text class="setrow__index">{{ si + 1 }}</text>
                  <text v-if="set.warm" class="setrow__warm">热</text>
                </view>
                <template v-if="kindOf(movement) === 'weight'">
                  <view class="setrow__val">
                    <text class="setrow__num">{{ set.w || 0 }}</text>
                    <text class="setrow__unit">{{ movement.unit || 'kg' }}</text>
                    <text class="setrow__mul">×</text>
                    <text class="setrow__num">{{ set.r || 0 }}</text>
                  </view>
                  <view v-if="isDoneSet(movement, set)" class="setrow__status">
                    <text class="setrow__check">✓</text>
                    <text v-if="restTextOf(movement, set)" class="setrow__rest">{{ restTextOf(movement, set) }}</text>
                  </view>
                </template>
                <template v-else-if="kindOf(movement) === 'record' || isTimeOnlySet(set)">
                  <view class="setrow__val setrow__val--time">
                    <text class="setrow__time-label">用时</text>
                    <text class="setrow__num setrow__num--time">{{ timeTextOf(set) || '未填' }}</text>
                  </view>
                </template>
                <template v-else>
                  <view v-if="cardioMetricOf(set)" class="setrow__val">
                    <text class="setrow__num">{{ cardioMetricOf(set) }}</text>
                    <text class="setrow__unit">{{ movement.unit || 'km' }}</text>
                  </view>
                  <text v-if="timeTextOf(set)" class="setrow__time">用时 {{ timeTextOf(set) }}</text>
                </template>
                <text v-if="set.note" class="setrow__note">{{ set.note }}</text>
              </view>
            </view>
            <text v-else class="move__none">{{ emptyTextOf(movement) }}</text>
          </view>

          <!-- 心得 -->
          <view v-if="item.note" class="train-note">
            <text class="train-note__label">心得</text>
            <text class="train-note__text">{{ item.note }}</text>
          </view>

          <view v-if="error" class="notice"><text class="notice__text">{{ error }}</text></view>
          <view class="tail" />
        </scroll-view>
      </swiper-item>
    </swiper>

    <view v-else class="empty">
      <text class="empty__text">{{ error || '当天没有训练记录' }}</text>
    </view>

    <!-- 底部按钮栏 -->
    <view v-if="train" class="bar">
      <view class="bar__btn bar__btn--primary" @click="editData"><text>编辑数据</text></view>
      <view class="bar__btn" @click="copyToday"><text>复制到今天</text></view>
      <view class="bar__btn" @click="openCopyPicker"><text>复制到</text></view>
      <view class="bar__btn" @click="moreOpen = true"><text>更多</text></view>
    </view>

    <!-- 更多菜单 -->
    <view v-if="moreOpen && train" class="more-mask" @click="moreOpen = false">
      <view class="more-panel" @click.stop>
        <view class="more-item" @click="runMore('checkAll')">
          <text class="more-item__ico">✔️</text><text class="more-item__label">一键打勾</text>
        </view>
        <view class="more-item" @click="openMovePicker">
          <text class="more-item__ico">📅</text><text class="more-item__label">移动到某天</text>
        </view>
        <view class="more-item" @click="runMore('note')">
          <text class="more-item__ico">📝</text><text class="more-item__label">编辑心得</text>
        </view>
        <view class="more-item more-item--danger" @click="runMore('delete')">
          <text class="more-item__ico">✖️</text><text class="more-item__label">删除</text>
        </view>
      </view>
    </view>

    <!-- 设置颜色 -->
    <view v-if="colorOpen" class="sheet-mask" @click="colorOpen = false">
      <view class="color-sheet" @click.stop>
        <view class="color-sheet__head">
          <text class="color-sheet__title">设置颜色</text>
          <view class="color-sheet__clear" @click="setColor('')"><text>清空颜色</text></view>
        </view>
        <view class="color-sheet__grid">
          <view
            v-for="value in PALETTE"
            :key="value"
            class="color-sheet__dot"
            :class="{ 'color-sheet__dot--on': train && colorOfTrain(train) === value }"
            :style="{ background: value }"
            @click="setColor(value)"
          />
        </view>
        <text class="color-sheet__hint">颜色会显示在历史日历的训练色块上</text>
      </view>
    </view>

    <!-- 编辑心得 -->
    <view v-if="noteOpen" class="note-mask">
      <view class="note-card">
        <text class="note-card__title">编辑心得</text>
        <textarea
          v-model="noteDraft"
          class="note-card__input"
          placeholder="写点今天的感悟或注意事项"
          placeholder-class="note-card__ph"
          :maxlength="-1"
        />
        <view class="note-card__actions">
          <view class="note-card__btn" @click="noteOpen = false"><text>取消</text></view>
          <view class="note-card__btn note-card__btn--primary" @click="saveNote"><text>保存</text></view>
        </view>
      </view>
    </view>

    <!-- 日期选择弹层（复制到 / 移动到某天） -->
    <common-date-picker
      ref="copyPickerRef"
      :show-field="false"
      :clearable="false"
      @update:modelValue="onCopyToDate"
    />
    <common-date-picker
      ref="movePickerRef"
      :show-field="false"
      :clearable="false"
      @update:modelValue="onMoveDate"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import { getExerciseMedia } from '@/shared/utils/exerciseMedia'
import { estimateTrainCalories } from '@/shared/utils/calorie'
import { getPartLabelOf } from '@/shared/utils/catalogView'
import { scanCachedAssets } from '@/shared/utils/xunjiAsset'
import { resolveMovementKind } from '@/shared/constant/officialMovementType'
import { TRAINING_COLOR_PALETTE } from '@/shared/constant/trainingPalette'
import {
  copyTrainToDate,
  deleteLocalTrain,
  getCachedHistory,
  loadHistory,
  upsertLocalTrain,
  type HistoryMovement,
  type HistorySet,
  type HistoryTrain,
} from '@/shared/utils/historySource'
import { saveTemplate, getTemplates } from '@/shared/utils/templateStore'
import {
  formatDuration,
  formatVolume,
  getActiveSession,
  trainToTemplate,
} from '@/shared/utils/workoutSession'

const PALETTE = TRAINING_COLOR_PALETTE.map(({ value }) => value)

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0

const date = ref('')
const focusId = ref('')
const list = ref<HistoryTrain[]>([])
const current = ref(0)
const error = ref('')
const cachedTick = ref(0)

const moreOpen = ref(false)
const colorOpen = ref(false)
const noteOpen = ref(false)
const noteDraft = ref('')
const copyPickerRef = ref<any>(null)
const movePickerRef = ref<any>(null)

const train = computed<HistoryTrain | null>(() => list.value[current.value] || null)

const pad = (value: number) => String(value).padStart(2, '0')

const todayKey = () => {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

const labelOfDate = (value: string) => {
  const [, month, day] = value.split('-')
  return `${Number(month)}月${Number(day)}日`
}

const cleanTime = (tl: string) => {
  const raw = String(tl || '').trim()
  if (/^\d+(\.\d+)?s?$/i.test(raw)) return formatDuration(parseInt(raw, 10) || 0)
  return raw.replace(/s$/i, '')
}

/** 兼容 tl（如 120s）、time（秒）与 trained_seconds（秒）三种计时字段 */
const timeTextOf = (set: HistorySet) => {
  const raw = String((set as HistorySet & { tl?: string | number }).tl ?? '').trim()
  if (raw) return cleanTime(raw)
  const rawSeconds = (set as HistorySet & { time?: number; trained_seconds?: number }).trained_seconds
    ?? (set as HistorySet & { time?: number }).time
  const seconds = Number(rawSeconds)
  return Number.isFinite(seconds) && seconds > 0 ? formatDuration(seconds) : ''
}

/** 有氧主指标（距离 / 次数 / 楼层）；为 0 时表示只记录了时间 */
const cardioMetricOf = (set: HistorySet) => {
  const w = Number(set.w || 0)
  const r = Number(set.r || 0)
  const value = w > 0 ? w : r > 0 ? r : 0
  if (!value) return ''
  return Number.isInteger(value) ? String(value) : String(Math.round(value * 100) / 100)
}

/** 这一组是否只有时间（例如动感单车只记用时、平板支撑计时） */
const isTimeOnlySet = (set: HistorySet) => {
  const w = Number(set.w || 0)
  const r = Number(set.r || 0)
  return w <= 0 && r <= 0 && !!timeTextOf(set)
}

/** 历史动作与官方目录共用 key，直接取精确官方素材；未知动作按组数据类型兜底识别计时 */
const kindOf = (movement: HistoryMovement) => {
  const kind = resolveMovementKind({ key: movement.key, exetype: movement.exetype, cardio: movement.cardio })
  if (kind !== 'weight') return kind
  const sets = movement.sets || []
  if (sets.length && sets.every((set) => isTimeOnlySet(set))) return 'record'
  return 'weight'
}

const emptyTextOf = (movement: HistoryMovement) => {
  const kind = kindOf(movement)
  if (kind === 'weight') return '未记录组数'
  return kind === 'record' ? '按时间记录，无组数明细' : '有氧记录，无组数明细'
}

const PART_BY_DIR: Record<string, string> = {
  chest: '胸',
  back: '背',
  leg: '腿',
  shoulder: '肩',
  bicep: '二头',
  tricep: '三头',
  cores: '腹部',
}

/** 动作的部位标签：优先用官方动作目录的一级部位，旧数据按本地图片目录兜底 */
const partLabelOf = (movement: HistoryMovement) => {
  const part = getPartLabelOf(String(movement.key || ''))
  // 动感单车在官方目录里归到“热身动作”，训练详情里展示为全身更直观
  if (part) return part === '热身动作' && kindOf(movement) === 'cardio' ? '全身' : part
  const dir = String(movement.file || '').split('/')[0]
  if (PART_BY_DIR[dir]) return PART_BY_DIR[dir]
  return kindOf(movement) === 'cardio' ? '全身' : ''
}

/** 该组是否已完成：有氧/计时以是否有用时判断，力量看官方 done；历史本地记录没写 done 时按已完成处理 */
const isDoneSet = (movement: HistoryMovement, set: HistorySet) => {
  if (set.done === false) {
    return kindOf(movement) !== 'weight' && !!timeTextOf(set)
  }
  return true
}

/** 力量组完成后的休息时间（秒 -> 01:00）；有氧/计时的 time 是运动用时，不算休息 */
const restTextOf = (movement: HistoryMovement, set: HistorySet) => {
  if (kindOf(movement) !== 'weight') return ''
  const seconds = Number(set.rest || 0)
  return seconds > 0 ? formatDuration(seconds) : ''
}

const kindLabelOf = (movement: HistoryMovement) => {
  const kind = kindOf(movement)
  if (kind === 'cardio') return '有氧'
  return kind === 'record' ? '计时' : '力量'
}

const totalSetsOf = (item: HistoryTrain | null) =>
  (item?.movements || []).reduce((sum, movement) => sum + (movement.sets?.length || 0), 0)

const failedMedia = ref<Record<string, boolean>>({})

const srcOf = (movement: { key?: string }) => {
  void cachedTick.value
  if (movement.key && failedMedia.value[movement.key]) return ''
  return getExerciseMedia(movement.key).image
}

/** 图片加载失败时退回首字，避免留下空白缩略图 */
const onMediaError = (movement: { key?: string }) => {
  if (!movement.key || failedMedia.value[movement.key]) return
  failedMedia.value = { ...failedMedia.value, [movement.key]: true }
}

const dayTextOf = (item: HistoryTrain | null) => {
  const source = item?.date || date.value
  if (!source) return ''
  const [, month, day] = source.split('-')
  return `${Number(month)}月${Number(day)}日`
}

const yearTextOf = (item: HistoryTrain | null) => (item?.date || date.value || '').slice(0, 4)

const timeRange = (t: HistoryTrain) => {
  if (!t.start) return ''
  const start = new Date(t.start)
  if (!t.end) return `${pad(start.getHours())}:${pad(start.getMinutes())}`
  const end = new Date(t.end)
  return `${pad(start.getHours())}:${pad(start.getMinutes())}~${pad(end.getHours())}:${pad(end.getMinutes())}`
}

const statsOf = (item: HistoryTrain | null) => {
  if (!item) return []
  const items: Array<{ value: string; label: string }> = []
  const calories = Number(item.calorie) > 0 ? Number(item.calorie) : estimateTrainCalories(item)
  if (calories > 0) items.push({ value: `${Math.round(calories)}大卡`, label: '热量消耗' })
  if ((item.volume || 0) > 0) items.push({ value: `${formatVolume(item.volume || 0)}kg`, label: '容量' })
  const seconds = Math.round(item.duration || 0)
  const range = timeRange(item)
  if (seconds >= 60) items.push({ value: `${Math.floor(seconds / 60)}分钟`, label: range || '训练时长' })
  else if (seconds > 0) items.push({ value: `${seconds}秒`, label: range || '训练时长' })
  else if (range) items.push({ value: range, label: '' })
  items.push({ value: dayTextOf(item), label: yearTextOf(item) })
  return items
}

/** ===== 数据加载 ===== */
const loadTrains = () => {
  const trains = getCachedHistory()?.trains || []
  if (focusId.value) {
    const found = trains.find((item) => item.id === focusId.value)
    if (found) {
      date.value = found.date
      const index = trains.filter((item) => item.date === date.value).findIndex((item) => item.id === focusId.value)
      if (index >= 0) current.value = index
      focusId.value = ''
    }
  }
  list.value = trains
    .filter((item) => item.date === date.value)
    .slice()
    .sort((a, b) => (a.start || 0) - (b.start || 0))
  if (current.value >= list.value.length) current.value = Math.max(0, list.value.length - 1)
}

const patchTrain = (next: HistoryTrain) => {
  upsertLocalTrain(next)
  loadTrains()
}

/** ===== 顶部操作 ===== */
const goBack = () => {
  // eslint-disable-next-line no-undef
  if (getCurrentPages().length > 1) uni.navigateBack()
  else uni.reLaunch({ url: '/pages/history/index' })
}

const saveAsTemplate = () => {
  const t = train.value
  if (!t) return
  const tpl = trainToTemplate(t, String(Date.now()), t.title || '训练模版')
  saveTemplate(tpl)
  uni.showToast({ title: '已存为个人模版', icon: 'none' })
}

/** ===== 底部栏操作 ===== */
const editData = () => {
  const t = train.value
  if (!t) return
  if (getActiveSession()) {
    uni.showToast({ title: '每次只能启动一个训练', icon: 'none' })
    return
  }
  uni.navigateTo({ url: `/pages/workout/index?editTrainId=${t.id}` })
}

const copyToday = () => {
  const t = train.value
  if (!t) return
  const copy = copyTrainToDate(t, todayKey())
  upsertLocalTrain(copy)
  uni.showToast({ title: '已复制到今天', icon: 'none' })
  loadTrains()
}

const openCopyPicker = () => {
  const t = train.value
  if (!t) return
  copyPickerRef.value?.open(t.date)
}

const onCopyToDate = (target: string) => {
  const t = train.value
  if (!t || !target) return
  const copy = copyTrainToDate(t, target)
  upsertLocalTrain(copy)
  uni.showToast({ title: `已复制到${labelOfDate(target)}`, icon: 'none' })
  loadTrains()
}

/** ===== 更多菜单 ===== */
const runMore = (key: string) => {
  moreOpen.value = false
  const t = train.value
  if (!t) return
  if (key === 'share') {
    uni.showToast({ title: '「生成分享图」暂未开放', icon: 'none' })
    return
  }
  if (key === 'checkAll') {
    uni.showToast({ title: '所有组都已完成', icon: 'none' })
    return
  }
  if (key === 'note') {
    noteDraft.value = t.note || ''
    noteOpen.value = true
    return
  }
  if (key === 'import') {
    saveAsTemplate()
    return
  }
  if (key === 'addStrength' || key === 'addCardio' || key === 'addRest') {
    const label = key === 'addStrength' ? '新增力量训练' : key === 'addCardio' ? '新增有氧训练' : '新增休息日'
    uni.showToast({ title: `「${label}」暂未开放`, icon: 'none' })
    return
  }
  if (key === 'delete') {
    uni.showModal({
      title: '删除训练',
      content: '删除后不可恢复，确定删除这条训练记录吗？',
      confirmText: '删除',
      confirmColor: '#ff3b30',
      success: (res) => {
        if (!res.confirm) return
        deleteLocalTrain(t.id)
        uni.showToast({ title: '已删除', icon: 'none' })
        setTimeout(goBack, 350)
      },
    })
  }
}

const openMovePicker = () => {
  const t = train.value
  if (!t) return
  movePickerRef.value?.open(t.date)
}

const onMoveDate = (target: string) => {
  const t = train.value
  moreOpen.value = false
  if (!t || !target || target === t.date) return
  patchTrain({ ...t, date: target })
  uni.showToast({ title: `已移动到${labelOfDate(target)}`, icon: 'none' })
  if (!list.value.length) setTimeout(goBack, 500)
}

/** ===== 颜色 / 心得 ===== */
const templateOfTrain = (item: HistoryTrain) => {
  const templates = getTemplates()
  return (
    templates.find((tpl) => tpl.id === item.templateId) ||
    templates.find((tpl) => tpl.name === item.templateKey || tpl.name === item.title)
  )
}

/** 模版配色优先，手动改过色的历史记录保留自己的颜色 */
const colorOfTrain = (item: HistoryTrain) => {
  const tpl = templateOfTrain(item)
  if (tpl?.color && !item.colorCustom) return tpl.color
  return item.color || tpl?.color || '#cfd8e6'
}

const setColor = (value: string) => {
  const t = train.value
  colorOpen.value = false
  if (!t) return
  const tpl = templateOfTrain(t)
  patchTrain({ ...t, color: value || tpl?.color || '#4c8bf5', colorCustom: !!value })
}

const saveNote = () => {
  const t = train.value
  noteOpen.value = false
  if (!t) return
  patchTrain({ ...t, note: noteDraft.value.trim() })
  uni.showToast({ title: '心得已保存', icon: 'none' })
}

/** ===== 左右滑动切换当天多条训练（swiper） ===== */
const onSwiperChange = (event: any) => {
  const next = Number(event?.detail?.current)
  if (!Number.isFinite(next) || next < 0 || next >= list.value.length) return
  current.value = next
}

let loadedOnce = false

onLoad(async (options) => {
  date.value = String(options?.date || '')
  focusId.value = String(options?.id || '')
  if (!getCachedHistory()) {
    try {
      await loadHistory()
    } catch (err) {
      error.value = err instanceof Error ? err.message : '历史数据加载失败'
    }
  }
  loadTrains()
  await scanCachedAssets()
  cachedTick.value++
  loadedOnce = true
})

onShow(() => {
  if (!loadedOnce) {
    // onLoad 还没跑完首次扫描时，这里先按现有缓存兜底刷新一次
    loadTrains()
    return
  }
  loadTrains()
  scanCachedAssets().then(() => {
    cachedTick.value++
  })
})

onUnload(() => {
  loadedOnce = false
})
</script>

<style lang="scss" scoped>
$blue: #3478f6;
$blue-soft: #eef5ff;
$text-main: #1b2230;
$text-mid: #4a5566;
$text-gray: #8d97a8;
$text-light: #a6afbd;
$line: #eef1f6;
$surface-soft: #f7f9fc;
$btn-grey: #f4f6f9;

.page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #ffffff;
}

/* ===== 顶部 ===== */
.topbar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100rpx;
  padding: 0 $commonPadding;

  &__close {
    width: 60rpx;
    height: 60rpx;
    border-radius: 50%;
    background: $surface-soft;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 26rpx;
    color: #526078;

    &:active {
      opacity: 0.75;
    }
  }

  &__dots {
    display: flex;
    align-items: center;
  }

  &__dot {
    width: 12rpx;
    height: 12rpx;
    margin: 0 6rpx;
    border-radius: 999rpx;
    background: #d5dce6;
    transition: width 0.2s ease, background 0.2s ease;

    &--on {
      width: 28rpx;
      background: $blue;
    }
  }

  &__save {
    height: 56rpx;
    padding: 0 $commonPadding;
    border-radius: 999rpx;
    background: $blue-soft;
    color: $blue;
    font-size: 26rpx;
    font-weight: 500;
    display: flex;
    align-items: center;
    justify-content: center;

    &:active {
      opacity: 0.75;
    }
  }
}

.body-swiper {
  flex: 1;
  width: 100%;
  height: 0;
  min-height: 0;
}

.body-slide {
  height: 100%;
}

.body {
  height: 100%;
  box-sizing: border-box;
}

.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $smallPadding $commonPadding 0;

  &__title {
    flex: 1;
    min-width: 0;
    margin-right: 16rpx;
    font-size: 46rpx;
    font-weight: 500;
    letter-spacing: 0.2rpx;
    color: $text-main;
    line-height: 1.3;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__color {
    flex-shrink: 0;
    height: 56rpx;
    padding: 0 $smallPadding;
    border-radius: 999rpx;
    background: $surface-soft;
    border: 1rpx solid $line;
    color: #627086;
    font-size: 24rpx;
    font-weight: 500;
    display: flex;
    align-items: center;
    justify-content: center;

    &:active {
      opacity: 0.75;
    }
  }

  &__swatch {
    width: 26rpx;
    height: 26rpx;
    margin-right: 10rpx;
    border-radius: 50%;
    box-shadow: inset 0 0 0 1rpx rgba(15, 23, 42, 0.08);
  }
}

/* ===== 顶部摘要 ===== */
.stats {
  display: flex;
  align-items: stretch;
  margin: 32rpx 32rpx 0;
  padding: $commonPadding 0;
  border-radius: 28rpx;
  background: $surface-soft;
  border: 1rpx solid #f0f3f8;
}

.stat {
  flex: 1;
  min-width: 0;
  padding: 0 $smallPadding 0 $commonPadding;
  display: flex;
  flex-direction: column;

  & + & {
    border-left: 1rpx solid #e8edf5;
  }

  &__value {
    font-size: 34rpx;
    font-weight: 500;
    color: #253043;
    line-height: 1.3;
    letter-spacing: 0.2rpx;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }

  &__label {
    margin-top: 6rpx;
    font-size: 22rpx;
    color: $text-gray;
    line-height: 1.3;
    white-space: nowrap;
  }
}

/* ===== 动作明细标题 ===== */
.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 46rpx 32rpx 0;

  &__title {
    font-size: 26rpx;
    font-weight: 500;
    color: #46546a;
    letter-spacing: 1rpx;
  }

  &__meta {
    font-size: 22rpx;
    color: $text-light;
    letter-spacing: 0.3rpx;
    font-variant-numeric: tabular-nums;
  }
}

/* ===== 动作 ===== */
.move {
  margin: 0 32rpx;
  padding: $commonPadding 0;

  & + & {
    border-top: 1rpx solid $line;
  }

  &__head {
    display: flex;
    align-items: center;
  }

  &__thumb {
    width: 112rpx;
    height: 112rpx;
    margin-right: 22rpx;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    border-radius: 24rpx;
    background: $surface-soft;
    border: 1rpx solid #f0f3f8;
  }

  &__img {
    width: 98rpx;
    height: 98rpx;
  }

  &__initial {
    font-size: 38rpx;
    font-weight: 500;
    color: #a4aebe;
  }

  &__meta {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
  }

  &__name {
    max-width: 100%;
    min-width: 0;
    font-size: 32rpx;
    font-weight: 500;
    color: $text-main;
    line-height: 1.35;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__tags {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    margin-top: 12rpx;
  }

  &__tag {
    height: 32rpx;
    padding: 0 $smallPadding;
    margin-right: 8rpx;
    border-radius: 999rpx;
    background: #eef2f7;
    color: #657389;
    font-size: 19rpx;
    font-weight: 500;
    letter-spacing: 0.4rpx;
    display: flex;
    align-items: center;

    &:last-child {
      margin-right: 0;
    }

    &--cardio {
      background: #eaf3ff;
      color: #3c76d4;
    }

    &--record {
      background: #edf7f2;
      color: #3d896f;
    }

    &--part {
      background: #fff;
      border: 1rpx solid #e3e9f1;
      box-sizing: border-box;
      color: #566477;
    }

    &--count {
      background: #f2f4f8;
      color: #7c8798;
      letter-spacing: 0.2rpx;
      font-variant-numeric: tabular-nums;
    }
  }

  &__sets {
    margin-top: 20rpx;
    padding: $smallPadding;
    border-radius: 22rpx;
    background: #f9fafc;
    border: 1rpx solid #f0f2f7;
  }

  &__none {
    display: block;
    margin-top: 20rpx;
    padding: $smallPadding $commonPadding;
    border-radius: 20rpx;
    background: #f9fafc;
    border: 1rpx solid #f0f2f7;
    font-size: 24rpx;
    color: #9aa4b4;
  }
}

.setrow {
  display: flex;
  align-items: center;
  min-height: 68rpx;

  & + & {
    border-top: 1rpx solid #eef1f6;
  }

  &--undone {
    opacity: 0.36;
  }

  &__no {
    width: 58rpx;
    flex-shrink: 0;
    display: flex;
    align-items: center;
  }

  &__index {
    font-size: 22rpx;
    color: #9ca6b6;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  &__warm {
    margin-left: 4rpx;
    padding: $smallPadding;
    border-radius: 6rpx;
    background: #fff2df;
    color: #c7852e;
    font-size: 16rpx;
    line-height: 1.5;
  }

  &__val {
    display: flex;
    align-items: baseline;
    min-width: 0;
  }

  &__val--time {
    align-items: center;
  }

  &__num {
    font-size: 34rpx;
    font-weight: 500;
    color: #273142;
    line-height: 1.3;
    letter-spacing: 0.2rpx;
    font-variant-numeric: tabular-nums;
  }

  &__num--time {
    letter-spacing: 0.4rpx;
  }

  &__unit {
    margin-left: 5rpx;
    font-size: 24rpx;
    color: $text-gray;
    line-height: 1.3;
  }

  &__mul {
    margin: 0 12rpx;
    font-size: 24rpx;
    color: #c2cad6;
  }

  &__time-label {
    margin-right: 10rpx;
    font-size: 24rpx;
    color: $text-gray;
  }

  &__time {
    margin-left: auto;
    font-size: 24rpx;
    color: $text-gray;
    letter-spacing: 0.2rpx;
    font-variant-numeric: tabular-nums;
  }

  &__status {
    margin-left: auto;
    padding-left: $smallPadding;
    flex-shrink: 0;
    display: flex;
    align-items: center;
  }

  &__check {
    font-size: 26rpx;
    font-weight: 500;
    color: #273142;
    line-height: 1;
  }

  &__rest {
    margin-left: 28rpx;
    min-width: 78rpx;
    text-align: right;
    font-size: 24rpx;
    color: $text-gray;
    letter-spacing: 0.2rpx;
    font-variant-numeric: tabular-nums;
  }

  &__note {
    margin-left: 16rpx;
    font-size: 24rpx;
    color: #9aa4b4;
  }
}

.train-note {
  margin: 10rpx 32rpx 0;
  padding: $commonPadding;
  border-radius: 24rpx;
  background: $surface-soft;
  border: 1rpx solid #f0f3f8;

  &__label {
    display: block;
    font-size: 22rpx;
    color: $text-gray;
    letter-spacing: 1rpx;
    margin-bottom: 10rpx;
  }

  &__text {
    font-size: 28rpx;
    color: $text-mid;
    line-height: 1.7;
    white-space: pre-wrap;
  }
}

.notice {
  margin: 20rpx 32rpx 0;
  padding: $smallPadding $commonPadding;
  border-radius: 20rpx;
  background: #fff6e8;
  border: 1rpx solid #fdebd1;

  &__text {
    font-size: 24rpx;
    color: #946317;
  }
}

.empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;

  &__text {
    font-size: 26rpx;
    color: $text-gray;
  }
}

.tail {
  height: 64rpx;
}

/* ===== 底部按钮栏 ===== */
.bar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding: $smallPadding $commonPadding calc($smallPadding + env(safe-area-inset-bottom));
  background: #ffffff;
  border-top: 1rpx solid $line;
  box-shadow: 0 -8rpx 28rpx rgba(31, 45, 68, 0.03);

  &__btn {
    flex: 1;
    height: 70rpx;
    margin: 0 6rpx;
    border-radius: 22rpx;
    background: $btn-grey;
    color: #435067;
    font-size: $fontSize-mini;
    display: flex;
    align-items: center;
    justify-content: center;
    letter-spacing: 0.2rpx;

    &:active {
      opacity: 0.82;
    }

    &--primary {
      background: $blue;
      color: #ffffff;
      box-shadow: 0 8rpx 20rpx rgba(52, 120, 246, 0.2);
    }
  }
}

/* ===== 更多菜单 ===== */
.more-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 60;
  background: rgba(20, 27, 40, 0.38);
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.more-panel {
  width: 372rpx;
  max-height: 84vh;
  overflow-y: auto;
  margin-right: 22rpx;
  padding: $smallPadding 0;
  border-radius: 30rpx;
  background: #ffffff;
  box-shadow: 0 20rpx 60rpx rgba(20, 27, 40, 0.16);
}

.more-item {
  display: flex;
  align-items: center;
  height: 90rpx;
  padding: 0 $commonPadding;

  &:active {
    background: #f6f8fb;
  }

  &__ico {
    width: 52rpx;
    font-size: 30rpx;
    line-height: 1;
  }

  &__label {
    font-size: 28rpx;
    font-weight: 500;
    color: #344054;
  }

  &--danger &__label {
    color: #d95359;
  }
}

/* ===== 设置颜色 ===== */
.sheet-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 70;
  background: rgba(20, 27, 40, 0.38);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.color-sheet {
  border-radius: 36rpx 36rpx 0 0;
  background: #ffffff;
  padding: $commonPadding $commonPadding calc($commonPadding + env(safe-area-inset-bottom));

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__title {
    font-size: 32rpx;
    font-weight: 500;
    color: $text-main;
  }

  &__clear {
    padding: $smallPadding $commonPadding;
    border-radius: 999rpx;
    background: $btn-grey;
    font-size: 24rpx;
    color: #627086;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    row-gap: 18rpx;
    column-gap: 14rpx;
    justify-items: center;
    margin-top: 30rpx;
    max-height: 56vh;
    overflow-y: auto;
  }

  &__dot {
    width: 76rpx;
    height: 76rpx;
    margin: 0;
    border-radius: 50%;
    border: 5rpx solid rgba(20, 27, 40, 0.1);
    box-sizing: border-box;

    &--on {
      border-color: $blue;
      box-shadow: 0 0 0 4rpx rgba(52, 120, 246, 0.12);
    }
  }

  &__hint {
    display: block;
    margin-top: 20rpx;
    font-size: 22rpx;
    color: $text-light;
  }
}

/* ===== 编辑心得 ===== */
.note-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 75;
  background: rgba(20, 27, 40, 0.42);
  display: flex;
  align-items: center;
  justify-content: center;
}

.note-card {
  width: 630rpx;
  padding: $commonPadding;
  box-sizing: border-box;
  border-radius: 32rpx;
  background: #ffffff;
  box-shadow: 0 24rpx 70rpx rgba(20, 27, 40, 0.18);

  &__title {
    display: block;
    text-align: center;
    font-size: 32rpx;
    font-weight: 500;
    color: $text-main;
  }

  &__input {
    width: 100%;
    height: 320rpx;
    margin-top: 26rpx;
    padding: $commonPadding;
    box-sizing: border-box;
    border-radius: 20rpx;
    background: #f7f9fc;
    border: 1rpx solid #eef1f6;
    font-size: 28rpx;
    line-height: 1.7;
    color: $text-main;
  }

  &__ph {
    color: #a8b2c2;
  }

  &__actions {
    display: flex;
    margin-top: 28rpx;
  }

  &__btn {
    flex: 1;
    height: 84rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 22rpx;
    background: $btn-grey;
    font-size: 28rpx;
    font-weight: 500;
    color: $text-mid;

    &--primary {
      margin-left: 20rpx;
      background: $blue;
      color: #ffffff;
      box-shadow: 0 8rpx 20rpx rgba(52, 120, 246, 0.2);
    }
  }
}
</style>
