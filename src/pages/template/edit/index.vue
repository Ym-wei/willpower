<template>
  <view class="wrapper" :style="[themeVarsRef]">
    <common-nav-bar title="模版编辑">
      <template #right>
        <view class="nav-save" @click="save">保存</view>
      </template>
    </common-nav-bar>

    <view class="name-row">
      <view class="name-row__pen" />
      <input
        v-model="name"
        class="name-row__input"
        placeholder="模版名称"
        placeholder-class="name-row__ph"
        confirm-type="done"
        @focus="dismissKeyboard"
      />
      <text class="name-row__stat">{{ totalSets }}组 {{ draft.length }}动作</text>
    </view>

    <scroll-view
      class="body"
      scroll-y
      :show-scrollbar="false"
      :scroll-top="scrollTop"
      @scroll="onBodyScroll"
    >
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
              <text class="iconfont icon-shezhi1 card__gear" @click.stop="openMoveMenu(mi)" />
            </view>
            <text class="card__sets">{{ summaryText(movement) }}{{ movement.singleSide ? ' · 单边' : '' }}</text>
          </view>
        </view>

        <view v-if="openIndex === mi" class="card__panel">
          <input
            v-model="movement.note"
            class="card__note"
            placeholder="点击输入备注"
            placeholder-class="card__note-ph"
            @focus="dismissKeyboard"
          />

          <view v-if="kindOf(movement) === 'weight'" class="clock-chip">
            <view class="clock-chip__tick"><text>✓</text></view>
            <text class="clock-chip__text">每组计时</text>
          </view>

          <view
            v-for="(set, si) in movement.sets"
            :key="si"
            class="set-row"
            :class="{ 'set-row--active': activeCell?.mi === mi && activeCell?.si === si }"
          >
            <view
              class="set-row__index"
              :class="{
                'set-row__index--warm': set.warm,
                'set-row__index--drop': set.drop && !set.warm,
              }"
            >
              {{ set.warm ? '热' : set.drop ? '递' : si + 1 }}
            </view>
            <!-- 力量动作：重量 + 次数 -->
            <template v-if="kindOf(movement) === 'weight'">
              <view
                class="cell"
                :class="{ 'cell--active': isCellActive(mi, si, 'weight') }"
                @click="focusCell(mi, si, 'weight')"
              >
                <text class="cell__unit">{{ movement.unit || 'kg' }}</text>
                <text
                  class="cell__value"
                  :class="{ 'cell__value--sel': isCellSelectAll(mi, si, 'weight') }"
                >{{ set.weight }}</text>
              </view>
              <view
                class="cell"
                :class="{ 'cell--active': isCellActive(mi, si, 'reps') }"
                @click="focusCell(mi, si, 'reps')"
              >
                <text class="cell__unit">次</text>
                <text
                  class="cell__value"
                  :class="{ 'cell__value--sel': isCellSelectAll(mi, si, 'reps') }"
                >{{ set.reps }}</text>
              </view>
            </template>

            <!-- 有氧动作：主指标（距离/次数/楼层）+ 用时 -->
            <template v-else-if="kindOf(movement) === 'cardio'">
              <view
                class="cell"
                :class="{ 'cell--active': isCellActive(mi, si, 'weight') }"
                @click="focusCell(mi, si, 'weight')"
              >
                <text class="cell__unit">{{ movement.unit || 'km' }}</text>
                <text
                  class="cell__value"
                  :class="{ 'cell__value--sel': isCellSelectAll(mi, si, 'weight') }"
                >{{ set.weight }}</text>
              </view>
              <view
                class="cell"
                :class="{ 'cell--active': isCellActive(mi, si, 'duration') }"
                @click="focusCell(mi, si, 'duration')"
              >
                <text class="cell__unit">用时</text>
                <text
                  v-if="set.duration"
                  class="cell__value cell__value--duration"
                  :class="{ 'cell__value--sel': isCellSelectAll(mi, si, 'duration') }"
                >{{ set.duration }}</text>
                <text v-else class="cell__ph">mm:ss</text>
              </view>
            </template>

            <!-- 计时动作（record）：只记用时 -->
            <view
              v-else
              class="cell cell--full"
              :class="{ 'cell--active': isCellActive(mi, si, 'duration') }"
              @click="focusCell(mi, si, 'duration')"
            >
              <text class="cell__unit">用时</text>
              <text
                v-if="set.duration"
                class="cell__value cell__value--duration"
                :class="{ 'cell__value--sel': isCellSelectAll(mi, si, 'duration') }"
              >{{ set.duration }}</text>
              <text v-else class="cell__ph">mm:ss</text>
            </view>
            <view class="set-row__more" @click.stop="openSetMenu(mi, si)">
              <text v-if="set.rpe" class="set-row__rpe">RPE {{ set.rpe }}</text>
              <text class="iconfont icon-gengduomore10 set-row__dots" />
            </view>
          </view>

          <view class="add-set" @click="addSet(mi)">
            <text class="add-set__plus">＋</text>
            <text>添加一组</text>
          </view>
        </view>
      </view>

      <view v-if="!draft.length" class="empty-tip">还没有动作，点底部「添加动作」开始</view>
      <view class="tail" :style="{ height: activeCell ? '660rpx' : '160rpx' }" />
    </scroll-view>

    <view class="footer">
      <view class="footer__item" @click="openColor">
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

    <!-- 自定义数字键盘（官方同款：点击输入框呼出） -->
    <view v-if="activeCell" class="kb" @click.stop>
      <view class="kb__hide" @click="dismissKeyboard">
        <view class="kb__hide-mark" />
      </view>

      <!-- RPE 选择 -->
      <view v-if="rpeMode" class="rpe-panel">
        <view class="rpe-panel__head">
          <view class="rpe-panel__back" @click="rpeMode = false">返回</view>
          <text class="rpe-panel__desc">{{ rpeDesc }}</text>
          <view class="rpe-panel__spacer" />
        </view>
        <view class="rpe-panel__grid">
          <view
            v-for="opt in RPE_OPTIONS"
            :key="opt"
            class="rpe-panel__key"
            :class="{ 'rpe-panel__key--on': activeSet?.rpe === opt }"
            @click="selectRpe(opt)"
          >
            {{ opt }}
          </view>
          <view class="rpe-panel__key rpe-panel__key--clear" @click="clearRpe">清除</view>
        </view>
        <text class="rpe-panel__hint">做完这一组，你还能再做几次？RPE 8 = 还能做 2 次，RPE 10 = 力竭。</text>
      </view>

      <!-- 数字键盘 -->
      <view v-else class="kb__main">
        <view class="kb__side">
          <view
            class="kb__key kb__key--action"
            :class="{ 'kb__key--disabled': !isWeightMove(activeMovement) }"
            @click="toggleUnit"
          >
            kg/lbs
          </view>
          <view
            class="kb__key kb__key--action"
            :class="{ 'kb__key--warm': activeSet?.warm, 'kb__key--disabled': !isWeightMove(activeMovement) }"
            @click="toggleWarm"
          >
            热身组
          </view>
          <view
            class="kb__key kb__key--action"
            :class="{ 'kb__key--on': activeSet?.drop && !activeSet?.warm, 'kb__key--disabled': !isWeightMove(activeMovement) }"
            @click="toggleDrop"
          >
            递减组
          </view>
          <view
            class="kb__key kb__key--action"
            :class="{ 'kb__key--on': activeMovement?.singleSide, 'kb__key--disabled': !isWeightMove(activeMovement) }"
            @click="toggleSingleSide"
          >
            记录左右
          </view>
        </view>

        <view class="kb__digits">
          <view
            v-for="key in NUM_KEYS"
            :key="key"
            class="kb__key kb__key--num"
            :class="{ 'kb__key--disabled': key === '.' && isIntegerInput }"
            @click="pressKey(key)"
          >
            <view v-if="key === 'clear'" class="kb__del-icon" />
            <text v-else>{{ key }}</text>
          </view>
        </view>

        <view class="kb__side">
          <view class="kb__key kb__key--action" @click="kbAddSet">加一组</view>
          <view
            class="kb__key kb__key--action kb__key--two"
            :class="{ 'kb__key--disabled': isDurationInput }"
            @click="applyAll('up')"
          >
            <text>一键改</text>
            <text class="kb__key-sub">向上</text>
          </view>
          <view
            class="kb__key kb__key--action kb__key--two"
            :class="{ 'kb__key--disabled': isDurationInput }"
            @click="applyAll('down')"
          >
            <text>一键改</text>
            <text class="kb__key-sub">向下</text>
          </view>
          <view class="kb__key kb__key--action" @click="openRpe">RPE</view>
        </view>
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
import { computed, nextTick, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { themeVarsRef } from '@/shared'
import { getExerciseMedia } from '@/shared/utils/exerciseMedia'
import { scanCachedAssets } from '@/shared/utils/xunjiAsset'
import { openExercisePicker, takePickerResult } from '@/shared/utils/exercisePicker'
import { getTemplate, saveTemplate, type WorkoutTemplate } from '@/shared/utils/templateStore'
import {
  applyMovementMeta,
  createDraftMovement,
  draftToTemplateMovement,
  formatVolume,
  movementSummaryText,
  templateToEditDraft,
  type DraftMovement,
} from '@/shared/utils/workoutSession'
import { resolveMovementKind, type MovementKind } from '@/shared/constant/officialMovementType'
import { TRAINING_COLOR_PALETTE } from '@/shared/constant/trainingPalette'

const PALETTE = TRAINING_COLOR_PALETTE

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

/* ===== 自定义数字键盘（官方同款输入框） ===== */
type CellField = 'weight' | 'reps' | 'duration'
interface ActiveCell {
  mi: number
  si: number
  field: CellField
}

const NUM_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'clear']
const RPE_OPTIONS = ['6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10']
const RPE_DESC: Record<string, string> = {
  '6': 'RPE < 6: 难以准确估计（剩余 4+ 次）',
  '6.5': 'RPE 6.5: 剩余 3-4 次',
  '7': 'RPE 7: 剩余 3 次',
  '7.5': 'RPE 7.5: 剩余 2-3 次',
  '8': 'RPE 8: 剩余 2 次',
  '8.5': 'RPE 8.5: 剩余 1-2 次',
  '9': 'RPE 9: 剩余 1 次',
  '9.5': 'RPE 9.5: 可能剩余 1 次',
  '10': 'RPE 10: 力竭（0 次剩余）',
}

