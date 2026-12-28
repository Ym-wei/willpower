<template>
  <view class="page">
    <view :style="{ height: `${statusBarHeight}px` }" />

    <!-- 顶部行：返回 + 朋友入口 + 更多（对齐训记训练页顶部） -->
    <view class="topbar">
      <view class="topbar__back" @click="goBack">
        <text class="iconfont icon-Left" />
      </view>
      <view class="topbar__right">
        <view class="friend">
          <text class="iconfont icon-personal friend__icon" />
          <text class="friend__text">朋友</text>
          <view class="top-dots">
            <view class="top-dots__dot" />
            <view class="top-dots__dot" />
            <view class="top-dots__dot" />
          </view>
        </view>
      </view>
    </view>

    <!-- 官方计划 / 个人模版 / 个人计划 -->
    <view class="tabs">
      <text class="tabs__item" @click="showPending">官方计划</text>
      <view class="tabs__item tabs__item--active">
        <text class="tabs__label">个人模版</text>
        <view class="tabs__underline" />
      </view>
      <text class="tabs__item" @click="showPending">个人计划</text>
    </view>

    <scroll-view class="body" scroll-y :show-scrollbar="false">
      <view v-for="section in sections" :key="section.id" class="folder">
        <view class="folder__head" @click="toggle(section.id)">
          <text class="iconfont icon-Right folder__chevron" />
          <text class="folder__title">{{ section.name }}({{ section.count }})</text>
          <view class="folder__pill" @click.stop="openFolderMenu(section)">
            <view class="folder__pill-dot" />
            <view class="folder__pill-dot" />
            <view class="folder__pill-dot" />
          </view>
        </view>

        <view v-show="!isCollapsed(section.id)" class="grid">
          <view v-for="tpl in section.items" :key="tpl.id" class="tpl-card" @click="openDetail(tpl.id)">
            <view class="tpl-card__head">
              <text class="tpl-card__title">{{ tpl.name }}</text>
              <view class="tpl-card__gear" @click.stop="openCardMenu(tpl.id)" />
            </view>
            <text class="tpl-card__desc">{{ movementText(tpl) }}</text>
          </view>
        </view>

        <view v-if="!isCollapsed(section.id) && !section.items.length" class="folder__empty">
          <text>文件夹里还没有模版，点右侧 ••• 新建</text>
        </view>
      </view>

      <view class="add-folder" @click="promptNewFolder">
        <text class="add-folder__plus">+</text>
        <text class="add-folder__text">新增文件夹</text>
      </view>

      <view class="tail" />
    </scroll-view>

    <!-- 最小化后的「训练进行中」悬浮球 -->
    <view v-if="activeText" class="active-ball" @click="resumeWorkout">
      <view class="active-ball__dot" />
      <text class="active-ball__label">训练进行中 {{ activeText }}</text>
    </view>

    <!-- 通用菜单（模板齿轮 / 文件夹 •••） -->
    <view v-if="sheet" class="menu-mask" @click="sheet = null">
      <view class="action-sheet" @click.stop>
        <view class="action-sheet__title">{{ sheet.title }}</view>
        <view
          v-for="(item, idx) in sheet.items"
          :key="idx"
          class="action-item"
          :class="{ 'action-item--danger': item.danger }"
          @click="runSheetItem(item)"
        >
          <text>{{ item.label }}</text>
        </view>
        <view class="action-sheet__cancel" @click="sheet = null">取消</view>
      </view>
    </view>

    <!-- 移动模板到文件夹 -->
    <view v-if="moveTplId" class="menu-mask" @click="moveTplId = ''">
      <view class="action-sheet" @click.stop>
        <view class="action-sheet__title">移动到</view>
        <view class="action-item" @click="doMove('', '')"><text>我的模版集（未分组）</text></view>
        <view v-for="folder in folderOptions" :key="folder.id" class="action-item" @click="doMove(folder.id, folder.name)">
          <text>{{ folder.name }}</text>
        </view>
        <view class="action-sheet__cancel" @click="moveTplId = ''">取消</view>
      </view>
    </view>

    <!-- 输入弹窗（新增/重命名文件夹） -->
    <view v-if="promptState.open" class="menu-mask" @click="closePrompt">
      <view class="prompt-card" @click.stop>
        <text class="prompt-card__title">{{ promptState.title }}</text>
        <input
          v-model="promptState.value"
          class="prompt-card__input"
          :placeholder="promptState.placeholder"
          placeholder-class="prompt-card__ph"
          :focus="promptState.open"
          confirm-type="done"
          @confirm="confirmPrompt"
        />
        <view class="prompt-card__actions">
          <view class="prompt-card__btn" @click="closePrompt"><text>取消</text></view>
          <view class="prompt-card__btn prompt-card__btn--primary" @click="confirmPrompt"><text>确定</text></view>
        </view>
      </view>
    </view>

    <!-- 官方模板快捷弹层：尺寸/结构按 720×1280 真机控件坐标还原 -->
    <view v-if="sheetTpl" class="sheet-mask" @click="closeSheet">
      <view class="sheet" @click.stop>
        <view class="sheet__head">
          <view class="sheet__view-toggle">列表</view>
          <text class="sheet__title">{{ sheetTpl.name }}</text>
          <view class="sheet__close" @click="closeSheet">
            <text class="iconfont icon-guanbi" />
          </view>
        </view>

        <scroll-view class="sheet__scroller" scroll-x :show-scrollbar="false">
          <view class="sheet__cards">
            <view v-for="(movement, index) in sheetTpl.movements" :key="movement.key" class="move-card">
              <view class="move-card__badge">{{ index + 1 }}</view>
              <image
                v-if="thumbOf(movement.key)"
                class="move-card__img"
                :src="thumbOf(movement.key)"
                mode="aspectFit"
              />
              <view v-else class="move-card__ph">{{ movement.name.slice(0, 1) }}</view>
              <text class="move-card__name">{{ movement.name }}</text>
              <text class="move-card__sets">{{ workingSets(movement) }} 组</text>
            </view>
          </view>
        </scroll-view>

        <view class="sheet__grow">
          <view class="grow-icon" />
          <text class="grow-label">智能成长模式</text>
          <view class="grow-help"><text>?</text></view>
          <view class="grow-switch"><view class="grow-switch__knob" /></view>
        </view>

        <view class="sheet__actions">
          <view class="sheet__btn sheet__btn--edit" @click="editTemplate">编辑模版</view>
          <view class="sheet__btn sheet__btn--start" @click="startWorkout">用模版开始训练</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import {
  createFolder,
  deleteFolder,
  deleteTemplate,
  duplicateTemplate,
  getTemplateFolders,
  getTemplates,
  moveTemplate,
  renameFolder,
  type TemplateFolder,
  type WorkoutTemplate,
} from '@/shared/utils/templateStore'
import { getActiveSession, formatDuration } from '@/shared/utils/workoutSession'
import { getExerciseMedia } from '@/shared/utils/exerciseMedia'

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0

