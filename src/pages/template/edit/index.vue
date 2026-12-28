<template>
  <view class="wrapper" :style="[themeVarsRef]">
    <view :style="{ height: `${statusBarHeight}px` }" />

    <view class="topbar">
      <view class="topbar__back" @click="goBack">返回</view>
      <text class="topbar__title">模版编辑</text>
      <view class="topbar__save" @click="save">保存</view>
    </view>

    <view class="name-row">
      <view class="name-row__pen" />
      <input
        v-model="name"
        class="name-row__input"
        placeholder="模版名称"
        placeholder-class="name-row__ph"
        confirm-type="done"
      />
      <text class="name-row__stat">{{ totalSets }}组 {{ draft.length }}动作</text>
    </view>

    <scroll-view class="body" scroll-y :show-scrollbar="false">
      <view
        v-for="(movement, mi) in draft"
        :key="movement.key + '-' + mi"
        class="card"
        :class="{ 'card--open': openIndex === mi }"
      >
        <view class="card__head" @click="toggleOpen(mi)">
          <view class="card__thumb">
            <image
              v-if="thumbOf(movement.key)"
              class="card__img"
              :src="thumbOf(movement.key)"
              mode="aspectFit"
              lazy-load
            />
            <text v-else class="card__ph">{{ movement.name.slice(0, 1) }}</text>
          </view>
          <view class="card__main">
            <view class="card__line">
              <text class="card__name">{{ movement.name }}</text>
              <text class="card__volume">{{ volumeText(movement) }}</text>
              <view class="card__divider" />
              <view class="card__gear" @click.stop="openMoveMenu(mi)" />
            </view>
            <text class="card__sets">{{ movement.cardio ? cardioText(movement) : `${movement.sets.length}组` }}</text>
          </view>
        </view>

        <view v-if="openIndex === mi" class="card__panel">
          <input
            v-model="movement.note"
            class="card__note"
            placeholder="点击输入备注"
            placeholder-class="card__note-ph"
          />

          <view class="clock-chip">
            <view class="clock-chip__tick"><text>✓</text></view>
            <text class="clock-chip__text">每组计时</text>
          </view>

          <view v-for="(set, si) in movement.sets" :key="si" class="set-row">
            <view class="set-row__index" :class="{ 'set-row__index--warm': set.warm }">
              {{ set.warm ? '热' : si + 1 }}
            </view>
            <view class="cell">
              <text class="cell__unit">{{ movement.cardio ? 'km' : 'kg' }}</text>
              <input v-model="set.weight" class="cell__input" type="digit" />
            </view>
            <view v-if="!movement.cardio" class="cell">
              <text class="cell__unit">次</text>
              <input v-model="set.reps" class="cell__input" type="number" />
            </view>
            <view v-else class="cell">
              <text class="cell__unit">用时</text>
              <input v-model="set.duration" class="cell__input" type="text" placeholder="mm:ss" placeholder-class="cell__ph" />
            </view>
            <view class="set-row__more" @click.stop="openSetMenu(mi, si)">
              <text class="set-row__dots">•••</text>
            </view>
          </view>

          <view class="add-set" @click="addSet(mi)">
            <text class="add-set__plus">＋</text>
            <text>添加一组</text>
          </view>
        </view>
      </view>

      <view v-if="!draft.length" class="empty-tip">还没有动作，点底部「添加动作」开始</view>
      <view class="tail" />
    </scroll-view>

    <view class="footer">
      <view class="footer__item" @click="colorOpen = true">
        <text class="footer__emoji footer__emoji--palette">🎨</text>
        <text class="footer__label">模版配色</text>
      </view>
      <view class="footer__item" @click="startTrain">
        <text class="footer__emoji footer__emoji--run">🏃</text>
        <text class="footer__label">开始训练</text>
      </view>
      <view class="footer__item" @click="addMovements">
        <view class="footer__plus"><text>＋</text></view>
        <text class="footer__label">添加动作</text>
      </view>
      <view class="footer__item footer__item--vol">
        <text class="footer__vol">{{ totalVolumeText }}</text>
        <text class="footer__label">容量</text>
      </view>
    </view>

    <!-- 组操作菜单 -->
    <view v-if="setMenu" class="menu-mask" @click="setMenu = null">
      <view class="menu-card menu-card--set" @click.stop>
        <view class="menu-item" @click="copySet"><text>复制本组</text></view>
        <view class="menu-item" @click="toggleWarmSet">
          <text>{{ currentSet?.warm ? '取消热身组' : '热身组' }}</text>
        </view>
        <view class="menu-item menu-item--danger" @click="deleteSet"><text>删除</text></view>
      </view>
    </view>

    <!-- 动作操作菜单 -->
    <view v-if="moveMenu !== null" class="menu-mask" @click="moveMenu = null">
      <view class="menu-card menu-card--move" @click.stop>
        <view class="menu-item" @click="openRestDialog">
          <text class="menu-item__ico menu-item__ico--blue">☕</text>
          <text>设置组间休息</text>
        </view>
        <view class="menu-item" @click="openSort">
          <text class="menu-item__ico menu-item__ico--blue">⇅</text>
          <text>动作排序</text>
        </view>
        <view class="menu-item" @click="replaceMovement">
          <text class="menu-item__ico menu-item__ico--blue">⇄</text>
          <text>替换动作</text>
        </view>
        <view class="menu-item menu-item--danger" @click="deleteMovement">
          <text class="menu-item__ico menu-item__ico--red">✕</text>
          <text>删除</text>
        </view>
      </view>
    </view>

    <!-- 设置组间休息 -->
    <view v-if="restDialog !== null" class="dialog-mask">
      <view class="rest-dialog">
        <view class="rest-dialog__head">
          <view class="rest-dialog__btn" @click="restDialog = null">返回</view>
          <text class="rest-dialog__title">{{ draft[restDialog]?.name }}休息时间(单位 秒)</text>
        </view>
        <text class="rest-dialog__label">热身组</text>
        <input v-model="warmRest" class="rest-dialog__input" type="number" />
        <text class="rest-dialog__label">正式组</text>
        <input v-model="normalRest" class="rest-dialog__input" type="number" />
        <view class="rest-dialog__save" @click="saveRest">保存</view>
      </view>
    </view>

    <!-- 动作排序 -->
    <view v-if="sortOpen" class="sort-page">
      <view class="sort-page__tip">
        <text class="sort-page__tip-icon">💡</text>
        <text class="sort-page__tip-text">提示：点击右侧按钮调整动作顺序</text>
      </view>
      <scroll-view class="sort-page__list" scroll-y :show-scrollbar="false">
        <view v-for="(movement, index) in sortList" :key="movement.key + '-' + index" class="sort-row">
          <view class="sort-row__thumb">
            <image
              v-if="thumbOf(movement.key)"
              class="sort-row__img"
              :src="thumbOf(movement.key)"
              mode="aspectFit"
            />
          </view>
          <text class="sort-row__name">{{ movement.name }}</text>
          <view class="sort-row__ops">
            <view class="sort-row__btn" :class="{ 'sort-row__btn--off': index === 0 }" @click="moveSort(index, -1)">↑</view>
            <view
              class="sort-row__btn"
              :class="{ 'sort-row__btn--off': index === sortList.length - 1 }"
              @click="moveSort(index, 1)"
            >
              ↓
            </view>
          </view>
        </view>
      </scroll-view>
      <view class="sort-page__bar">
        <view class="sort-page__save" @click="saveSort">保存当前排序</view>
        <view class="sort-page__cancel" @click="sortOpen = false">取消</view>
      </view>
    </view>

    <!-- 模版配色 -->
    <view v-if="colorOpen" class="color-mask" @click="colorOpen = false">
      <view class="color-dialog" @click.stop>
        <view class="color-dialog__head">
          <view class="color-dialog__clear" @click="clearColor">清空颜色</view>
          <view class="color-dialog__close" @click="colorOpen = false">✕</view>
        </view>
        <text class="color-dialog__hint">选择模版颜色</text>
        <view class="color-dialog__grid">
          <view
            v-for="item in PALETTE"
            :key="item.value"
            class="color-dialog__dot"
            :class="{ 'color-dialog__dot--on': color === item.value }"
            :style="{ background: item.value }"
            @click="pickColor(item.value)"
          />
        </view>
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
import { openExercisePicker, takePickerResult } from '@/shared/utils/exercisePicker'
import { getTemplate, saveTemplate, type WorkoutTemplate } from '@/shared/utils/templateStore'
import {
  createDraftMovement,
  draftToTemplateMovement,
  formatVolume,
  templateToEditDraft,
  type DraftMovement,
} from '@/shared/utils/workoutSession'