const activeCell = ref<ActiveCell | null>(null)
const activeSelectWhole = ref(false)
const rpeMode = ref(false)
const scrollTop = ref(0)
let bodyScrollTop = 0

const activeSet = computed(() => {
  const a = activeCell.value
  if (!a) return null
  return draft.value[a.mi]?.sets[a.si] || null
})

const activeMovement = computed(() => {
  const a = activeCell.value
  if (!a) return null
  return draft.value[a.mi] || null
})

const kindOf = (movement: DraftMovement): MovementKind => resolveMovementKind(movement)
const isWeightMove = (movement?: DraftMovement | null) => !!movement && kindOf(movement) === 'weight'

const isDurationInput = computed(() => activeCell.value?.field === 'duration')
const isIntegerInput = computed(() => {
  if (activeCell.value?.field === 'duration' || activeCell.value?.field === 'reps') return true
  // 有氧主指标不是 km 时（跳绳记次数、爬楼梯记楼层）只能输整数
  const movement = activeMovement.value
  return (
    activeCell.value?.field === 'weight' &&
    !!movement &&
    kindOf(movement) === 'cardio' &&
    (movement.unit || 'km') !== 'km'
  )
})
const rpeDesc = computed(() => (activeSet.value?.rpe && RPE_DESC[activeSet.value.rpe]) || 'RPE（用力程度）')

