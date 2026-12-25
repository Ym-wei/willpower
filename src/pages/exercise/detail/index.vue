<template>
  <common-nav-bar title="动作详情" />
  <view class="page" :style="[themeVarsRef]">
    <template v-if="current">
      <view class="stage">
        <image v-if="!current.isCustom" class="stage__img" :src="srcOf(current.file)" mode="aspectFit" />
        <view v-else class="stage__ghost">
          <text>{{ current.name.slice(0, 1) }}</text>
        </view>
        <text v-if="pinned" class="stage__badge">已置顶</text>
      </view>

      <view class="head">
        <text class="head__name">{{ current.name }}</text>
        <view class="head__badges">
          <text class="badge">{{ partLabel }}</text>
          <text v-if="subLabel" class="badge">{{ subLabel }}</text>
          <text class="badge">{{ equipLabel }}</text>
        </view>
      </view>

      <view class="tabs">
        <view
          v-for="tab in tabs"
          :key="tab.key"
          class="tabs__item"
          :class="{ 'tabs__item--on': activeTab === tab.key }"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
        </view>
      </view>

      <view v-if="activeTab === 'point'" class="panel">
        <view class="rows">
          <view class="rows__item">
            <text class="rows__label">部位</text>
            <text class="rows__value">{{ partLabel }}</text>
          </view>
          <view class="rows__item">
            <text class="rows__label">细分</text>
            <text class="rows__value">{{ subLabel || '未细分' }}</text>
          </view>
          <view class="rows__item">
            <text class="rows__label">器械</text>
            <text class="rows__value">{{ equipLabel }}</text>
          </view>
          <view class="rows__item">
            <text class="rows__label">训练次数</text>
            <text class="rows__value">{{ records.length }} 次</text>
          </view>
        </view>
        <view class="note">
          <text class="note__text">训记的动作要点为视频讲解（PRO 内容），暂未收录。</text>
        </view>
      </view>

      <view v-else-if="activeTab === 'history'" class="panel">
        <view class="panel__head">
          <text class="panel__title">训练记录</text>
          <text class="panel__action" @click="openForm">{{ formVisible ? '取消' : '+ 记一次' }}</text>
        </view>

        <view v-if="formVisible" class="form">
          <picker mode="date" :value="formDate" @change="onDateChange">
            <view class="form__date">
              <text class="rows__label">日期</text>
              <text class="rows__value">{{ formDate }}</text>
            </view>
          </picker>
          <view v-for="(set, index) in formSets" :key="index" class="form__set">
            <input v-model="set.weight" class="form__input" type="digit" placeholder="重量kg" />
            <text class="form__x">×</text>
            <input v-model="set.reps" class="form__input" type="number" placeholder="次数" />
            <text class="form__del" @click="removeSet(index)">删</text>
          </view>
          <view class="form__actions">
            <text class="form__add" @click="addSet">+ 加一组</text>
            <text class="form__save" @click="saveRecord">保存</text>
          </view>
        </view>

        <view v-if="records.length" class="recs">
          <view v-for="record in records" :key="record.id" class="rec" @longpress="removeRecord(record)">
            <view class="rec__head">
              <text class="rec__date">{{ record.date }}</text>
              <text class="rec__meta">
                {{ record.sets.length }} 组 · 容量 {{ volumeOf(record) }}kg · 1RM {{ oneRmOf(record) }}kg
              </text>
            </view>
            <text class="rec__sets">{{ setsText(record) }}</text>
          </view>
        </view>
        <common-empty v-else-if="!formVisible" title="还没有训练记录" />
      </view>

      <view v-else-if="activeTab === 'chart'" class="panel">
        <view class="panel__head">
          <text class="panel__title">容量趋势（近 10 次）</text>
        </view>
        <view v-if="chartBars.length" class="chart">
          <view v-for="bar in chartBars" :key="bar.id" class="chart__col">
            <text class="chart__value">{{ bar.volume }}</text>
            <view class="chart__bar-wrap">
              <view class="chart__bar" :style="{ height: bar.height }" />
            </view>
            <text class="chart__date">{{ bar.label }}</text>
          </view>
        </view>
        <common-empty v-else title="还没有训练记录" />
      </view>

      <view v-else class="panel">
        <view class="pin" :class="{ 'pin--on': pinned }" @click="togglePin">
          <text class="pin__title">{{ pinned ? '已置顶' : '置顶动作' }}</text>
          <text class="pin__desc">
            {{ pinned ? '点此取消置顶' : '置顶后可在动作库的「置顶」筛选中快速找到' }}
          </text>
        </view>
      </view>

      <view class="section">
        <view class="section__head">
          <text class="section__title">同部位动作</text>
          <text class="section__count">{{ related.length }} 个</text>
        </view>
        <scroll-view class="rail" scroll-x :show-scrollbar="false">
          <view class="rail__inner">
            <view
              v-for="item in related"
              :key="item.file"
              class="rail__item"
              :class="{ 'rail__item--on': item.file === current.key }"
              @click="pick(item)"
            >
              <image class="rail__img" :src="srcOf(item.file)" mode="aspectFit" lazy-load />
              <text class="rail__name">{{ item.name }}</text>
            </view>
          </view>
        </scroll-view>
      </view>
    </template>

    <common-empty v-else title="未找到该动作" />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { EXERCISE_EQUIPMENTS, EXERCISE_PARTS, EXERCISES, getToday, themeVarsRef, type ExerciseItem } from '@/shared'
