<template>
  <view class="page">
    <common-nav-bar title="个人模板" />

    <scroll-view class="body" scroll-y :show-scrollbar="false">
      <view v-for="section in sections" :key="section.id" class="folder">
        <view class="folder__head" @click="toggle(section.id)">
          <text
            class="iconfont icon-Right folder__chevron"
            :class="{ 'folder__chevron--open': !isCollapsed(section.id) }"
          />
          <text class="folder__title">{{ section.name }}</text>
          <text class="folder__count">{{ section.count }}</text>
          <view class="folder__pill" @click.stop="openFolderMenu(section)">
            <text class="iconfont icon-gengduomore10 folder__pill-icon" />
          </view>
        </view>

        <view v-show="!isCollapsed(section.id)" class="list">
          <view v-for="tpl in section.items" :key="tpl.id" class="tpl-row" @click="openDetail(tpl.id)">
            <view class="tpl-row__main">
              <view class="tpl-row__head">
                <text class="tpl-row__title">{{ tpl.name }}</text>
                <text class="tpl-row__meta">{{ tpl.movements.length }} 个动作 · {{ totalSets(tpl) }} 组</text>
              </view>
              <text class="tpl-row__desc">{{ movementText(tpl) }}</text>
            </view>
            <text class="iconfont icon-shezhi1 tpl-row__gear" @click.stop="openCardMenu(tpl.id)" />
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

    <!-- 模板快捷弹层：common-popup 底部弹出 -->
    <common-popup
      ref="tplPopupRef"
      :title="sheetTpl?.name || ''"
      height="auto"
      no-padding
      show-bottom
      @close="onTplPopupClose"
    >
      <view v-if="sheetTpl" class="tpl-pop__grid">
        <view v-for="(movement, index) in sheetTpl.movements" :key="movement.key" class="move-card">
          <view class="move-card__badge">{{ index + 1 }}</view>
          <text v-if="partOf(movement.key)" class="move-card__part">{{ partOf(movement.key) }}</text>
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

      <template #bottom>
        <view class="tpl-pop__actions">
          <view class="tpl-pop__btn tpl-pop__btn--edit" @click="editTemplate">编辑模版</view>
          <view class="tpl-pop__btn tpl-pop__btn--start" @click="startWorkout">用模版开始训练</view>
        </view>
      </template>
    </common-popup>
  </view>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { onHide, onShow } from '@dcloudio/uni-app'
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
import { getActiveSession, getActiveSessionElapsed, formatDuration } from '@/shared/utils/workoutSession'
import { getExerciseMedia } from '@/shared/utils/exerciseMedia'
import { getPartLabelOf } from '@/shared/utils/catalogView'
import CommonNavBar from "@/components/common/common-nav-bar.vue";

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

/** 模板全部动作的正式组数 */
const totalSets = (tpl: WorkoutTemplate) => tpl.movements.reduce((sum, movement) => sum + workingSets(movement), 0)

/** 模板快捷弹层（common-popup 底部弹出） */
const sheetTpl = ref<WorkoutTemplate | null>(null)
const tplPopupRef = ref<any>(null)

const openDetail = (id: string) => {
  const tpl = templates.value.find((item) => item.id === id) || getTemplates().find((item) => item.id === id)
  if (!tpl) return
  sheetTpl.value = tpl
  nextTick(() => tplPopupRef.value?.open())
}

/** 弹层关闭动画结束后再清空当前模板 */
const onTplPopupClose = () => {
  sheetTpl.value = null
}

const thumbOf = (key: string) => getExerciseMedia(key).image
const partOf = (key: string) => getPartLabelOf(key)

const startWorkout = () => {
  if (!sheetTpl.value) return
  const id = sheetTpl.value.id
  tplPopupRef.value?.close()
  uni.navigateTo({ url: `/pages/workout/index?templateId=${id}` })
}