const dismissKeyboard = () => {
  activeCell.value = null
  activeSelectWhole.value = false
  rpeMode.value = false
}

const isCellActive = (mi: number, si: number, field: CellField) =>
  activeCell.value?.mi === mi && activeCell.value?.si === si && activeCell.value?.field === field

const isCellSelectAll = (mi: number, si: number, field: CellField) =>
  isCellActive(mi, si, field) && activeSelectWhole.value && !!activeValue()

const onBodyScroll = (e: any) => {
  // 只记录真实滚动位置，不能回写 :scroll-top，否则滚动会反复触发自身导致自动滑屏
  bodyScrollTop = Number(e?.detail?.scrollTop || 0)
}

/** 仅程序化滚动时更新绑定的 scroll-top */
const scrollBodyTo = (top: number) => {
  const next = Math.max(0, Math.round(top))
  if (scrollTop.value === next) {
    scrollTop.value = next > 0 ? next - 1 : 1
    nextTick(() => {
      scrollTop.value = next
    })
  } else {
    scrollTop.value = next
  }
  bodyScrollTop = next
}

const scrollActiveIntoView = () => {
  nextTick(() => {
    setTimeout(() => {
      const query = uni.createSelectorQuery()
      query.select('.set-row--active').boundingClientRect()
      query.select('.kb').boundingClientRect()
      query.exec((res: any[]) => {
        const row = res?.[0]
        const kb = res?.[1]
        if (!row || !kb) return
        const limit = kb.top - 10
        if (row.bottom > limit) {
          scrollBodyTo(bodyScrollTop + row.bottom - limit)
        }
      })
    }, 60)
  })
}