import {
  addExerciseRecord,
  deleteExerciseRecord,
  getCustomExercises,
  getExercisePins,
  getExerciseRecords,
  toggleExercisePin,
  type CustomExercise,
  type ExerciseRecord,
} from '@/shared/db'
import { assetSrc, ensureAsset, scanCachedAssets } from '@/shared/utils/xunjiAsset'

interface DetailItem {
  key: string
  name: string
  part: string
  sub: string
  equip: string
  equipment: string
  isCustom: boolean
}

type TabKey = 'point' | 'history' | 'chart' | 'pin'

const tabs: Array<{ key: TabKey; label: string }> = [
  { key: 'point', label: '要点' },
  { key: 'history', label: '历史' },
  { key: 'chart', label: '图表' },
  { key: 'pin', label: '置顶' },
]

const file = ref('')
const current = ref<DetailItem | null>(null)
const customs = ref<CustomExercise[]>([])
const records = ref<ExerciseRecord[]>([])
const pinned = ref(false)
const activeTab = ref<TabKey>('point')
/** 缓存扫描完成后自增，触发图片地址重算 */
const cachedTick = ref(0)

const formVisible = ref(false)
const formDate = ref(getToday())
const formSets = ref([{ weight: '', reps: '' }])

const srcOf = (path: string) => {
  void cachedTick.value
  return assetSrc(path)
}

const resolve = () => {
  const key = file.value
  if (key.startsWith('custom:')) {
    const id = Number(key.slice('custom:'.length))
    const found = customs.value.find((item) => item.id === id)
    current.value = found
      ? {
          key,
          name: found.name,
          part: found.part,
          sub: found.sub,
          equip: found.equip,
          equipment: '',
          isCustom: true,
        }
      : null
    return
  }
  const found = EXERCISES.find((item) => item.file === key)
  current.value = found
    ? {
        key,
        name: found.name,
        part: found.part,
        sub: found.sub,
        equip: found.equip,
        equipment: found.equipment,
        isCustom: false,
      }
    : null
}

const loadRecords = async () => {
  const all = await getExerciseRecords()
  records.value = all.filter((item) => item.file === file.value)
}

const loadPinned = async () => {
  const pins = await getExercisePins()
  pinned.value = pins.includes(file.value)
}

onLoad((options) => {
  file.value = decodeURIComponent(String(options?.file || ''))
})

onShow(async () => {
  customs.value = await getCustomExercises()
  resolve()
  await Promise.all([loadRecords(), loadPinned()])
  await scanCachedAssets()
  cachedTick.value++
  if (file.value && !file.value.startsWith('custom:')) {
    try {
      // 大图落盘，下次进入直接读本地
      await ensureAsset(file.value)
      cachedTick.value++
    } catch {
      // 下载失败仍用远端地址展示
    }
  }
})

const partLabel = computed(() => {
  if (!current.value) return ''
  return EXERCISE_PARTS.find((item) => item.key === current.value?.part)?.label || ''
})

const subLabel = computed(() => {
  if (!current.value) return ''
  const parts = EXERCISE_PARTS.find((item) => item.key === current.value?.part)
  return parts?.subs?.find((item) => item.key === current.value?.sub)?.label || ''
})

const equipLabel = computed(() => {
  if (!current.value) return '自重'
  return EXERCISE_EQUIPMENTS.find((item) => item.key === current.value?.equip)?.label || '其他'
})

const related = computed(() => {
  if (!current.value) return []
  return EXERCISES.filter((item) => item.part === current.value?.part).slice(0, 40)
})

const volumeOf = (record: ExerciseRecord) => record.sets.reduce((total, item) => total + item.weight * item.reps, 0)