const PALETTE = [
  { value: '#e7fca8' },
  { value: '#a4ebeb' },
  { value: '#96ace2' },
  { value: '#fdc5b2' },
  { value: '#fcb3b7' },
  { value: '#cbb1f0' },
  { value: '#4c8bf5' },
  { value: '#f6c344' },
  { value: '#f97316' },
  { value: '#ef4444' },
  { value: '#22c55e' },
  { value: '#111111' },
]

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0

const tpl = ref<WorkoutTemplate | null>(null)
const name = ref('')
const color = ref('#4c8bf5')
const draft = ref<DraftMovement[]>([])
const openIndex = ref(-1)
const tick = ref(0)

const setMenu = ref<{ mi: number; si: number } | null>(null)
const moveMenu = ref<number | null>(null)
const restDialog = ref<number | null>(null)
const warmRest = ref('60')
const normalRest = ref('60')

const sortOpen = ref(false)
const sortList = ref<DraftMovement[]>([])
const colorOpen = ref(false)

const pickPurpose = ref<'add' | 'replace'>('add')
const replaceIndex = ref(-1)

const thumbOf = (key: string) => {
  void tick.value
  return getExerciseMedia(key).image
}

const volumeOf = (movement: DraftMovement) =>
  movement.sets.reduce((sum, set) => sum + (parseFloat(set.weight) || 0) * (parseInt(set.reps, 10) || 0), 0)