const MINE_ID = '__mine__'
/** 官方文件夹展示顺序（新版三分在前、有氧在后），其余新文件夹按创建顺序追加 */
const OFFICIAL_FOLDER_ORDER = ['1749899626078', '1731580472501']

const templates = ref<WorkoutTemplate[]>([])
const folders = ref<TemplateFolder[]>([])
const collapsedMap = ref<Record<string, boolean>>({})

interface Section {
  id: string
  name: string
  count: number
  items: WorkoutTemplate[]
}

const sections = computed<Section[]>(() => {
  const list = templates.value
  const result: Section[] = []

  /** 真机取证：文件夹内按模板创建顺序（数字 id 升序）排列 */
  const byOfficialOrder = (a: WorkoutTemplate, b: WorkoutTemplate) => {
    const ia = Number(a.id)
    const ib = Number(b.id)
    if (Number.isFinite(ia) && Number.isFinite(ib) && ia !== ib) return ia - ib
    return 0
  }

  const ordered = folders.value.slice().sort((a, b) => {
    const ia = OFFICIAL_FOLDER_ORDER.indexOf(a.id)
    const ib = OFFICIAL_FOLDER_ORDER.indexOf(b.id)
    if (ia >= 0 && ib >= 0) return ia - ib
    if (ia >= 0) return -1
    if (ib >= 0) return 1
    return 0
  })

  ordered.forEach((folder) => {
    const items = list
      .filter((tpl) => tpl.folderId === folder.id)
      .slice()
      .sort(byOfficialOrder)
    result.push({ id: folder.id, name: folder.name, count: items.length, items })
  })

  const ungrouped = list
    .filter((tpl) => !tpl.folderId)
    .slice()
    .sort(byOfficialOrder)
  if (ungrouped.length) {
    result.push({ id: MINE_ID, name: '我的模版集', count: ungrouped.length, items: ungrouped })
  }

  return result
})