const editTemplate = () => {
  if (!sheetTpl.value) return
  const id = sheetTpl.value.id
  tplPopupRef.value?.close()
  uni.navigateTo({ url: `/pages/template/edit/index?id=${id}` })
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
let activeTick: ReturnType<typeof setInterval> | null = null

const stopActiveTick = () => {
  if (activeTick) {
    clearInterval(activeTick)
    activeTick = null
  }
}

const refreshActive = () => {
  const active = getActiveSession()
  activeText.value = active ? formatDuration(getActiveSessionElapsed(active)) : ''
  if (!active?.running) stopActiveTick()
}

const startActiveTick = () => {
  stopActiveTick()
  const active = getActiveSession()
  if (active?.running) activeTick = setInterval(refreshActive, 1000)
}

const resumeWorkout = () => {
  uni.navigateTo({ url: '/pages/workout/index?resume=1' })
}

onShow(() => {
  refresh()
  refreshActive()
  startActiveTick()
})

onHide(() => {
  stopActiveTick()
})

onBeforeUnmount(() => {
  stopActiveTick()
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

.body {
  flex: 1;
  min-height: 0;
}

.folder {
  margin-bottom: 12rpx;

  &__head {
    position: relative;
    display: flex;
    align-items: center;
    padding: $commonPadding $commonPadding $smallPadding $commonPadding;
  }

  &__chevron {
    flex-shrink: 0;
    font-size: 26rpx;
    color: #b4b4b9;
    margin-right: 8rpx;
    transition: transform 0.2s ease;

    &--open {
      transform: rotate(90deg);
    }
  }

  &__title {
    flex: 0 1 auto;
    min-width: 0;
    font-size: 30rpx;
    font-weight: 600;
    color: #1f1f24;
    line-height: 1.3;
    letter-spacing: 0.5rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__count {
    flex-shrink: 0;
    min-width: 36rpx;
    height: 34rpx;
    line-height: 34rpx;
    margin-left: 12rpx;
    padding: 0 $smallPadding;
    border-radius: 17rpx;
    background: #e4e7ec;
    font-size: 22rpx;
    color: #7c7f87;
    text-align: center;
    box-sizing: border-box;
  }

  &__pill {
    flex-shrink: 0;
    margin-left: auto;
    width: 74rpx;
    height: 44rpx;
    border-radius: 22rpx;
    background: #dce9fb;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__pill-icon {
    font-size: 32rpx;
    line-height: 1;
    color: $official-blue;
  }
}

.list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: $smallPadding $commonPadding;
}

.tpl-row {
  display: flex;
  align-items: center;
  padding: $commonPadding;
  border-radius: 24rpx;
  background: $card-bg;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.03);

  &:active {
    opacity: 0.86;
  }

  &__main {
    flex: 1;
    min-width: 0;
  }

  &__head {
    display: flex;
    align-items: center;
  }

  &__title {
    flex: 0 1 auto;
    min-width: 0;
    font-size: 34rpx;
    font-weight: 600;
    line-height: 1.3;
    color: $card-title;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__meta {
    flex-shrink: 0;
    margin-left: 16rpx;
    padding: $smallPadding;
    border-radius: 999rpx;
    background: #e8f1ff;
    font-size: 21rpx;
    line-height: 1.5;
    color: $gear-blue;
    white-space: nowrap;
  }

  &__desc {
    margin-top: 8rpx;
    font-size: 25rpx;
    line-height: 1.45;
    color: $body-gray;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
  }

  &__gear {
    flex-shrink: 0;
    margin-left: 18rpx;
    font-size: 44rpx;
    line-height: 1;
    color: $gear-blue;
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
  height: calc(60rpx + env(safe-area-inset-bottom));
}

/* ===== 模板快捷弹层（common-popup 底部弹出） ===== */
/* 高度随内容自适应，动作特别多时最多占 78% 屏高、内部纵向滚动 */
.page :deep(.cont-warp) {
  max-height: 78vh;
}

.page :deep(.popup-content) {
  min-height: 0;
}

.tpl-pop__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20rpx;
  padding: $smallPadding $commonPadding;
  box-sizing: border-box;
}

.move-card {
  position: relative;
  height: 390rpx;
  background: #f3f4f6;
  border-radius: 24rpx;
  overflow: hidden;
}

.move-card__badge {
  position: absolute;
  left: 10rpx;
  top: 10rpx;
  z-index: 2;
  min-width: 30rpx;
  height: 32rpx;
  padding: 0 $smallPadding;
  border-radius: 8rpx;
  background: #8e8e93;
  color: #ffffff;
  font-size: 20rpx;
  line-height: 32rpx;
  text-align: center;
}

.move-card__part {
  position: absolute;
  right: 12rpx;
  top: 10rpx;
  z-index: 2;
  padding: $smallPadding;
  border-radius: 999rpx;
  background: rgba(0, 122, 255, 0.12);
  color: #007aff;
  font-size: 20rpx;
  line-height: 1.4;
  font-weight: 600;
}

.move-card__img {
  position: absolute;
  top: 14rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 85%;
  height: 285rpx;
}

.move-card__ph {
  position: absolute;
  top: 14rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 85%;
  height: 285rpx;
  border-radius: 24rpx;
  background: #e6e8ec;
  color: #737373;
  font-size: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.move-card__name {
  position: absolute;
  left: 20rpx;
  right: 20rpx;
  bottom: 46rpx;
  font-size: 28rpx;
  color: #111111;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.move-card__sets {
  position: absolute;
  left: 20rpx;
  bottom: 16rpx;
  font-size: 22rpx;
  color: #8e8e93;
}

.tpl-pop__actions {
  display: flex;
  gap: 24rpx;
}

.tpl-pop__btn {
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
    background: #f2f3f5;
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
  padding: $smallPadding $commonPadding $commonPadding;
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
  padding: 0 $commonPadding;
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
  padding: $smallPadding 0;
  border-radius: 36rpx;
  background: #ffffff;

  &__title {
    padding: $commonPadding $commonPadding $smallPadding;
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
  padding: $commonPadding;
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
    padding: 0 $commonPadding;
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