const volumeText = (movement: DraftMovement) => formatVolume(volumeOf(movement), true)

const cardioText = (movement: DraftMovement) => {
  const first = movement.sets[0]
  if (first?.weight) return `${first.weight} km`
  return `${movement.sets.length} 组`
}

const totalSets = computed(() => draft.value.reduce((sum, movement) => sum + movement.sets.length, 0))

const totalVolumeText = computed(() =>
  formatVolume(draft.value.reduce((sum, movement) => sum + volumeOf(movement), 0))
)

const currentSet = computed(() => {
  if (!setMenu.value) return null
  return draft.value[setMenu.value.mi]?.sets[setMenu.value.si] || null
})

const toggleOpen = (index: number) => {
  openIndex.value = openIndex.value === index ? -1 : index
}

const addSet = (mi: number) => {
  draft.value[mi]?.sets.push({ weight: '', reps: '', done: false })
}

const openSetMenu = (mi: number, si: number) => {
  setMenu.value = { mi, si }
}

const copySet = () => {
  if (!setMenu.value) return
  const { mi, si } = setMenu.value
  const movement = draft.value[mi]
  if (!movement) return
  movement.sets.splice(si + 1, 0, { ...movement.sets[si] })
  setMenu.value = null
}

const toggleWarmSet = () => {
  if (!setMenu.value) return
  const { mi, si } = setMenu.value
  const set = draft.value[mi]?.sets[si]
  if (set) set.warm = !set.warm
  setMenu.value = null
}

const deleteSet = () => {
  if (!setMenu.value) return
  const { mi, si } = setMenu.value
  draft.value[mi]?.sets.splice(si, 1)
  setMenu.value = null
}

const openMoveMenu = (mi: number) => {
  moveMenu.value = mi
}

const openRestDialog = () => {
  if (moveMenu.value === null) return
  restDialog.value = moveMenu.value
  const movement = draft.value[moveMenu.value]
  warmRest.value = '60'
  normalRest.value = String(movement?.restTime || 60)
  moveMenu.value = null
}

const saveRest = () => {
  if (restDialog.value === null) return
  const movement = draft.value[restDialog.value]
  if (movement) movement.restTime = parseInt(normalRest.value, 10) || 0
  restDialog.value = null
}

const openSort = () => {
  sortList.value = draft.value.map((movement) => ({ ...movement, sets: movement.sets.map((set) => ({ ...set })) }))
  sortOpen.value = true
  moveMenu.value = null
}