const focusCell = (mi: number, si: number, field: CellField) => {
  setMenu.value = null
  moveMenu.value = null
  activeCell.value = { mi, si, field }
  activeSelectWhole.value = true
  rpeMode.value = false
  scrollActiveIntoView()
}

const activeValue = () => {
  const a = activeCell.value
  const set = activeSet.value
  if (!a || !set) return ''
  const v = a.field === 'duration' ? set.duration : a.field === 'reps' ? set.reps : set.weight
  return v ? String(v) : ''
}

const writeActiveValue = (val: string) => {
  const a = activeCell.value
  if (!a) return
  const set = draft.value[a.mi]?.sets[a.si]
  if (!set) return
  if (a.field === 'duration') set.duration = val
  else if (a.field === 'reps') set.reps = val
  else set.weight = val
}

const pressKey = (key: string) => {
  const a = activeCell.value
  if (!a) return
  const cur = activeValue()
  const selectWhole = activeSelectWhole.value

  if (key === 'clear') {
    if (!cur) return
    let next = ''
    if (!selectWhole) {
      if (a.field === 'duration' && cur.length === 4 && cur.includes(':')) next = cur.slice(0, 2)
      else next = cur.slice(0, -1)
    }
    writeActiveValue(next)
    activeSelectWhole.value = false
    return
  }

  // 有氧用时：mm:ss（输满两位自动补冒号）
  if (a.field === 'duration') {
    if (key === '.') return
    if (!selectWhole && cur.length >= 5) return
    let next = selectWhole ? key : cur + key
    if (!selectWhole && cur.length === 2) next = `${cur}:${key}`
    writeActiveValue(next)
    activeSelectWhole.value = false
    return
  }

  // 次数 / 楼层等整数（非 km 的有氧主指标）
  if (a.field === 'reps' || (a.field === 'weight' && isIntegerInput.value)) {
    if (key === '.') return
    const next = selectWhole ? key : cur === '0' ? key : cur + key
    if (next.length > 3) return
    writeActiveValue(next)
    activeSelectWhole.value = false
    return
  }

  // 重量 / 距离：小数最多 2 位
  if (key === '.') {
    if (!selectWhole && cur.includes('.')) return
    const next = selectWhole || cur === '' ? '0.' : `${cur}.`
    writeActiveValue(next)
    activeSelectWhole.value = false
    return
  }
  const next = selectWhole ? key : cur === '0' ? key : cur + key
  const [intPart, decPart = ''] = next.split('.')
  if (next.includes('.')) {
    if (decPart.length > 2 || intPart.length > 4) return
  } else if (next.length > 4) return
  writeActiveValue(next)
  activeSelectWhole.value = false
}

/** 一键改：向上 = 当前值覆盖上方所有组（含当前），向下 = 覆盖下方所有组（含当前） */
const applyAll = (direction: 'up' | 'down') => {
  const a = activeCell.value
  if (!a || a.field === 'duration') return
  const movement = draft.value[a.mi]
  const cur = movement?.sets[a.si]
  if (!movement || !cur) return
  const field = a.field
  const value = field === 'reps' ? cur.reps : cur.weight
  const curWarm = !!cur.warm
  movement.sets.forEach((set, i) => {
    if (direction === 'up' && i > a.si) return
    if (direction === 'down' && i < a.si) return
    if (curWarm ? !set.warm : set.warm) return
    if (field === 'reps') set.reps = value
    else set.weight = value
  })
  activeSelectWhole.value = false
}