const isCollapsed = (id: string) => !!collapsedMap.value[id]

const toggle = (id: string) => {
  collapsedMap.value = { ...collapsedMap.value, [id]: !collapsedMap.value[id] }
}

const movementText = (tpl: WorkoutTemplate) => tpl.movements.map((movement) => movement.name).join(',')

/** 官方组数不含热身组（setType === '热'），与训记模板弹层一致 */
const workingSets = (movement: WorkoutTemplate['movements'][number]) =>
  movement.sets.filter((set) => set.setType !== '热').length

/** 官方模板快捷弹层（真机取证：点卡片弹出居中浮动卡片） */
const sheetTpl = ref<WorkoutTemplate | null>(null)

const openDetail = (id: string) => {
  const tpl = templates.value.find((item) => item.id === id) || getTemplates().find((item) => item.id === id)
  if (tpl) sheetTpl.value = tpl
}

const closeSheet = () => {
  sheetTpl.value = null
}

const thumbOf = (key: string) => getExerciseMedia(key).image

const startWorkout = () => {
  if (!sheetTpl.value) return
  const id = sheetTpl.value.id
  sheetTpl.value = null
  uni.navigateTo({ url: `/pages/workout/index?templateId=${id}` })
}

const editTemplate = () => {
  if (!sheetTpl.value) return
  const id = sheetTpl.value.id
  sheetTpl.value = null
  uni.navigateTo({ url: `/pages/template/edit/index?id=${id}` })
}

const goBack = () => {
  uni.navigateBack({ fail: () => uni.reLaunch({ url: '/pages/mine/index' }) })
}

const showPending = () => {
  uni.showToast({ title: '该板块待逐页对标', icon: 'none' })
}

/** ===== 模板齿轮 / 文件夹 ••• 菜单 ===== */
interface SheetItem {
  label: string
  danger?: boolean
  run: () => void
}

const sheet = ref<{ title: string; items: SheetItem[] } | null>(null)
const moveTplId = ref('')

const runSheetItem = (item: SheetItem) => {
  sheet.value = null
  item.run()
}

const pending = (label: string) => {
  uni.showToast({ title: `「${label}」暂未开放`, icon: 'none' })
}

const refresh = () => {
  templates.value = getTemplates().slice()
  folders.value = getTemplateFolders(templates.value)
  const initial: Record<string, boolean> = { [MINE_ID]: true }
  collapsedMap.value = initial
}

const openCardMenu = (id: string) => {
  const tpl = templates.value.find((item) => item.id === id)
  if (!tpl) return
  sheet.value = {
    title: tpl.name,
    items: [
      { label: '分享给别人', run: () => pending('分享给别人') },
      { label: '安排到周期', run: () => pending('安排到周期') },
      { label: '编辑', run: () => uni.navigateTo({ url: `/pages/template/edit/index?id=${tpl.id}` }) },
      { label: '复制', run: () => copyTemplate(tpl.id) },
      { label: '移动', run: () => (moveTplId.value = tpl.id) },
      { label: '导入日历', run: () => pending('导入日历') },
      { label: '删除', danger: true, run: () => confirmDeleteTemplate(tpl) },
    ],
  }
}

const copyTemplate = (id: string) => {
  const copy = duplicateTemplate(id)
  if (!copy) return
  refresh()
  uni.showToast({ title: `已复制为「${copy.name}」`, icon: 'none' })
}