const moveSort = (index: number, delta: number) => {
  const target = index + delta
  if (target < 0 || target >= sortList.value.length) return
  const list = sortList.value.slice()
  const [item] = list.splice(index, 1)
  list.splice(target, 0, item)
  sortList.value = list
}

const saveSort = () => {
  draft.value = sortList.value
  sortOpen.value = false
  openIndex.value = -1
}

const replaceMovement = () => {
  if (moveMenu.value === null) return
  replaceIndex.value = moveMenu.value
  pickPurpose.value = 'replace'
  moveMenu.value = null
  openExercisePicker(false)
}

const deleteMovement = () => {
  const index = moveMenu.value
  moveMenu.value = null
  if (index === null) return
  uni.showModal({
    title: '删除动作',
    content: `确定从模版中删除「${draft.value[index]?.name || ''}」吗？`,
    success: (res) => {
      if (!res.confirm) return
      draft.value.splice(index, 1)
      openIndex.value = -1
    },
  })
}

const addMovements = () => {
  pickPurpose.value = 'add'
  openExercisePicker(true)
}

const clearColor = () => {
  color.value = '#4c8bf5'
  colorOpen.value = false
}

const pickColor = (value: string) => {
  color.value = value
  colorOpen.value = false
}

const buildTemplate = (): WorkoutTemplate | null => {
  if (!tpl.value) return null
  return {
    ...tpl.value,
    name: name.value.trim() || '未命名模版',
    color: color.value || '#4c8bf5',
    movements: draft.value.map((movement) => draftToTemplateMovement(movement)),
  }
}

const save = () => {
  if (!name.value.trim()) {
    uni.showToast({ title: '给模版起个名字', icon: 'none' })
    return
  }
  const built = buildTemplate()
  if (!built) return
  saveTemplate(built)
  uni.showToast({ title: '已保存', icon: 'none' })
  setTimeout(() => uni.navigateBack(), 300)
}

const startTrain = () => {
  if (!draft.value.length) {
    uni.showToast({ title: '先添加动作', icon: 'none' })
    return
  }
  const built = buildTemplate()
  if (!built) return
  saveTemplate(built)
  uni.navigateTo({ url: `/pages/workout/index?templateId=${built.id}` })
}

const goBack = () => {
  uni.navigateBack({ fail: () => uni.reLaunch({ url: '/pages/template/index' }) })
}

onLoad((options) => {
  const id = String(options?.id || '')
  const existing = id ? getTemplate(id) : undefined
  if (existing) {
    tpl.value = existing
    name.value = existing.name
    color.value = existing.color || '#4c8bf5'
    draft.value = templateToEditDraft(existing)
    return
  }
  // 新建模板：文件夹由模板列表页传入
  const folderId = String(options?.folderId || '')
  const folderName = decodeURIComponent(String(options?.folderName || ''))
  tpl.value = {
    id: String(Date.now()),
    name: '新模版',
    color: '#4c8bf5',
    folderId,
    folderName,
    order: 99,
    version: 1,
    movements: [],
  }
  name.value = '新模版'
  draft.value = []
})

onShow(async () => {
  await scanCachedAssets()
  tick.value++
  const picked = takePickerResult()
  if (!picked?.length) return
  if (pickPurpose.value === 'replace' && replaceIndex.value >= 0) {
    const target = draft.value[replaceIndex.value]
    if (target) {
      target.key = picked[0].key
      target.name = picked[0].name
      tick.value++
    }
  } else {
    picked.forEach((item) => draft.value.push(createDraftMovement(item)))
    openIndex.value = draft.value.length - 1
  }
})
</script>

<style lang="scss" scoped>
$blue: #007aff;
$text-main: #111111;
$text-gray: #8a8a8e;
$card-bg: #fbfbfb;
$cell-bg: #ededed;
$page-bg: #efefef;

.wrapper {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: linear-gradient(180deg, #e9e9e9 0%, #f1f1f1 30%, #efefef 100%);
}

.topbar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12rpx 26rpx 0;

  &__back,
  &__save {
    width: 100rpx;
    height: 100rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 34rpx;
    color: $text-main;
  }

  &__back {
    background: #cfcfcf;
  }

  &__save {
    background: $blue;
    color: #ffffff;
  }

  &__title {
    font-size: 38rpx;
    font-weight: 600;
    color: $text-main;
  }
}