const toggleWarm = () => {
  if (!isWeightMove(activeMovement.value)) return
  const set = activeSet.value
  if (!set) return
  set.warm = !set.warm
  if (set.warm) set.drop = false
  activeSelectWhole.value = false
}

const toggleDrop = () => {
  if (!isWeightMove(activeMovement.value)) return
  const set = activeSet.value
  if (!set) return
  set.drop = !set.drop
  if (set.drop) set.warm = false
  activeSelectWhole.value = false
}

const toggleSingleSide = () => {
  if (!isWeightMove(activeMovement.value)) return
  const movement = activeMovement.value
  if (!movement) return
  movement.singleSide = !movement.singleSide
  activeSelectWhole.value = false
}

const toggleUnit = () => {
  const movement = activeMovement.value
  if (!movement || !isWeightMove(movement)) return
  const nextUnit = movement.unit === 'lbs' ? 'kg' : 'lbs'
  movement.sets.forEach((set) => {
    const num = parseFloat(set.weight)
    if (!Number.isFinite(num) || num <= 0) return
    const converted = nextUnit === 'lbs' ? num / 0.45 : num * 0.45
    set.weight = String(Math.max(1, Math.round(converted)))
  })
  movement.unit = nextUnit
  activeSelectWhole.value = false
}

const kbAddSet = () => {
  const a = activeCell.value
  if (!a) return
  const movement = draft.value[a.mi]
  const cur = movement?.sets[a.si]
  if (!movement || !cur) return
  movement.sets.splice(a.si + 1, 0, { ...cur, done: false })
  activeSelectWhole.value = false
}

const openRpe = () => {
  if (!activeCell.value) return
  rpeMode.value = true
}

const selectRpe = (opt: string) => {
  const set = activeSet.value
  if (!set) return
  set.rpe = set.rpe === opt ? '' : opt
  activeSelectWhole.value = false
}

const clearRpe = () => {
  const set = activeSet.value
  if (set) set.rpe = ''
}

const thumbOf = (key: string) => {
  void tick.value
  return getExerciseMedia(key).image
}

const volumeOf = (movement: DraftMovement) =>
  movement.sets.reduce((sum, set) => sum + (parseFloat(set.weight) || 0) * (parseInt(set.reps, 10) || 0), 0) *
  (movement.singleSide ? 2 : 1)

const volumeText = (movement: DraftMovement) => formatVolume(volumeOf(movement), true)

const summaryText = (movement: DraftMovement) => movementSummaryText(movement)

const totalSets = computed(() => draft.value.reduce((sum, movement) => sum + movement.sets.length, 0))

const totalVolumeText = computed(() =>
  formatVolume(draft.value.reduce((sum, movement) => sum + volumeOf(movement), 0))
)

const currentSet = computed(() => {
  if (!setMenu.value) return null
  return draft.value[setMenu.value.mi]?.sets[setMenu.value.si] || null
})

const toggleOpen = (index: number) => {
  dismissKeyboard()
  openIndex.value = openIndex.value === index ? -1 : index
}

const addSet = (mi: number) => {
  dismissKeyboard()
  draft.value[mi]?.sets.push({ weight: '', reps: '', done: false })
}

const openSetMenu = (mi: number, si: number) => {
  dismissKeyboard()
  setMenu.value = { mi, si }
}

const copySet = () => {
  dismissKeyboard()
  if (!setMenu.value) return
  const { mi, si } = setMenu.value
  const movement = draft.value[mi]
  if (!movement) return
  movement.sets.splice(si + 1, 0, { ...movement.sets[si] })
  setMenu.value = null
}

const toggleWarmSet = () => {
  dismissKeyboard()
  if (!setMenu.value) return
  const { mi, si } = setMenu.value
  const set = draft.value[mi]?.sets[si]
  if (set) {
    set.warm = !set.warm
    if (set.warm) set.drop = false
  }
  setMenu.value = null
}

const deleteSet = () => {
  dismissKeyboard()
  if (!setMenu.value) return
  const { mi, si } = setMenu.value
  draft.value[mi]?.sets.splice(si, 1)
  setMenu.value = null
}

const openMoveMenu = (mi: number) => {
  dismissKeyboard()
  moveMenu.value = mi
}

const openColor = () => {
  dismissKeyboard()
  colorOpen.value = true
}