const confirmDeleteTemplate = (tpl: WorkoutTemplate) => {
  uni.showModal({
    title: '删除模版',
    content: `确定删除「${tpl.name}」吗？删除后不可恢复`,
    confirmText: '删除',
    confirmColor: '#ff3b30',
    success: (res) => {
      if (!res.confirm) return
      deleteTemplate(tpl.id)
      refresh()
      uni.showToast({ title: '已删除', icon: 'none' })
    },
  })
}

const folderOptions = computed(() => folders.value)

const doMove = (folderId: string, folderName: string) => {
  const id = moveTplId.value
  moveTplId.value = ''
  if (!id) return
  moveTemplate(id, folderId, folderName)
  refresh()
  uni.showToast({ title: folderName ? `已移动到「${folderName}」` : '已移回我的模版集', icon: 'none' })
}

const openFolderMenu = (section: Section) => {
  const createNew = () =>
    uni.navigateTo({
      url: `/pages/template/edit/index?folderId=${section.id === MINE_ID ? '' : section.id}&folderName=${encodeURIComponent(
        section.id === MINE_ID ? '' : section.name
      )}`,
    })

  if (section.id === MINE_ID) {
    sheet.value = { title: section.name, items: [{ label: '新建模版', run: createNew }] }
    return
  }

  sheet.value = {
    title: section.name,
    items: [
      { label: '新建模版', run: createNew },
      { label: '重命名', run: () => openPrompt('重命名文件夹', section.name, '文件夹名称', (value) => renameFolder(section.id, value)) },
      { label: '删除文件夹', danger: true, run: () => confirmDeleteFolder(section) },
    ],
  }
}

const confirmDeleteFolder = (section: Section) => {
  uni.showModal({
    title: '删除文件夹',
    content: `删除「${section.name}」后，里面的模版会回到「我的模版集」`,
    confirmText: '删除',
    confirmColor: '#ff3b30',
    success: (res) => {
      if (!res.confirm) return
      deleteFolder(section.id)
      refresh()
      uni.showToast({ title: '已删除文件夹', icon: 'none' })
    },
  })
}

/** ===== 输入弹窗 ===== */
const promptState = ref({
  open: false,
  title: '',
  value: '',
  placeholder: '',
  onConfirm: null as ((value: string) => void) | null,
})

const openPrompt = (title: string, value: string, placeholder: string, onConfirm: (value: string) => void) => {
  promptState.value = { open: true, title, value, placeholder, onConfirm }
}

const closePrompt = () => {
  promptState.value = { ...promptState.value, open: false, onConfirm: null }
}

const confirmPrompt = () => {
  const value = promptState.value.value.trim()
  if (!value) {
    uni.showToast({ title: '名称不能为空', icon: 'none' })
    return
  }
  const callback = promptState.value.onConfirm
  closePrompt()
  callback?.(value)
  refresh()
}

const promptNewFolder = () => {
  openPrompt('新增文件夹', '', '文件夹名称', (value) => {
    createFolder(value)
    uni.showToast({ title: `已新建「${value}」`, icon: 'none' })
  })
}

/** ===== 最小化后恢复训练 ===== */
const activeText = ref('')

const refreshActive = () => {
  const active = getActiveSession()
  activeText.value = active ? formatDuration(active.elapsed) : ''
}

const resumeWorkout = () => {
  uni.navigateTo({ url: '/pages/workout/index?resume=1' })
}

onShow(() => {
  refresh()
  refreshActive()
})
</script>

<style lang="scss" scoped>
$official-blue: #007aff;
$gear-blue: #3897fe;
$page-bg: #f0f0f0;
$card-bg: #fcfcfc;
$title: #303030;
$card-title: #383838;
$body-gray: #737373;
$chevron: #b1b1b1;

.page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: $page-bg;
}

.topbar {
  flex-shrink: 0;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24rpx;

  &__back {
    width: 64rpx;
    height: 64rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    .iconfont {
      font-size: 38rpx;
      color: $title;
    }
  }

  &__right {
    display: flex;
    align-items: center;
  }
}