.name-row {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding: 34rpx 30rpx 26rpx;

  &__pen {
    width: 34rpx;
    height: 34rpx;
    margin-right: 14rpx;
    flex-shrink: 0;
    background-repeat: no-repeat;
    background-position: center;
    background-size: contain;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 20h9'/%3E%3Cpath d='M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z'/%3E%3C/svg%3E");
  }

  &__input {
    flex: 1;
    min-width: 0;
    height: 64rpx;
    font-size: 38rpx;
    font-weight: 600;
    color: $text-main;
  }

  &__ph {
    color: #b5b5b5;
  }

  &__stat {
    flex-shrink: 0;
    margin-left: 16rpx;
    font-size: 26rpx;
    color: $text-gray;
  }
}

.body {
  flex: 1;
  min-height: 0;
  padding: 0 22rpx;
  box-sizing: border-box;
}

.card {
  margin: 0 0 20rpx;
  padding: 26rpx 26rpx;
  border-radius: 40rpx;
  background: $card-bg;

  &__head {
    display: flex;
    align-items: center;
  }

  &__thumb {
    width: 124rpx;
    height: 124rpx;
    flex-shrink: 0;
    margin-right: 22rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 18rpx;
    background: #ffffff;
    overflow: hidden;
  }

  &__img {
    width: 120rpx;
    height: 120rpx;
  }

  &__ph {
    font-size: 46rpx;
    color: $text-gray;
  }

  &__main {
    flex: 1;
    min-width: 0;
  }

  &__line {
    display: flex;
    align-items: center;
  }

  &__name {
    flex: 1;
    min-width: 0;
    font-size: 38rpx;
    font-weight: 500;
    color: $text-main;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__volume {
    flex-shrink: 0;
    margin-left: 12rpx;
    font-size: 26rpx;
    color: $text-gray;
  }

  &__divider {
    width: 2rpx;
    height: 30rpx;
    margin: 0 18rpx;
    background: #d8d8d8;
  }

  &__gear {
    width: 46rpx;
    height: 46rpx;
    flex-shrink: 0;
    background-repeat: no-repeat;
    background-position: center;
    background-size: contain;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23007AFF'%3E%3Cpath fill-rule='evenodd' d='M11.078 2.25c-.917 0-1.687.69-1.792 1.604l-.09.786a.75.75 0 0 1-.533.635 7.5 7.5 0 0 0-.978.566.75.75 0 0 1-.81-.057l-.64-.46c-.747-.536-1.79-.32-2.27.47l-.85 1.473c-.48.83-.2 1.88.62 2.37l.7.416a.75.75 0 0 1 .37.65c-.01.34-.01.68 0 1.02a.75.75 0 0 1-.37.65l-.7.416c-.82.49-1.1 1.54-.62 2.37l.85 1.473c.48.79 1.523 1.006 2.27.47l.64-.46a.75.75 0 0 1 .81-.057c.32.2.646.39.978.566a.75.75 0 0 1 .533.635l.09.786c.105.914.875 1.604 1.792 1.604h1.704c.917 0 1.687-.69 1.792-1.604l.09-.786a.75.75 0 0 1 .533-.635c.332-.176.658-.366.978-.566a.75.75 0 0 1 .81.057l.64.46c.747.536 1.79.32 2.27-.47l.85-1.473c.48-.83.2-1.88-.62-2.37l-.7-.416a.75.75 0 0 1-.37-.65c.01-.34.01-.68 0-1.02a.75.75 0 0 1 .37-.65l.7-.416c.82-.49 1.1-1.54.62-2.37l-.85-1.473c-.48-.79-1.523-1.006-2.27-.47l-.64.46a.75.75 0 0 1-.81.057 7.5 7.5 0 0 0-.978-.566.75.75 0 0 1-.533-.635l-.09-.786c-.105-.914-.875-1.604-1.792-1.604h-1.704ZM12 15.75a3.75 3.75 0 1 1 0-7.5 3.75 3.75 0 0 1 0 7.5Z' clip-rule='evenodd'/%3E%3C/svg%3E");
  }

  &__sets {
    display: block;
    margin-top: 14rpx;
    font-size: 26rpx;
    color: $text-gray;
  }
}

.card--open {
  padding-bottom: 22rpx;
}

.card__panel {
  margin-top: 22rpx;
}

.card__note {
  height: 64rpx;
  font-size: 30rpx;
  color: $text-main;
}

.card__note-ph {
  color: #a8a8ad;
  font-size: 30rpx;
}

.clock-chip {
  display: inline-flex;
  align-items: center;
  height: 68rpx;
  padding: 0 22rpx 0 16rpx;
  margin: 8rpx 0 18rpx;
  border-radius: 34rpx;
  background: #e6e6e6;

  &__tick {
    width: 40rpx;
    height: 40rpx;
    line-height: 40rpx;
    text-align: center;
    border-radius: 50%;
    background: #cfcfcf;
    color: #ffffff;
    font-size: 24rpx;
    margin-right: 10rpx;
  }

  &__text {
    font-size: 28rpx;
    color: #3a3a3c;
  }
}

.set-row {
  display: flex;
  align-items: center;
  margin-bottom: 16rpx;

  &__index {
    width: 80rpx;
    height: 86rpx;
    line-height: 86rpx;
    flex-shrink: 0;
    text-align: center;
    border-radius: 18rpx;
    background: $cell-bg;
    font-size: 34rpx;
    font-weight: 600;
    color: $text-main;

    &--warm {
      color: #f29a1f;
      font-size: 28rpx;
    }
  }

  &__more {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    height: 80rpx;
  }

  &__dots {
    color: $blue;
    font-size: 30rpx;
    font-weight: 700;
    letter-spacing: 2rpx;
  }
}

.cell {
  position: relative;
  width: 128rpx;
  height: 86rpx;
  margin-left: 14rpx;
  flex-shrink: 0;
  border-radius: 18rpx;
  background: $cell-bg;
  display: flex;
  align-items: center;
  justify-content: center;

  &:first-of-type {
    width: 128rpx;
  }

  &__unit {
    position: absolute;
    left: 12rpx;
    top: 8rpx;
    font-size: 20rpx;
    color: #9a9a9e;
    line-height: 1;
  }

  &__input {
    width: 100%;
    height: 100%;
    padding-top: 20rpx;
    box-sizing: border-box;
    text-align: center;
    font-size: 34rpx;
    color: $text-main;
  }

  &__ph {
    color: #b0b0b5;
    font-size: 24rpx;
  }
}

.add-set {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 72rpx;
  margin-top: 6rpx;
  border-radius: 18rpx;
  border: 2rpx dashed #d6d6d6;
  font-size: 26rpx;
  color: $text-gray;

  &__plus {
    margin-right: 8rpx;
    font-size: 30rpx;
  }
}

.empty-tip {
  padding: 120rpx 0;
  text-align: center;
  font-size: 26rpx;
  color: $text-gray;
}

.tail {
  height: 160rpx;
}

.footer {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 12rpx 8rpx calc(14rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  border-top: 1rpx solid #e2e2e2;

  &__item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    &--vol {
      justify-content: center;
    }
  }

  &__emoji {
    font-size: 46rpx;
    line-height: 1.2;

    &--palette {
      filter: saturate(0.9);
    }
  }

  &__plus {
    width: 54rpx;
    height: 54rpx;
    line-height: 50rpx;
    text-align: center;
    border-radius: 50%;
    background: $blue;
    color: #ffffff;
    font-size: 40rpx;
    font-weight: 500;
  }

  &__vol {
    font-size: 34rpx;
    font-weight: 700;
    color: $text-main;
    line-height: 54rpx;
  }

  &__label {
    margin-top: 4rpx;
    font-size: 24rpx;
    color: #4a4a4e;
  }
}

/* ===== 菜单 ===== */
.menu-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 60;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.menu-card {
  width: 400rpx;
  margin-right: 36rpx;
  padding: 8rpx 0;
  border-radius: 28rpx;
  background: #ffffff;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  height: 100rpx;
  padding: 0 34rpx;
  font-size: 32rpx;
  color: $text-main;

  &:active {
    background: #f5f5f5;
  }

  &--danger {
    border-top: 1rpx solid #ededed;
    color: #ff3b30;
  }

  &__ico {
    width: 44rpx;
    margin-right: 6rpx;
    font-size: 34rpx;

    &--blue {
      color: $blue;
    }

    &--red {
      color: #ff3b30;
    }
  }
}

/* ===== 组间休息 ===== */
.dialog-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 70;
  background: #f4f4f4;
}