/** Epley 公式估算单次极限 */
const oneRmOf = (record: ExerciseRecord) => {
  const best = record.sets.reduce((max, item) => Math.max(max, item.weight * (1 + item.reps / 30)), 0)
  return Math.round(best * 10) / 10
}

const setsText = (record: ExerciseRecord) => record.sets.map((item) => `${item.weight}kg×${item.reps}`).join(' / ')

const chartBars = computed(() => {
  const list = records.value.slice(0, 10).slice().reverse()
  const volumes = list.map(volumeOf)
  const max = Math.max(...volumes, 0)
  return list.map((record, index) => ({
    id: record.id,
    label: record.date.slice(5),
    volume: volumes[index],
    height: max > 0 ? `${Math.max(6, Math.round((volumes[index] / max) * 100))}%` : '6%',
  }))
})

const openForm = () => {
  formVisible.value = !formVisible.value
  formDate.value = getToday()
  formSets.value = [{ weight: '', reps: '' }]
}

const addSet = () => {
  formSets.value.push({ weight: '', reps: '' })
}

const removeSet = (index: number) => {
  if (formSets.value.length <= 1) return
  formSets.value.splice(index, 1)
}

const onDateChange = (event: any) => {
  formDate.value = String(event.detail.value)
}

const saveRecord = async () => {
  if (!current.value) return
  const sets = formSets.value
    .map((item) => ({ weight: Number(item.weight) || 0, reps: Number(item.reps) || 0 }))
    .filter((item) => item.reps > 0)
  if (!sets.length) {
    uni.showToast({ title: '请填写次数', icon: 'none' })
    return
  }
  await addExerciseRecord({ file: current.value.key, date: formDate.value, sets })
  formVisible.value = false
  formSets.value = [{ weight: '', reps: '' }]
  await loadRecords()
  uni.showToast({ title: '已记录', icon: 'none' })
}

const removeRecord = (record: ExerciseRecord) => {
  uni.showModal({
    title: '删除记录',
    content: `删除 ${record.date} 的这条记录？`,
    success: async (res) => {
      if (!res.confirm) return
      await deleteExerciseRecord(record.id)
      await loadRecords()
    },
  })
}

const togglePin = async () => {
  pinned.value = await toggleExercisePin(file.value)
}

const pick = (item: ExerciseItem) => {
  file.value = item.file
  resolve()
  loadRecords()
  loadPinned()
  activeTab.value = 'point'
}
</script>

<style lang="scss" scoped>
.page {
  min-height: calc(100vh - 140rpx);
  background: $color-bg;
  box-sizing: border-box;
  padding-bottom: 60rpx;
}

.stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 20rpx 24rpx 0;
  height: 520rpx;
  border-radius: $smallRadius;
  background: #ffffff;
  box-shadow: 0 10rpx 30rpx rgba(var(--color-primary-rgb, 47, 142, 242), 0.1);

  &__img {
    width: 460rpx;
    height: 460rpx;
  }

  &__ghost {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 300rpx;
    height: 300rpx;
    border-radius: 40rpx;
    background: $theme-soft;
    border: 4rpx dashed $theme-line;
    font-size: 120rpx;
    color: $theme-color;
  }

  &__badge {
    position: absolute;
    top: 20rpx;
    right: 20rpx;
    padding: 6rpx 18rpx;
    border-radius: 999rpx;
    background: $theme-color;
    font-size: 20rpx;
    color: #ffffff;
  }
}

.head {
  margin: 28rpx 24rpx 0;

  &__name {
    display: block;
    font-size: 38rpx;
    font-weight: 600;
    line-height: 1.35;
    color: $text-title;
  }

  &__badges {
    display: flex;
    flex-wrap: wrap;
    margin-top: 16rpx;
  }
}

.badge {
  height: 48rpx;
  line-height: 48rpx;
  padding: 0 20rpx;
  margin: 0 12rpx 12rpx 0;
  border-radius: 999rpx;
  background: $theme-soft;
  border: 1rpx solid $theme-line;
  font-size: 22rpx;
  color: $theme-color;
}

.tabs {
  display: flex;
  margin: 12rpx 24rpx 0;
  border-bottom: 1rpx solid $color-border;

  &__item {
    flex: 1;
    height: 84rpx;
    line-height: 84rpx;
    text-align: center;
    font-size: 27rpx;
    color: $text-muted;
  }

  &__item--on {
    position: relative;
    font-weight: 600;
    color: $theme-color;
  }

  &__item--on::after {
    content: '';
    position: absolute;
    left: 50%;
    bottom: 0;
    transform: translateX(-50%);
    width: 48rpx;
    height: 6rpx;
    border-radius: 6rpx;
    background: $theme-color;
  }
}