const openRestDialog = () => {
  dismissKeyboard()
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
  dismissKeyboard()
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
  dismissKeyboard()
  if (moveMenu.value === null) return
  replaceIndex.value = moveMenu.value
  pickPurpose.value = 'replace'
  moveMenu.value = null
  openExercisePicker(false)
}

const deleteMovement = () => {
  dismissKeyboard()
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
  dismissKeyboard()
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
  dismissKeyboard()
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
  dismissKeyboard()
  if (!draft.value.length) {
    uni.showToast({ title: '先添加动作', icon: 'none' })
    return
  }
  const built = buildTemplate()
  if (!built) return
  saveTemplate(built)
  uni.navigateTo({ url: `/pages/workout/index?templateId=${built.id}` })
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
  dismissKeyboard()
  await scanCachedAssets()
  tick.value++
  const picked = takePickerResult()
  if (!picked?.length) return
  if (pickPurpose.value === 'replace' && replaceIndex.value >= 0) {
    const target = draft.value[replaceIndex.value]
    if (target) {
      applyMovementMeta(target, picked[0])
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

.nav-save {
  padding: $smallPadding $commonPadding;
  border-radius: 999rpx;
  background: #ffffff;
  color: $blue;
  font-size: 26rpx;
  font-weight: 600;
  line-height: 1.3;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);

  &:active {
    opacity: 0.85;
  }
}

.name-row {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding: $commonPadding;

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
  padding: 0 $commonPadding;
  box-sizing: border-box;
}

.card {
  margin: 0 0 20rpx;
  padding: $commonPadding;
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
    flex-shrink: 0;
    font-size: 44rpx;
    line-height: 1;
    color: $blue;
  }

  &__sets {
    display: block;
    margin-top: 14rpx;
    font-size: 26rpx;
    color: $text-gray;
  }
}

.card--open {
  padding-bottom: $commonPadding;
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
  padding: 0 $commonPadding 0 $smallPadding;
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

    &--drop {
      color: $blue;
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

  &__rpe {
    margin-right: 8rpx;
    font-size: 20rpx;
    font-weight: 600;
    color: $blue;
    line-height: 1;
  }

  &__dots {
    color: $blue;
    font-size: 36rpx;
    line-height: 1;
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
  box-sizing: border-box;
  transition: box-shadow 0.12s ease;

  &--full {
    flex: 1;
    width: auto;
    min-width: 0;
  }

  &--active {
    box-shadow: inset 0 0 0 5rpx #323232;
  }

  &__unit {
    position: absolute;
    left: 12rpx;
    top: 8rpx;
    font-size: 20rpx;
    color: #9a9a9e;
    line-height: 1;
  }

  &__value {
    margin-top: 16rpx;
    font-size: 34rpx;
    font-weight: 500;
    color: $text-main;
    line-height: 1.2;
    font-variant-numeric: tabular-nums;

    &--duration {
      font-size: 30rpx;
    }

    &--sel {
      padding: $smallPadding;
      border-radius: 8rpx;
      background: $blue;
      color: #ffffff;
    }
  }

  &__ph {
    margin-top: 16rpx;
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
  padding: $commonPadding 0;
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
  padding: $smallPadding $smallPadding calc($smallPadding + env(safe-area-inset-bottom));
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

/* ===== 自定义数字键盘 ===== */
.kb {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 55;
  padding: $smallPadding $smallPadding calc($smallPadding + env(safe-area-inset-bottom));
  background: #ffffff;
  border-top: 1rpx solid #e2e2e6;
  box-shadow: 0 -8rpx 24rpx rgba(0, 0, 0, 0.06);
  animation: kbUp 0.18s ease-out;

  &__hide {
    position: absolute;
    top: -88rpx;
    right: 14rpx;
    width: 68rpx;
    height: 68rpx;
    border-radius: 50%;
    background: #e6e6eb;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
  }

  &__hide-mark {
    width: 18rpx;
    height: 18rpx;
    margin-top: -8rpx;
    border-right: 4rpx solid #4a4a4e;
    border-bottom: 4rpx solid #4a4a4e;
    transform: rotate(45deg);
  }

  &__main {
    display: flex;
    align-items: flex-start;
  }

  &__side {
    width: 140rpx;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
  }

  &__digits {
    flex: 1;
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    padding: 0 $smallPadding;
  }

  &__key {
    height: 96rpx;
    margin-bottom: 8rpx;
    border-radius: 16rpx;
    background: #f2f3f5;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    color: #1c1c1e;
    font-weight: 600;
    user-select: none;

    &:active {
      background: #e4e5e9;
    }

    &--action {
      width: 100%;
      font-size: 23rpx;
    }

    &--num {
      width: calc((100% - 16rpx) / 3);
      margin-left: 8rpx;
      font-size: 46rpx;
      font-weight: 700;

      &:nth-child(3n + 1) {
        margin-left: 0;
      }
    }

    &--two {
      line-height: 1.15;
    }

    &--warm {
      background: #fa8c16;
      color: #ffffff;

      &:active {
        background: #e97d09;
      }
    }

    &--on {
      background: $blue;
      color: #ffffff;

      &:active {
        background: #0068db;
      }

      .kb__key-sub {
        color: rgba(255, 255, 255, 0.85);
      }
    }

    &--disabled {
      opacity: 0.35;
    }
  }

  &__key-sub {
    margin-top: 2rpx;
    font-size: 19rpx;
    font-weight: 500;
    color: #8a8a8e;
  }

  &__del-icon {
    width: 46rpx;
    height: 46rpx;
    background-repeat: no-repeat;
    background-position: center;
    background-size: contain;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23333333' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M21 5H8l-6 7 6 7h13a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1Z'/%3E%3Cpath d='M12 9l6 6M18 9l-6 6'/%3E%3C/svg%3E");
  }
}

@keyframes kbUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

/* ===== RPE 面板 ===== */
.rpe-panel {
  min-height: 408rpx;

  &__head {
    display: flex;
    align-items: center;
    height: 64rpx;
    margin-bottom: 10rpx;
  }

  &__back {
    padding: $smallPadding $commonPadding;
    border-radius: 12rpx;
    background: #f2f3f5;
    font-size: 24rpx;
    font-weight: 600;
    color: #1c1c1e;
  }

  &__desc {
    flex: 1;
    padding: 0 $smallPadding;
    text-align: center;
    font-size: 23rpx;
    color: #555555;
    line-height: 1.25;
  }

  &__spacer {
    width: 96rpx;
    flex-shrink: 0;
  }

  &__grid {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
  }

  &__key {
    width: 18.4%;
    height: 88rpx;
    margin-bottom: 10rpx;
    border-radius: 14rpx;
    background: #f2f3f5;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 30rpx;
    font-weight: 600;
    color: #1c1c1e;

    &:active {
      background: #e4e5e9;
    }

    &--on {
      background: $blue;
      color: #ffffff;

      &:active {
        background: #0068db;
      }
    }

    &--clear {
      font-size: 24rpx;
      font-weight: 500;
      color: #666666;
    }
  }

  &__hint {
    display: block;
    margin-top: 4rpx;
    text-align: center;
    font-size: 20rpx;
    color: #8a8a8e;
    line-height: 1.4;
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
  padding: $smallPadding 0;
  border-radius: 28rpx;
  background: #ffffff;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  height: 100rpx;
  padding: 0 $commonPadding;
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
    padding: $commonPadding $commonPadding $smallPadding;
  }

  &__btn {
    padding: $smallPadding $commonPadding;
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
    padding: $commonPadding $commonPadding 0;
    font-size: 26rpx;
    color: #6b6b70;
  }

  &__input {
    display: block;
    margin: 16rpx 0 0;
    padding: $commonPadding;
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
    padding: $smallPadding $commonPadding;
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
  padding: 0 $commonPadding;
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
  width: 660rpx;
  padding: $commonPadding;
  box-sizing: border-box;
  border-radius: 36rpx;
  background: #111111;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__clear {
    padding: $smallPadding $commonPadding;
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
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    row-gap: 18rpx;
    column-gap: 14rpx;
    justify-items: center;
    margin-top: 20rpx;
    max-height: 62vh;
    overflow-y: auto;
  }

  &__dot {
    width: 72rpx;
    height: 72rpx;
    margin: 0;
    border-radius: 50%;
    border: 4rpx solid rgba(255, 255, 255, 0.18);
    box-sizing: border-box;

    &--on {
      border-color: #ffffff;
    }
  }
}
</style>