.friend {
  display: flex;
  align-items: center;

  &__icon {
    font-size: 42rpx;
    color: $title;
    margin-right: 12rpx;
  }

  &__text {
    font-size: 32rpx;
    color: $title;
    margin-right: 28rpx;
  }
}

.top-dots {
  display: flex;
  align-items: center;

  &__dot {
    width: 12rpx;
    height: 12rpx;
    border-radius: 50%;
    background: #111111;
    margin-left: 8rpx;
  }
}

.tabs {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding: 18rpx 40rpx 26rpx;

  &__item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 31rpx;
    color: #c6c6cc;
  }

  &__item--active {
    color: #000000;
  }

  &__label {
    font-size: 42rpx;
    font-weight: 700;
    line-height: 1.2;
  }

  &__underline {
    width: 58rpx;
    height: 8rpx;
    border-radius: 4rpx;
    background: #000000;
    margin-top: 14rpx;
  }
}

.body {
  flex: 1;
  min-height: 0;
}

.folder {
  margin-bottom: 8rpx;

  &__head {
    position: relative;
    display: flex;
    align-items: center;
    padding: 22rpx 40rpx 20rpx 44rpx;
  }

  &__chevron {
    font-size: 34rpx;
    color: $chevron;
    margin-right: 14rpx;
  }

  &__title {
    font-size: 42rpx;
    font-weight: 700;
    color: $title;
    line-height: 1.2;
  }

  &__pill {
    margin-left: auto;
    width: 82rpx;
    height: 48rpx;
    border-radius: 24rpx;
    background: #dce9fb;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__pill-dot {
    width: 11rpx;
    height: 11rpx;
    border-radius: 50%;
    background: $official-blue;
    margin: 0 4rpx;
  }
}

.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 28rpx 30rpx;
  padding: 6rpx 40rpx 12rpx;
}

.tpl-card {
  min-height: 286rpx;
  box-sizing: border-box;
  padding: 26rpx 24rpx 24rpx;
  border-radius: 28rpx;
  background: $card-bg;
  display: flex;
  flex-direction: column;

  &:active {
    opacity: 0.88;
  }

  &__head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
  }

  &__title {
    flex: 1;
    min-width: 0;
    font-size: 38rpx;
    font-weight: 600;
    color: $card-title;
    line-height: 1.25;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__gear {
    flex-shrink: 0;
    width: 42rpx;
    height: 42rpx;
    margin-left: 12rpx;
    margin-top: 2rpx;
    background-repeat: no-repeat;
    background-position: center;
    background-size: contain;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%233897FE'%3E%3Cpath fill-rule='evenodd' d='M11.078 2.25c-.917 0-1.687.69-1.792 1.604l-.09.786a.75.75 0 0 1-.533.635 7.5 7.5 0 0 0-.978.566.75.75 0 0 1-.81-.057l-.64-.46c-.747-.536-1.79-.32-2.27.47l-.85 1.473c-.48.83-.2 1.88.62 2.37l.7.416a.75.75 0 0 1 .37.65c-.01.34-.01.68 0 1.02a.75.75 0 0 1-.37.65l-.7.416c-.82.49-1.1 1.54-.62 2.37l.85 1.473c.48.79 1.523 1.006 2.27.47l.64-.46a.75.75 0 0 1 .81-.057c.32.2.646.39.978.566a.75.75 0 0 1 .533.635l.09.786c.105.914.875 1.604 1.792 1.604h1.704c.917 0 1.687-.69 1.792-1.604l.09-.786a.75.75 0 0 1 .533-.635c.332-.176.658-.366.978-.566a.75.75 0 0 1 .81.057l.64.46c.747.536 1.79.32 2.27-.47l.85-1.473c.48-.83.2-1.88-.62-2.37l-.7-.416a.75.75 0 0 1-.37-.65c.01-.34.01-.68 0-1.02a.75.75 0 0 1 .37-.65l.7-.416c.82-.49 1.1-1.54.62-2.37l-.85-1.473c-.48-.79-1.523-1.006-2.27-.47l-.64.46a.75.75 0 0 1-.81.057 7.5 7.5 0 0 0-.978-.566.75.75 0 0 1-.533-.635l-.09-.786c-.105-.914-.875-1.604-1.792-1.604h-1.704ZM12 15.75a3.75 3.75 0 1 1 0-7.5 3.75 3.75 0 0 1 0 7.5Z' clip-rule='evenodd'/%3E%3C/svg%3E");
  }

  &__desc {
    margin-top: 26rpx;
    font-size: 27rpx;
    line-height: 1.55;
    color: $body-gray;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 4;
    overflow: hidden;
  }
}