.panel {
  margin: 20rpx 24rpx 0;
  padding: 24rpx;
  border-radius: $smallRadius;
  background: $color-surface;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12rpx;
  }

  &__title {
    font-size: 27rpx;
    font-weight: 500;
    color: $text-secondary;
  }

  &__action {
    padding: 6rpx 20rpx;
    border-radius: 999rpx;
    background: $theme-soft;
    font-size: 23rpx;
    color: $theme-color;
  }
}

.rows {
  &__item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 80rpx;
    border-bottom: 1rpx solid $color-border;
  }

  &__label {
    font-size: 26rpx;
    color: $text-muted;
  }

  &__value {
    font-size: 26rpx;
    color: $text-title;
  }
}

.note {
  margin-top: 20rpx;
  padding: 20rpx;
  border-radius: $smallRadius;
  background: $color-surface-soft;

  &__text {
    font-size: 23rpx;
    line-height: 1.6;
    color: $text-muted;
  }
}

.form {
  margin-bottom: 16rpx;
  padding: 8rpx 0 4rpx;

  &__date {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 78rpx;
  }

  &__set {
    display: flex;
    align-items: center;
    margin-top: 12rpx;
  }

  &__input {
    flex: 1;
    height: 76rpx;
    padding: 0 18rpx;
    border-radius: $smallRadius;
    background: $color-surface-soft;
    font-size: 26rpx;
    color: $text-title;
  }

  &__x {
    margin: 0 14rpx;
    font-size: 24rpx;
    color: $text-weak;
  }

  &__del {
    margin-left: 14rpx;
    font-size: 23rpx;
    color: $text-muted;
  }

  &__actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 20rpx;
  }

  &__add {
    font-size: 24rpx;
    color: $text-secondary;
  }

  &__save {
    padding: 12rpx 40rpx;
    border-radius: 999rpx;
    background: $theme-color;
    font-size: 25rpx;
    color: #ffffff;
  }
}

.rec {
  padding: 18rpx 0;
  border-bottom: 1rpx solid $color-border;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__date {
    font-size: 26rpx;
    font-weight: 500;
    color: $text-title;
  }

  &__meta {
    font-size: 21rpx;
    color: $text-muted;
  }

  &__sets {
    display: block;
    margin-top: 8rpx;
    font-size: 22rpx;
    line-height: 1.5;
    color: $text-secondary;
  }
}

.chart {
  display: flex;
  align-items: flex-end;
  padding: 12rpx 0 0;

  &__col {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  &__value {
    font-size: 18rpx;
    color: $text-weak;
  }

  &__bar-wrap {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    width: 100%;
    height: 240rpx;
    margin-top: 8rpx;
  }

  &__bar {
    width: 28rpx;
    border-radius: 8rpx 8rpx 0 0;
    background: $theme-color;
  }

  &__date {
    margin-top: 10rpx;
    font-size: 18rpx;
    color: $text-weak;
  }
}

.pin {
  padding: 40rpx 24rpx;
  border-radius: $smallRadius;
  border: 2rpx dashed $color-border;
  text-align: center;

  &__title {
    display: block;
    font-size: 30rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__desc {
    display: block;
    margin-top: 12rpx;
    font-size: 23rpx;
    color: $text-muted;
  }

  &--on {
    border-color: $theme-line;
    background: $theme-soft;
  }
}

.section {
  margin-top: 20rpx;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12rpx 24rpx;
  }

  &__title {
    font-size: 28rpx;
    font-weight: 500;
    color: $text-secondary;
  }

  &__count {
    font-size: 22rpx;
    color: $text-weak;
  }
}

.rail {
  white-space: nowrap;

  &__inner {
    display: inline-flex;
    padding: 0 24rpx;
  }

  &__item {
    flex-shrink: 0;
    width: 168rpx;
    margin-right: 16rpx;
    padding: 12rpx;
    border-radius: $smallRadius;
    background: $color-surface;
    border: 2rpx solid transparent;
    box-sizing: border-box;

    &--on {
      border-color: $theme-color;
      background: $theme-soft;
    }
  }

  &__img {
    width: 144rpx;
    height: 144rpx;
    background: #ffffff;
    border-radius: 12rpx;
  }

  &__name {
    display: block;
    margin-top: 10rpx;
    font-size: 22rpx;
    line-height: 1.3;
    color: $text-body;
    white-space: normal;
  }
}
</style>