.rest-dialog {
  height: 100%;
  background: #f4f4f4;

  &__head {
    display: flex;
    align-items: center;
    padding: 80rpx 30rpx 20rpx;
  }

  &__btn {
    padding: 8rpx 26rpx;
    border-radius: 999rpx;
    background: #e2e2e2;
    font-size: 28rpx;
    color: $text-main;
    margin-right: 20rpx;
  }

  &__title {
    flex: 1;
    font-size: 36rpx;
    font-weight: 700;
    color: $text-main;
  }

  &__label {
    display: block;
    padding: 30rpx 30rpx 0;
    font-size: 26rpx;
    color: #6b6b70;
  }

  &__input {
    display: block;
    margin: 16rpx 0 0;
    padding: 22rpx 30rpx;
    background: #ffffff;
    font-size: 32rpx;
    color: $text-main;
  }

  &__save {
    margin: 40rpx 30rpx 0;
    height: 88rpx;
    line-height: 88rpx;
    text-align: center;
    border-radius: 999rpx;
    background: $blue;
    color: #ffffff;
    font-size: 30rpx;
    font-weight: 600;
  }
}

/* ===== 动作排序 ===== */
.sort-page {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 80;
  display: flex;
  flex-direction: column;
  background: #dcdcdc;

  &__tip {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20rpx 24rpx;
    background: #f3f3f3;
  }

  &__tip-icon {
    margin-right: 10rpx;
    font-size: 30rpx;
  }

  &__tip-text {
    font-size: 27rpx;
    color: #4a4a4e;
  }

  &__list {
    flex: 1;
    min-height: 0;
  }

  &__bar {
    flex-shrink: 0;
    display: flex;
    height: 110rpx;
  }

  &__save,
  &__cancel {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 34rpx;
  }

  &__save {
    background: $blue;
    color: #ffffff;
    font-weight: 600;
  }

  &__cancel {
    background: #ffffff;
    color: #4a4a4e;
  }
}