.add-folder {
  margin: 14rpx 40rpx 0;
  height: 96rpx;
  border-radius: 24rpx;
  border: 2rpx dashed #d4d4d4;
  display: flex;
  align-items: center;
  justify-content: center;

  &:active {
    opacity: 0.7;
  }

  &__plus {
    font-size: 36rpx;
    color: $body-gray;
    margin-right: 10rpx;
    line-height: 1;
  }

  &__text {
    font-size: 28rpx;
    color: $body-gray;
  }
}

.tail {
  height: 60rpx;
}

/* ===== 官方模板快捷弹层（尺寸按 720×1280 真机坐标换算） ===== */
.sheet-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 50;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
}

.sheet {
  width: 683rpx;
  max-height: 920rpx;
  background: #efefef;
  border-radius: 40rpx;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.sheet__head {
  position: relative;
  flex-shrink: 0;
  height: 120rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 34rpx;
  border-bottom: 1rpx solid rgba(0, 0, 0, 0.06);
}

.sheet__view-toggle {
  width: 92rpx;
  height: 58rpx;
  border-radius: 29rpx;
  background: #d9d9de;
  color: #111111;
  font-size: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sheet__title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  max-width: 380rpx;
  font-size: 44rpx;
  font-weight: 700;
  color: #000000;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.sheet__close {
  width: 66rpx;
  height: 66rpx;
  border-radius: 50%;
  background: #d9d9de;
  display: flex;
  align-items: center;
  justify-content: center;

  .iconfont {
    font-size: 30rpx;
    color: #333333;
  }
}

.sheet__scroller {
  flex-shrink: 0;
  height: 348rpx;
}

.sheet__cards {
  display: inline-flex;
  gap: 24rpx;
  height: 348rpx;
  padding: 24rpx 26rpx;
  box-sizing: border-box;
}

.move-card {
  position: relative;
  width: 302rpx;
  height: 285rpx;
  flex-shrink: 0;
  background: #ffffff;
  border-radius: 28rpx;
}

.move-card__badge {
  position: absolute;
  left: 14rpx;
  top: 14rpx;
  z-index: 2;
  min-width: 34rpx;
  height: 36rpx;
  padding: 0 6rpx;
  border-radius: 8rpx;
  background: #8e8e93;
  color: #ffffff;
  font-size: 22rpx;
  line-height: 36rpx;
  text-align: center;
}

.move-card__img {
  position: absolute;
  top: 30rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 104rpx;
  height: 104rpx;
}

.move-card__ph {
  position: absolute;
  top: 30rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 104rpx;
  height: 104rpx;
  border-radius: 50%;
  background: #f0f0f0;
  color: #737373;
  font-size: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.move-card__name {
  position: absolute;
  left: 20rpx;
  right: 20rpx;
  bottom: 52rpx;
  font-size: 30rpx;
  color: #111111;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.move-card__sets {
  position: absolute;
  left: 20rpx;
  bottom: 18rpx;
  font-size: 24rpx;
  color: #8e8e93;
}

.sheet__grow {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding: 22rpx 42rpx 6rpx;
}

.grow-icon {
  width: 50rpx;
  height: 50rpx;
  margin-right: 16rpx;
  border-radius: 50%;
  background-color: #dce9fb;
  background-repeat: no-repeat;
  background-position: center;
  background-size: 32rpx 32rpx;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236F9FD8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 15L15 3l6 6L9 21z'/%3E%3Cpath d='M7 11l2 2M10 8l2 2M13 5l2 2'/%3E%3C/svg%3E");
}

.grow-label {
  font-size: 30rpx;
  color: #111111;
}

.grow-help {
  width: 34rpx;
  height: 34rpx;
  margin-left: 12rpx;
  border-radius: 50%;
  border: 2rpx solid #8e8e93;
  color: #8e8e93;
  font-size: 22rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.grow-switch {
  position: relative;
  margin-left: auto;
  width: 94rpx;
  height: 54rpx;
  border-radius: 27rpx;
  background: #3a3a3c;
}

.grow-switch__knob {
  position: absolute;
  left: 4rpx;
  top: 4rpx;
  width: 46rpx;
  height: 46rpx;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 2rpx 6rpx rgba(0, 0, 0, 0.2);
}

.sheet__actions {
  flex-shrink: 0;
  display: flex;
  gap: 24rpx;
  padding: 24rpx 34rpx 34rpx;
}

.sheet__btn {
  height: 101rpx;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;

  &:active {
    opacity: 0.9;
  }

  &--edit {
    width: 196rpx;
    flex-shrink: 0;
    background: #ffffff;
    color: #111111;
  }

  &--start {
    flex: 1;
    background: #007aff;
    color: #ffffff;
    font-weight: 600;
  }
}

/* ===== 文件夹空态 ===== */
.folder__empty {
  padding: 10rpx 40rpx 26rpx;
  font-size: 26rpx;
  color: $body-gray;
}

/* ===== 最小化悬浮球 ===== */
.active-ball {
  position: fixed;
  right: 20rpx;
  bottom: calc(40rpx + env(safe-area-inset-bottom));
  z-index: 40;
  display: flex;
  align-items: center;
  height: 84rpx;
  padding: 0 30rpx 0 24rpx;
  border-radius: 42rpx;
  background: #2c2c2e;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.25);

  &__dot {
    width: 16rpx;
    height: 16rpx;
    border-radius: 50%;
    background: #34c759;
    margin-right: 12rpx;
  }

  &__label {
    font-size: 28rpx;
    font-weight: 600;
    color: #ffffff;
    font-variant-numeric: tabular-nums;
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
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-sheet {
  width: 600rpx;
  max-height: 80vh;
  overflow-y: auto;
  padding: 10rpx 0;
  border-radius: 36rpx;
  background: #ffffff;

  &__title {
    padding: 24rpx 36rpx 18rpx;
    text-align: center;
    font-size: 30rpx;
    color: #8e8e93;
    border-bottom: 1rpx solid #ededed;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__cancel {
    height: 96rpx;
    line-height: 96rpx;
    text-align: center;
    font-size: 32rpx;
    color: #8e8e93;
    border-top: 1rpx solid #ededed;
    margin-top: 8rpx;
  }
}

.action-item {
  height: 98rpx;
  line-height: 98rpx;
  text-align: center;
  font-size: 34rpx;
  color: #111111;

  &:active {
    background: #f5f5f5;
  }

  &--danger {
    color: #ff3b30;
  }
}

.prompt-card {
  width: 600rpx;
  padding: 40rpx 34rpx 30rpx;
  box-sizing: border-box;
  border-radius: 36rpx;
  background: #ffffff;

  &__title {
    display: block;
    text-align: center;
    font-size: 36rpx;
    font-weight: 700;
    color: #111111;
  }

  &__input {
    margin-top: 34rpx;
    height: 92rpx;
    padding: 0 26rpx;
    border-radius: 20rpx;
    background: #f0f0f3;
    font-size: 34rpx;
    color: #111111;
  }

  &__ph {
    color: #a8a8ad;
  }

  &__actions {
    display: flex;
    margin-top: 40rpx;
  }

  &__btn {
    flex: 1;
    height: 88rpx;
    border-radius: 22rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32rpx;
    background: #f0f0f3;
    color: #3a3a3c;

    &--primary {
      margin-left: 20rpx;
      background: #007aff;
      color: #ffffff;
      font-weight: 600;
    }
  }
}
</style>