.sort-row {
  display: flex;
  align-items: center;
  height: 154rpx;
  padding: 0 30rpx;
  background: #ffffff;
  border-bottom: 1rpx solid #dcdcdc;

  &__thumb {
    width: 96rpx;
    height: 96rpx;
    margin-right: 24rpx;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 14rpx;
    background: #f6f6f6;
    overflow: hidden;
  }

  &__img {
    width: 92rpx;
    height: 92rpx;
  }

  &__name {
    flex: 1;
    min-width: 0;
    font-size: 34rpx;
    color: $text-main;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__ops {
    display: flex;
    align-items: center;
  }

  &__btn {
    width: 62rpx;
    height: 62rpx;
    line-height: 58rpx;
    margin-left: 12rpx;
    text-align: center;
    border-radius: 50%;
    border: 2rpx solid #cfcfcf;
    font-size: 30rpx;
    color: #4a4a4e;

    &--off {
      opacity: 0.28;
    }
  }
}

/* ===== 模版配色 ===== */
.color-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 90;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.color-dialog {
  width: 600rpx;
  padding: 28rpx;
  border-radius: 36rpx;
  background: #111111;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__clear {
    padding: 10rpx 26rpx;
    border-radius: 999rpx;
    background: #8e8e93;
    color: #ffffff;
    font-size: 28rpx;
  }

  &__close {
    width: 58rpx;
    height: 58rpx;
    line-height: 58rpx;
    text-align: center;
    border-radius: 50%;
    background: #8e8e93;
    color: #ffffff;
    font-size: 26rpx;
  }

  &__hint {
    display: block;
    margin-top: 26rpx;
    font-size: 28rpx;
    color: #d6d6d6;
  }

  &__grid {
    display: flex;
    flex-wrap: wrap;
    margin-top: 20rpx;
  }

  &__dot {
    width: 82rpx;
    height: 82rpx;
    margin: 0 20rpx 20rpx 0;
    border-radius: 50%;
    border: 4rpx solid transparent;

    &--on {
      border-color: #ffffff;
    }
  }
}
</style>