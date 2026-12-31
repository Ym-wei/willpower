<template>
  <common-nav-bar :title="pageTitle">
    <template #right>
      <text v-if="isEdit" class="nav-bar-del" @click="onDelete">删除</text>
    </template>
  </common-nav-bar>
  <view
    class="page"
    :class="{ 'page--landscape': isLandscape, 'page--table-full': isLandscape && isProject }"
    :style="[themeVarsRef]"
  >

    <!-- 标题（文本笔记附带正文） -->
    <view class="editor">
      <input
        v-model="title"
        class="editor__title"
        :placeholder="isProject ? '项目标题（选填）' : '标题'"
        placeholder-class="editor__placeholder"
        maxlength="50"
        :adjust-position="false"
        cursor-spacing="40"
      />
      <template v-if="!isProject">
        <textarea
          v-model="content"
          class="editor__content"
          placeholder="记录内容…一行一条，例如：&#10;2026.9.10 换芯 422"
          placeholder-class="editor__placeholder"
          :maxlength="-1"
          auto-height
          :adjust-position="false"
          cursor-spacing="40"
        />
        <view class="editor__hint">一行一条记录，会按行展示；也可以写普通段落文本。</view>
      </template>
    </view>

    <!-- 项目笔记：表格 -->
    <view v-if="isProject" class="records">
      <view class="section-head">
        <view class="section-head__title">
          <view class="section-head__bar" />
          <text class="section-head__text">数据表</text>
          <text class="section-head__meta">{{ columns.length }} 字段 · {{ rows.length }} 条</text>
        </view>
        <view class="records__edit" @click="editFields">编辑字段</view>
      </view>

      <view
        v-if="rows.length"
        class="table-wrap"
        @touchstart="onTableTouchStart"
        @touchmove="onTableTouchMove"
        @touchend="onTableTouchEnd"
        @touchcancel="onTableTouchEnd"
      >
        <!-- 表头独立出来：滚动页面时吸附在导航栏下方，横向滚动与主体同步 -->
        <view class="table-head">
          <scroll-view
            class="table-scroll table-scroll--head"
            :scroll-x="!isLandscape"
            :scroll-left="headScrollLeft"
            :scroll-with-animation="false"
            enable-flex
            @scroll="onHeadScroll"
          >
            <view class="table table--head">
              <!-- 表头：序号列固定 -->
              <view class="table__row table__row--head">
                <view
                  class="table__cell table__cell--index table__cell--head table__orient-btn"
                  @click="toggleLandscape"
                >
                  <text
                    class="iconfont table__orient-icon"
                    :class="isLandscape ? 'icon-tuichuquanping' : 'icon-quanping'"
                  />
                </view>
                <view
                  v-for="item in visibleColumns"
                  :key="item.ci"
                  class="table__cell table__cell--head"
                  :style="{ width: colWidth(item.col, item.ci) }"
                >
                  {{ item.col.name }}
                  <text v-if="item.col.secondary" class="table__sec-tag">次</text>
                </view>
              </view>
            </view>
          </scroll-view>
        </view>
        <scroll-view
          class="table-scroll"
          :scroll-x="!isLandscape"
          :scroll-y="isLandscape"
          :scroll-left="bodyScrollLeft"
          :scroll-top="landscapeScrollTop"
          :scroll-with-animation="false"
          enable-flex
          @scroll="onBodyScroll"
        >
          <view class="table">
            <!-- 数据行：倒序展示（最新在前），保留原始索引供编辑/删除 -->
            <view v-for="entry in displayRows" :key="entry.ri" class="table__row" @click="openEditRecord(entry.ri)">
              <view class="table__cell table__cell--index">{{ entry.ri + 1 }}</view>
              <view
                v-for="item in visibleColumns"
                :key="item.ci"
                class="table__cell"
                :class="{ 'table__cell--date': item.col.type === 'date' }"
                :style="{ width: colWidth(item.col, item.ci) }"
              >
                <!-- 单选 / 多选：以带颜色的 tag 展示 -->
                <view v-if="isChoiceType(item.col)" class="table__tags">
                  <text
                    v-for="tag in cellTags(item.col, entry.row[item.ci])"
                    :key="tag"
                    class="table__tag"
                    :style="optionTagStyle(item.col, tag)"
                  >
                    {{ tag }}
                  </text>
                  <text v-if="!cellTags(item.col, entry.row[item.ci]).length" class="table__value table__value--empty">
                    —
                  </text>
                </view>
                <template v-else>
                  <text
                    class="table__value"
                    :class="{
                      'table__value--empty': !entry.row[item.ci],
                      'table__value--wrap': shouldWrap(entry.row[item.ci]),
                    }"
                  >
                    {{ cellText(item.col, entry.row[item.ci]) || '—' }}
                  </text>
                  <text
                    v-if="item.col.type === 'date' && dateGap(item.ci, entry.ri) !== null"
                    class="table__day-tag"
                  >
                    {{ dateGap(item.ci, entry.ri) }}
                  </text>
                </template>
              </view>
            </view>
            <!-- 合计行：数值列求和 -->
            <view v-if="hasNumberTotal" class="table__row table__row--total">
              <view class="table__cell table__cell--index table__cell--total-index">合计</view>
              <view
                v-for="item in visibleColumns"
                :key="`total-${item.ci}`"
                class="table__cell table__cell--total"
                :style="{ width: colWidth(item.col, item.ci) }"
              >
                <text v-if="item.col.type === 'number'" class="table__value table__value--total">
                  {{ numberTotal(item.ci) }}
                </text>
                <text v-else class="table__value table__value--empty">—</text>
              </view>
            </view>
          </view>
        </scroll-view>
        <view class="table-fade" />
      </view>
      <view v-else class="records__empty">还没有记录，点右下角 ＋ 添加</view>

      <view v-if="hasSecondary" class="secondary-toggle" @click="showSecondary = !showSecondary">
        {{ showSecondary ? '收起次要字段' : `展开其余 ${secondaryCount} 个字段 ▾` }}
      </view>

      <view class="records__hint">左右滑动查看全部列 · 点整行修改、删除</view>
    </view>

    <!-- 添加记录悬浮按钮（横屏沉浸看表时隐藏） -->
    <common-fab
      v-if="isProject && !isLandscape"
      fixed
      :fixed-bottom="'276rpx'"
      fixed-right="40rpx"
      @click="openAddRecord"
    />

    <!-- 编辑字段弹窗 -->
    <common-popup
      ref="fieldPopupRef"
      title="编辑字段"
      height="auto"
      max-height="85vh"
      btn-name="确认"
      show-bottom
      @submit="onSubmitFields"
      @close="onFieldPopupClose"
    >
      <view class="field-list">
        <view v-for="(col, ci) in fieldDraft" :key="col.uid" class="field-card">
          <view class="field-card__top">
            <view class="field-card__index">{{ ci + 1 }}</view>
            <input
              v-model="col.name"
              class="field-card__name"
              placeholder="输入字段名"
              placeholder-class="editor__placeholder"
              maxlength="10"
            />
            <view
              class="field-card__move"
              :class="{ 'field-card__move--disabled': ci === 0 }"
              @click="moveField(ci, -1)"
            >
              ↑
            </view>
            <view
              class="field-card__move"
              :class="{ 'field-card__move--disabled': ci === fieldDraft.length - 1 }"
              @click="moveField(ci, 1)"
            >
              ↓
            </view>
            <view class="field-card__del" @click="removeField(ci)">×</view>
          </view>

          <view class="field-card__types">
            <view
              v-for="opt in FIELD_TYPES"
              :key="opt.value"
              class="field-card__type"
              :class="{ 'field-card__type--active': col.type === opt.value }"
              @click="setFieldType(ci, opt.value)"
            >
              {{ opt.label }}
            </view>
          </view>

          <view class="field-card__secondary" @click="toggleFieldSecondary(ci)">
            <view class="field-card__switch" :class="{ 'field-card__switch--on': col.secondary }">
              <view class="field-card__switch-dot" />
            </view>
            <text class="field-card__secondary-text">次要字段（表格默认收起）</text>
          </view>

          <view v-if="col.type === 'radio' || col.type === 'multi'" class="field-card__options">
            <view v-for="(option, oi) in col.options" :key="oi" class="field-card__option">
              <input
                v-model="col.options[oi]"
                class="field-card__option-input"
                placeholder="输入选项内容"
                placeholder-class="editor__placeholder"
                maxlength="12"
              />
              <view
                class="field-card__option-btn"
                :class="{ 'field-card__option-btn--disabled': col.options.length <= 1 }"
                @click="removeOption(ci, oi)"
              >
                −
              </view>
            </view>
            <view class="field-card__option-add" @click="addOption(ci)">＋ 添加选项</view>
          </view>
        </view>

        <view class="add-dash" @click="addField">＋ 新增字段</view>
        <view class="field-list__hint">支持文本、日期、单选、多选、数值；数值列底部自动合计。例如：时间（日期）、内容（文本）、金额（数值）。</view>
      </view>
    </common-popup>

    <!-- 添加 / 编辑记录弹窗 -->
    <common-popup
      ref="recordPopupRef"
      :title="recordEditIndex > -1 ? '编辑记录' : '添加记录'"
      height="auto"
      max-height="90vh"
      show-bottom
      @close="onPopupClose"
    >
      <template #bottom>
        <view class="record-actions">
          <common-btn
            v-if="recordEditIndex > -1"
            type="danger"
            plain
            height="88rpx"
            @click="removeCurrentRow"
          >
            删除此行
          </common-btn>
          <common-btn type="primary" height="88rpx" @click="onSubmitRecord">
            保存
          </common-btn>
        </view>
      </template>
      <view class="record-form">
        <view v-for="(col, ci) in columns" :key="ci" class="record-form__row">
          <text class="record-form__label">{{ col.name }}</text>

          <!-- 文本 -->
          <input
            v-if="col.type === 'text'"
            v-model="draft[ci]"
            class="record-form__input"
            :placeholder="`请输入${col.name}`"
            placeholder-class="editor__placeholder"
            maxlength="50"
          />

          <!-- 日期 -->
          <view v-else-if="col.type === 'date'" class="record-form__date">
            <view class="record-form__date-box" @click="openRecordDatePicker(ci)">
              <text
                class="record-form__date-text"
                :class="{ 'record-form__date-text--ph': !draft[ci] }"
              >
                {{ draft[ci] || '选择日期' }}
              </text>
              <text class="iconfont icon-riqi record-form__date-icon" />
            </view>
            <view v-if="draft[ci]" class="record-form__date-clear" @click.stop="clearRecordDate(ci)">
              ×
            </view>
          </view>

          <!-- 数值 -->
          <view v-else-if="col.type === 'number'" class="record-form__number">
            <common-number-box v-model="draft[ci]" full-w :cursor-spacing="120" />
          </view>

          <!-- 单选 -->
          <view v-else-if="col.type === 'radio'" class="record-form__radios">
            <view
              v-for="option in col.options"
              :key="option"
              class="record-form__radio"
              :class="{ 'record-form__radio--active': draft[ci] === option }"
              :style="optionTagStyle(col, option, draft[ci] === option)"
              @click="selectRadio(ci, option)"
            >
              {{ option }}
            </view>
          </view>

          <!-- 多选 -->
          <view v-else-if="col.type === 'multi'" class="record-form__radios">
            <view
              v-for="option in col.options"
              :key="option"
              class="record-form__radio"
              :class="{ 'record-form__radio--active': multiSelected(ci, option) }"
              :style="optionTagStyle(col, option, multiSelected(ci, option))"
              @click="toggleMulti(ci, option)"
            >
              {{ option }}
            </view>
          </view>
        </view>
      </view>
    </common-popup>

    <!-- 记录日期选择（放到页面根节点，避免被弹层内的 transform 裁切） -->
    <common-date-picker
      ref="recordDatePickerRef"
      v-model="recordDateValue"
      :show-field="false"
    />
  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { computed, nextTick, ref, watch } from 'vue'
import { onLoad, onHide, onUnload } from '@dcloudio/uni-app'
import {
  addNote,
  deleteNote,
  getNotes,
  updateNote,
  type NoteColumn,
  type NoteFieldType,
  type NoteType,
} from '@/shared/db'

/** 字段编辑草稿：单选选项逐条编辑；origin 记录该字段在 columns 中的原始列位 */
interface FieldDraft {
  name: string
  type: NoteFieldType
  options: string[]
  /** 次要字段：表格默认收起 */
  secondary: boolean
  origin?: number
  /** 渲染 key，保证增删/排序时输入框状态不错乱 */
  uid: number
}
let fieldUidSeed = 0
const nextFieldUid = () => ++fieldUidSeed

const FIELD_TYPES: { value: NoteFieldType; label: string }[] = [
  { value: 'text', label: '文本' },
  { value: 'date', label: '日期' },
  { value: 'radio', label: '单选' },
  { value: 'multi', label: '多选' },
  { value: 'number', label: '数值' },
]

/** 项目笔记默认预设的字段 */
const DEFAULT_PROJECT_FIELDS: Omit<FieldDraft, 'uid'>[] = [
  { name: '时间', type: 'date', options: [], secondary: false },
  { name: '内容', type: 'text', options: [], secondary: false },
]

const pad = (n: number) => String(n).padStart(2, '0')

/** 表格横屏/竖屏切换：仅项目笔记，通过表格左上角 # 按钮手动切换（CSS 旋转模拟，不依赖系统屏幕方向） */
const isLandscape = ref(false)
/** 横屏全屏模式滚动：App 端旋转容器内 scroll-view 原生触摸滚动失效，改为触摸拖动驱动 scroll-top */
const landscapeScrollTop = ref(0)
let tableTouch: { startX: number; startTop: number } | null = null
let landscapeActualTop = 0

const toggleLandscape = () => {
  isLandscape.value = !isLandscape.value
  tableTouch = null
  landscapeActualTop = 0
  landscapeScrollTop.value = 0
}

const onTableTouchStart = (e: any) => {
  // #ifdef APP-PLUS
  if (!isLandscape.value) return
  const t = e?.touches?.[0]
  if (!t) return
  tableTouch = { startX: t.clientX, startTop: landscapeActualTop }
  // #endif
}
const onTableTouchMove = (e: any) => {
  // #ifdef APP-PLUS
  if (!isLandscape.value || !tableTouch) return
  const t = e?.touches?.[0]
  if (!t) return
  // 旋转 90° 后：屏幕向右拖动 = 表格向下滚动
  landscapeScrollTop.value = Math.max(0, tableTouch.startTop + (t.clientX - tableTouch.startX))
  if (e?.preventDefault) e.preventDefault()
  // #endif
}
const onTableTouchEnd = () => {
  // #ifdef APP-PLUS
  if (!tableTouch) return
  tableTouch = null
  landscapeScrollTop.value = landscapeActualTop
  // #endif
}

/** 表头与主体横向滚动同步（竖屏）：保证吸附的表头列和内容列对齐 */
const headScrollLeft = ref(0)
const bodyScrollLeft = ref(0)
const onHeadScroll = (e: any) => {
  if (isLandscape.value) return
  const x = e?.detail?.scrollLeft ?? 0
  headScrollLeft.value = x
  if (Math.abs(bodyScrollLeft.value - x) > 0.5) bodyScrollLeft.value = x
}
const onBodyScroll = (e: any) => {
  if (isLandscape.value) {
    landscapeActualTop = e?.detail?.scrollTop ?? 0
    if (!tableTouch) landscapeScrollTop.value = landscapeActualTop
    return
  }
  const x = e?.detail?.scrollLeft ?? 0
  bodyScrollLeft.value = x
  if (Math.abs(headScrollLeft.value - x) > 0.5) headScrollLeft.value = x
}

const noteId = ref(0)
const type = ref<NoteType>('text')
const title = ref('')
const content = ref('')
const columns = ref<FieldDraft[]>([])
const rows = ref<string[][]>([])

/** 编辑字段弹窗 */
const fieldPopupRef = ref<any>(null)
const fieldDraft = ref<FieldDraft[]>([])
/** 字段结构变化后重新判断弹窗高度与底部留白 */
const refreshFieldPopupHeight = () => {
  nextTick(() => fieldPopupRef.value?.refreshAutoHeight?.())
}

/** 记录弹窗 */
const recordPopupRef = ref<any>(null)
const recordEditIndex = ref(-1)
const draft = ref<Array<string | number>>([])
const recordDatePickerRef = ref<any>(null)
const recordDateTarget = ref(-1)
const recordDateValue = computed({
  get: () =>
    recordDateTarget.value > -1 ? String(draft.value[recordDateTarget.value] ?? '') : '',
  set: (value: string) => {
    if (recordDateTarget.value > -1) draft.value[recordDateTarget.value] = value
  },
})
const openRecordDatePicker = (ci: number) => {
  recordDateTarget.value = ci
  recordDatePickerRef.value?.open(String(draft.value[ci] ?? ''))
}
const clearRecordDate = (ci: number) => {
  draft.value[ci] = ''
}

const isEdit = computed(() => noteId.value > 0)
const isProject = computed(() => type.value === 'project')
const pageTitle = computed(() => {
  if (isEdit.value) return '编辑笔记'
  return isProject.value ? '新建项目' : '新建文本'
})

/** 次要字段折叠：默认收起，点「展开」显示所有列 */
const showSecondary = ref(false)
const hasSecondary = computed(() => columns.value.some((col) => col.secondary))
const secondaryCount = computed(() => columns.value.filter((col) => col.secondary).length)
/** 当前显示的列（携带原始列位，便于取 row[ci]） */
const visibleColumns = computed(() =>
  columns.value.map((col, ci) => ({ col, ci })).filter((item) => !item.col.secondary || showSecondary.value)
)
/** 展示用倒序行：最新添加的记录排最前；保留原始索引 ri 供编辑/删除，不改底层 rows 顺序 */
const displayRows = computed(() => rows.value.map((row, ri) => ({ row, ri })).reverse())
/** 当前可见列里是否有数值列，有才显示合计行 */
const hasNumberTotal = computed(() => visibleColumns.value.some((item) => item.col.type === 'number'))
/** 数值列求和：跳过空值与非数字 */
const numberTotal = (ci: number): string => {
  let sum = 0
  rows.value.forEach((row) => {
    const raw = String(row[ci] ?? '').trim()
    if (!raw) return
    const num = Number(raw)
    if (Number.isFinite(num)) sum += num
  })
  return String(Math.round(sum * 100) / 100)
}
/** 估算单字符宽度（rpx）：中文按字号，数字/字母约 0.6 字号，负号/小数点更窄 */
const charWidthRpx = (ch: string, fontSize: number): number => {
  if (/[\u4e00-\u9fa5\uff00-\uffef]/.test(ch)) return fontSize
  if (ch === '-' || ch === '.' || ch === ' ') return fontSize * 0.38
  return fontSize * 0.6
}
/** 估算文本宽度（rpx） */
const textWidthRpx = (text: string, fontSize: number): number =>
  Array.from(text).reduce((sum, ch) => sum + charWidthRpx(ch, fontSize), 0)

// 单元格左右 padding 18rpx*2 + 少量余量；列最小宽度；文本列换行阈值
const COL_PADDING_W = 48
const MIN_COL_W = 120
const TEXT_WRAP_CHARS = 15

/** 自动列宽：取「表头标题宽度」与「单元格最大内容宽度」的较大者 */
const autoColWidth = (col: FieldDraft, ci: number): string => {
  const headerW = textWidthRpx(col.name, 24)
  let contentW = 0
  rows.value.forEach((row) => {
    const text = cellText(col, row[ci])
    if (text) contentW = Math.max(contentW, textWidthRpx(text, 26))
  })
  return `${Math.max(MIN_COL_W, Math.ceil(Math.max(headerW, contentW) + COL_PADDING_W))}rpx`
}

/** 是否选择类字段（单选 / 多选），表格里用 tag 展示 */
const isChoiceType = (col: { type: NoteFieldType }) => col.type === 'radio' || col.type === 'multi'

// 选项 tag 自动配色（按选项下标循环取色，颜色柔和且文字可读）
const TAG_PALETTE = [
  { color: '#2f8ef2', bg: 'rgba(47, 142, 242, 0.12)' },
  { color: '#1fae7a', bg: 'rgba(31, 174, 122, 0.12)' },
  { color: '#e06c1f', bg: 'rgba(224, 108, 31, 0.13)' },
  { color: '#e5484d', bg: 'rgba(229, 72, 77, 0.12)' },
  { color: '#7c5cff', bg: 'rgba(124, 92, 255, 0.12)' },
  { color: '#0e93a6', bg: 'rgba(14, 147, 166, 0.12)' },
  { color: '#d6409f', bg: 'rgba(214, 64, 159, 0.12)' },
  { color: '#b78000', bg: 'rgba(183, 128, 0, 0.14)' },
]

const optionTagStyle = (col: { options: string[] }, option: string, active = false) => {
  const idx = col.options.indexOf(option)
  const hash = idx >= 0 ? idx : Array.from(option).reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  const palette = TAG_PALETTE[hash % TAG_PALETTE.length]
  return active
    ? { backgroundColor: palette.color, color: '#ffffff' }
    : { backgroundColor: palette.bg, color: palette.color }
}

/** 多选值以 JSON 数组字符串存储；兼容旧值/手动值（纯字符串视为单个选项） */
const parseMulti = (value: unknown): string[] => {
  const raw = String(value ?? '').trim()
  if (!raw) return []
  if (raw.startsWith('[')) {
    try {
      const list = JSON.parse(raw)
      if (Array.isArray(list)) return list.map((item) => String(item)).filter(Boolean)
    } catch (e) {
      // 非合法 JSON，按单个值处理
    }
  }
  return [raw]
}

const serializeMulti = (list: string[]) => (list.length ? JSON.stringify(list) : '')

/** 单元格展示的 tag 列表（单选单值、多选多值） */
const cellTags = (col: FieldDraft, value: unknown): string[] => {
  if (col.type === 'radio') {
    const raw = String(value ?? '')
    return raw ? [raw] : []
  }
  if (col.type === 'multi') return parseMulti(value)
  return []
}

/** 单选列自动列宽：取标题与所有选项 tag 宽度的较大者 */
const autoChoiceColWidth = (col: FieldDraft, ci: number): string => {
  const headerW = textWidthRpx(col.name, 24)
  const tagWidth = (text: string) => textWidthRpx(text, 22) + 28
  let contentW = 0
  col.options.forEach((option) => {
    if (option) contentW = Math.max(contentW, tagWidth(option))
  })
  rows.value.forEach((row) => {
    cellTags(col, row[ci]).forEach((tag) => {
      contentW = Math.max(contentW, tagWidth(tag))
    })
  })
  return `${Math.max(MIN_COL_W, Math.ceil(Math.max(headerW, contentW) + COL_PADDING_W))}rpx`
}

/** 多选列自动列宽：参考文本规则——内容不超过 15 字按内容自适应，超过则换行并以 15 字宽封顶 */
const autoMultiColWidth = (col: FieldDraft, ci: number): string => {
  const headerW = textWidthRpx(col.name, 24)
  const tagWidth = (text: string) => textWidthRpx(text, 22) + 28
  const tagGap = 8
  // 保证单个选项 tag 完整显示
  let contentW = 0
  col.options.forEach((option) => {
    if (option) contentW = Math.max(contentW, tagWidth(option))
  })
  let maxChars = 0
  rows.value.forEach((row) => {
    const tags = cellTags(col, row[ci])
    const text = cellText(col, row[ci])
    if (text) maxChars = Math.max(maxChars, String(text).length)
    if (tags.length) {
      const lineW =
        tags.reduce((sum, tag) => sum + tagWidth(tag), 0) + tagGap * (tags.length - 1)
      contentW = Math.max(contentW, lineW)
    }
  })
  if (maxChars > TEXT_WRAP_CHARS) {
    const limitW = textWidthRpx('字'.repeat(TEXT_WRAP_CHARS), 22) + 28
    return `${Math.max(MIN_COL_W, Math.ceil(Math.max(headerW, limitW) + COL_PADDING_W))}rpx`
  }
  return `${Math.max(MIN_COL_W, Math.ceil(Math.max(headerW, contentW) + COL_PADDING_W))}rpx`
}

/** 列宽按字段类型分配：日期列固定；数值/单选按内容自适应，多选参考文本规则；文本列不超过 15 字时按内容自适应，超过则换行并按 15 字宽封顶（横竖屏同一规则） */
const colWidth = (col: FieldDraft, ci: number) => {
  if (col.type === 'number') {
    return autoColWidthWithTotal(col, ci)
  }
  if (col.type === 'date') return '150rpx'
  if (col.type === 'multi') return autoMultiColWidth(col, ci)
  if (col.type === 'radio') return autoChoiceColWidth(col, ci)
  // 文本列
  let maxChars = 0
  rows.value.forEach((row) => {
    const text = cellText(col, row[ci])
    if (text) maxChars = Math.max(maxChars, String(text).length)
  })
  if (maxChars > TEXT_WRAP_CHARS) {
    const headerW = textWidthRpx(col.name, 24)
    const limitW = textWidthRpx('字'.repeat(TEXT_WRAP_CHARS), 26)
    return `${Math.max(MIN_COL_W, Math.ceil(Math.max(headerW, limitW) + COL_PADDING_W))}rpx`
  }
  return autoColWidth(col, ci)
}

/** 数值列自动列宽：除单元格最大值外，还要容下合计行数值 */
const autoColWidthWithTotal = (col: FieldDraft, ci: number): string => {
  const headerW = textWidthRpx(col.name, 24)
  let contentW = 0
  rows.value.forEach((row) => {
    const text = cellText(col, row[ci])
    if (text) contentW = Math.max(contentW, textWidthRpx(text, 26))
  })
  const totalText = numberTotal(ci)
  if (totalText) contentW = Math.max(contentW, textWidthRpx(totalText, 26))
  return `${Math.max(MIN_COL_W, Math.ceil(Math.max(headerW, contentW) + COL_PADDING_W))}rpx`
}
/** 单元格显示文本：日期列统一 YY-MMDD（如 2026-01-09 → 26-0109），多选以顿号连接，其余原样 */
const cellText = (col: FieldDraft, value: unknown): string => {
  const raw = String(value ?? '')
  if (col.type === 'multi') return parseMulti(raw).join('、')
  if (!raw || col.type !== 'date') return raw
  const m = raw.match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/) || raw.match(/^(\d{4})(\d{2})(\d{2})$/)
  if (m) return `${m[1].slice(2)}-${pad(Number(m[2]))}${pad(Number(m[3]))}`
  return raw
}
/** 解析日期单元格为 UTC 毫秒时间戳，无法解析返回 null */
const parseDateValue = (value: unknown): number | null => {
  const raw = String(value ?? '').trim()
  if (!raw) return null
  const m = raw.match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/) || raw.match(/^(\d{4})(\d{2})(\d{2})$/)
  if (!m) return null
  const y = Number(m[1])
  const mo = Number(m[2])
  const d = Number(m[3])
  const time = Date.UTC(y, mo - 1, d)
  const date = new Date(time)
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return null
  return time
}

/** 日期列每行距离上一次（更早一条）日期的天数：按列索引 → 原始行索引缓存 */
const dateGapMap = computed(() => {
  const result: Record<number, Record<number, number>> = {}
  columns.value.forEach((col, ci) => {
    if (col.type !== 'date') return
    const entries: { ri: number; time: number }[] = []
    rows.value.forEach((row, ri) => {
      const time = parseDateValue(row[ci])
      if (time !== null) entries.push({ ri, time })
    })
    // 同一天可能有多条记录：按去重后的日期升序找前一个更早日期
    const uniqueTimes = Array.from(new Set(entries.map((entry) => entry.time))).sort((a, b) => a - b)
    const prevGap: Record<number, number> = {}
    for (let i = 1; i < uniqueTimes.length; i++) {
      prevGap[uniqueTimes[i]] = Math.round((uniqueTimes[i] - uniqueTimes[i - 1]) / 86400000)
    }
    const perRow: Record<number, number> = {}
    entries.forEach((entry) => {
      const gap = prevGap[entry.time]
      if (gap !== undefined) perRow[entry.ri] = gap
    })
    result[ci] = perRow
  })
  return result
})

const dateGap = (ci: number, ri: number): number | null => dateGapMap.value[ci]?.[ri] ?? null

/** 内容超过 15 字符才换行完整显示，否则保持单行不省略 */
const shouldWrap = (value: unknown) => String(value ?? '').length > 15

/** 深拷贝字段（保留 origin，选项独立，重新分配渲染 key） */
const cloneFields = (list: Array<Omit<FieldDraft, 'uid'> & { uid?: number }>): FieldDraft[] =>
  list.map((col, index) => ({
    name: col.name,
    type: col.type,
    options: col.options.slice(),
    secondary: col.secondary === true,
    origin: col.origin !== undefined ? col.origin : index,
    uid: nextFieldUid(),
  }))

/** 让每条记录与字段数量保持一致 */
const syncRowWidth = (row: string[]) => {
  const next = row.slice(0, columns.value.length)
  while (next.length < columns.value.length) next.push('')
  return next
}

/** 项目新建：默认字段即可用，用户可通过「编辑字段」修改 */
const initProject = () => {
  columns.value = cloneFields(DEFAULT_PROJECT_FIELDS)
  rows.value = []
}

onLoad(async (query: any) => {
  const id = Number(query?.id || 0)
  if (!id) {
    const typeParam = String(query?.type || '')
    type.value = typeParam === 'project' ? 'project' : 'text'
    if (isProject.value) initProject()
    markReady()
    return
  }
  const notes = await getNotes()
  const note = notes.find((item) => item.id === id)
  if (!note) return
  noteId.value = note.id
  type.value = note.type || 'text'
  title.value = note.title
  content.value = note.content
  if (isProject.value) {
    columns.value = note.columns.length
      ? cloneFields(
          note.columns.map((col) => ({
            name: col.name,
            type: col.type || 'text',
            options: (col.options || []).slice(),
            secondary: col.secondary === true,
          }))
        )
      : cloneFields(DEFAULT_PROJECT_FIELDS)
    rows.value = note.rows.map((row) => syncRowWidth(row.map((cell) => String(cell ?? ''))))
  }
  markReady()
})

const goBack = () => {
  uni.navigateBack()
}

/* ---------- 编辑字段弹窗 ---------- */
const editFields = () => {
  fieldDraft.value = cloneFields(columns.value)
  fieldPopupRef.value?.open()
}

const addField = () => {
  fieldDraft.value.push({ name: '', type: 'text', options: [], secondary: false, uid: nextFieldUid() })
  refreshFieldPopupHeight()
}

const removeField = (ci: number) => {
  if (fieldDraft.value.length <= 1) {
    uni.showToast({ title: '至少保留一个字段', icon: 'none' })
    return
  }
  fieldDraft.value.splice(ci, 1)
  refreshFieldPopupHeight()
}

/** 调整字段顺序：dir = -1 上移，1 下移 */
const moveField = (ci: number, dir: -1 | 1) => {
  const target = ci + dir
  if (target < 0 || target >= fieldDraft.value.length) return
  const next = fieldDraft.value.slice()
  ;[next[ci], next[target]] = [next[target], next[ci]]
  fieldDraft.value = next
}

const setFieldType = (ci: number, next: NoteFieldType) => {
  const col = fieldDraft.value[ci]
  col.type = next
  if ((next === 'radio' || next === 'multi') && !col.options.length) col.options.push('')
  refreshFieldPopupHeight()
}

const toggleFieldSecondary = (ci: number) => {
  fieldDraft.value[ci].secondary = !fieldDraft.value[ci].secondary
}

const addOption = (ci: number) => {
  fieldDraft.value[ci].options.push('')
  refreshFieldPopupHeight()
}

const removeOption = (ci: number, oi: number) => {
  const col = fieldDraft.value[ci]
  if (col.options.length <= 1) {
    uni.showToast({ title: '至少保留一个选项', icon: 'none' })
    return
  }
  col.options.splice(oi, 1)
  refreshFieldPopupHeight()
}

/** 清理单选选项：去首尾空格并去重 */
const cleanOptions = (raw: string[]): string[] => {
  const result: string[] = []
  raw.forEach((entry) => {
    const value = String(entry ?? '').trim()
    if (value && !result.includes(value)) result.push(value)
  })
  return result
}

/** 校验字段，返回规范化后的字段定义；不通过返回 null */
const validateFields = (drafts: FieldDraft[]): NoteColumn[] | null => {
  if (!drafts.length) {
    uni.showToast({ title: '请先添加字段', icon: 'none' })
    return null
  }
  const names = drafts.map((col) => col.name.trim())
  if (names.some((name) => !name)) {
    uni.showToast({ title: '请填写字段名', icon: 'none' })
    return null
  }
  if (new Set(names).size !== names.length) {
    uni.showToast({ title: '字段名不能重复', icon: 'none' })
    return null
  }
  const result: NoteColumn[] = []
  for (let i = 0; i < drafts.length; i++) {
    const col = drafts[i]
    const name = names[i]
    if (col.type === 'radio' || col.type === 'multi') {
      const options = cleanOptions(col.options)
      if (!options.length) {
        uni.showToast({ title: `「${name}」请填写选项`, icon: 'none' })
        return null
      }
      if (options.length !== col.options.filter((entry) => !!String(entry ?? '').trim()).length) {
        uni.showToast({ title: `「${name}」选项不能重复`, icon: 'none' })
        return null
      }
      result.push({ name, type: col.type, options, secondary: col.secondary === true })
    } else {
      result.push({ name, type: col.type, options: [], secondary: col.secondary === true })
    }
  }
  return result
}

const onSubmitFields = () => {
  const cols = validateFields(fieldDraft.value)
  if (!cols) return
  // 按字段的新顺序重排每条记录：已有字段取原列位数据（origin），新增字段补空，删除字段自然丢弃
  rows.value = rows.value.map((row) =>
    fieldDraft.value.map((col) => (col.origin === undefined ? '' : String(row[col.origin] ?? ''))),
  )
  // cloneFields 会按新顺序重置 origin，后续编辑/排序都以最新列位为准
  columns.value = cloneFields(cols)
  fieldPopupRef.value?.close()
}

const onFieldPopupClose = () => {
  fieldDraft.value = []
}

/* ---------- 添加 / 编辑记录弹窗 ---------- */
const openAddRecord = () => {
  recordEditIndex.value = -1
  draft.value = columns.value.map(() => '')
  recordPopupRef.value?.open()
}

const openEditRecord = (ri: number) => {
  recordEditIndex.value = ri
  draft.value = columns.value.map((col, ci) => {
    const raw = String(rows.value[ri]?.[ci] ?? '')
    // 数值列转成 number，避免步进按钮做字符串拼接
    if (col.type === 'number') {
      const num = Number(raw)
      return raw !== '' && Number.isFinite(num) ? num : ''
    }
    return raw
  })
  recordPopupRef.value?.open()
}

const selectRadio = (ci: number, option: string) => {
  draft.value[ci] = draft.value[ci] === option ? '' : option
}

const multiSelected = (ci: number, option: string) => parseMulti(draft.value[ci]).includes(option)

const toggleMulti = (ci: number, option: string) => {
  const list = parseMulti(draft.value[ci])
  const idx = list.indexOf(option)
  if (idx >= 0) list.splice(idx, 1)
  else list.push(option)
  draft.value[ci] = serializeMulti(list)
}

const onPopupClose = () => {
  recordEditIndex.value = -1
  recordDateTarget.value = -1
  draft.value = []
}

const onSubmitRecord = () => {
  const values = columns.value.map((_, ci) => String(draft.value[ci] ?? '').trim())
  if (!values.some((value) => !!value)) {
    uni.showToast({ title: '请至少填写一项', icon: 'none' })
    return
  }
  if (recordEditIndex.value > -1) {
    rows.value[recordEditIndex.value] = values
  } else {
    rows.value.push(values)
  }
  recordPopupRef.value?.close()
}

/** 在编辑弹窗中删除当前记录行 */
const removeCurrentRow = () => {
  const ri = recordEditIndex.value
  if (ri < 0) return
  uni.showModal({
    title: '删除记录',
    content: '确定删除这条记录吗？',
    success: (res) => {
      if (!res.confirm) return
      rows.value.splice(ri, 1)
      recordEditIndex.value = -1
      recordPopupRef.value?.close()
    },
  })
}

/* ---------- 自动保存 ---------- */
// ready 用普通变量：onLoad 初始化数据时不能触发保存
let ready = false
let saveTimer: ReturnType<typeof setTimeout> | null = null
let saving = false
let pendingSave = false

/** 延迟到初始化 watch 跑完后才开放自动保存 */
const markReady = () => {
  setTimeout(() => {
    ready = true
  }, 50)
}

const doSave = async () => {
  if (saving) {
    pendingSave = true
    return
  }
  const t = title.value.trim()
  // 文本笔记标题、正文都为空：不创建/不更新空笔记
  if (!isProject.value && !t && !content.value.trim()) return
  let cols: NoteColumn[] = []
  if (isProject.value) {
    const validated = validateFields(columns.value)
    if (!validated) return
    cols = validated
  }
  const payload = {
    type: type.value,
    title: t,
    content: isProject.value ? '' : content.value,
    columns: cols,
    rows: isProject.value ? rows.value : [],
  }
  saving = true
  try {
    if (isEdit.value) {
      await updateNote(noteId.value, payload)
    } else {
      const created = await addNote(payload)
      noteId.value = created.id
    }
  } catch (e) {
    console.error('auto save error:', e)
    uni.showToast({ title: '保存失败', icon: 'none' })
  } finally {
    saving = false
  }
  if (pendingSave) {
    pendingSave = false
    void doSave()
  }
}

/** 防抖：输入停止 500ms 后保存 */
const scheduleSave = () => {
  if (!ready) return
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    saveTimer = null
    void doSave()
  }, 500)
}

// 监听所有会落库的数据变化：标题、正文、数据行、字段
watch([title, content, rows, columns], () => scheduleSave(), { deep: true })

/** 离开页面时把未完成的防抖保存立即执行 */
const flushSave = () => {
  if (saveTimer) {
    clearTimeout(saveTimer)
    saveTimer = null
    if (ready) void doSave()
  }
}
onHide(() => flushSave())
onUnload(() => flushSave())

const onDelete = () => {
  if (!isEdit.value) return
  uni.showModal({
    title: '删除笔记',
    content: title.value ? `确定删除「${title.value}」吗？` : '确定删除这篇笔记吗？',
    success: async (res) => {
      if (!res.confirm) return
      // 删除后取消待执行的自动保存，避免删除后又把数据写回
      ready = false
      if (saveTimer) {
        clearTimeout(saveTimer)
        saveTimer = null
      }
      await deleteNote(noteId.value)
      uni.showToast({ title: '已删除', icon: 'none' })
      setTimeout(() => {
        uni.navigateBack()
      }, 400)
    },
  })
}
</script>

<style lang="scss" scoped>
.page {
  // 导航栏高度：APP 端 = 状态栏占位 28px + 导航条 44px；H5 端无状态栏占位 = 44px
  --nav-offset: 44px;
  /* #ifdef APP-PLUS */
  --nav-offset: 72px;
  /* #endif */
  min-height: calc(100vh - 140rpx);
  padding: $commonPadding $commonPadding calc($commonPadding * 5);
  background: $color-bg;
  box-sizing: border-box;
}

.editor__placeholder {
  color: $text-weak;
}

/* ---------- 标题 / 正文卡片 ---------- */
.editor {
  background: $color-surface;
  border-radius: $smallRadius;
  padding: $smallPadding;
  box-shadow: $card-shadow;

  &__title {
    width: 100%;
    height: 64rpx;
    font-size: 26rpx;
    font-weight: 500;
    color: $text-title;
    box-sizing: border-box;
  }

  &__content {
    width: 100%;
    min-height: 380rpx;
    margin-top: 12rpx;
    padding-top: $commonPadding;
    border-top: 1rpx solid $color-border;
    font-size: 28rpx;
    line-height: 1.75;
    color: $text-body;
    box-sizing: border-box;
  }

  &__hint {
    margin-top: 16rpx;
    font-size: 21rpx;
    line-height: 1.6;
    color: $text-muted;
  }
}

/* ---------- 分组标题 ---------- */
.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 28rpx 4rpx 20rpx;

  &__title {
    display: flex;
    align-items: center;
    gap: 12rpx;
  }

  &__bar {
    width: 8rpx;
    height: 28rpx;
    border-radius: 4rpx;
    background: $theme-gradient;
  }

  &__text {
    font-size: 30rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__meta {
    font-size: 20rpx;
    font-weight: 400;
    color: $text-weak;
  }
}

/* ---------- 记录列表 ---------- */
.records {
  &__edit {
    padding: $smallPadding $commonPadding;
    font-size: 22rpx;
    font-weight: 500;
    color: $theme-color;
    background: $theme-soft;
    border-radius: 26rpx;
  }

  &__empty {
    padding: $commonPadding 0;
    text-align: center;
    font-size: 24rpx;
    color: $text-muted;
    background: $color-surface;
    border: 1rpx dashed $color-border;
    border-radius: $smallRadius;
  }

  &__hint {
    margin-top: 20rpx;
    text-align: center;
    font-size: 21rpx;
    color: $text-muted;
  }
}

/* ---------- 数据表：横向滚动 + 首列固定 ---------- */
.table-wrap {
  position: relative;
  border-radius: $smallRadius;
  // 必须 visible，表头才能 sticky 吸附在页面滚动上
  overflow: visible;
  box-shadow: $card-shadow;
}

/* 表头：滚动页面时吸附在导航栏下方，横向滚动与主体同步 */
.table-head {
  position: sticky;
  top: var(--nav-offset, 44px);
  z-index: 10;
  border-radius: $smallRadius $smallRadius 0 0;
  overflow: hidden;
  background: $color-bg-muted;
  box-shadow: 0 6rpx 12rpx rgba(17, 24, 39, 0.06);
}

.table-scroll {
  width: 100%;
  background: $color-surface;
  border-radius: 0 0 $smallRadius $smallRadius;
}

.table-scroll--head {
  border-radius: 0;
  background: transparent;
}

.table {
  display: inline-flex;
  flex-direction: column;
  min-width: 100%;

  &__row {
    display: flex;
    flex-direction: row;
    align-items: stretch;
    border-bottom: 1rpx solid $color-border;

    &:last-child {
      border-bottom: none;
    }

    &:not(&--head):not(&--total):active {
      background: rgba(var(--theme-color-rgb), 0.05);
    }

    &--head {
      background: $color-bg-muted;
    }

    &--total {
      background: $theme-soft;

      &:active {
        background: $theme-soft;
      }
    }
  }

  &__cell {
    flex-shrink: 0;
    min-height: 76rpx;
    padding: 0 $smallPadding;
    display: flex;
    align-items: center;
    font-size: 26rpx;
    color: $text-title;
    box-sizing: border-box;
    border-right: 1rpx solid $color-border;

    &--head {
      min-height: 68rpx;
      font-size: 24rpx;
      font-weight: 500;
      color: $text-secondary;
    }

    // 序号列固定：位置钉在最左，滚动时盖住后面单元格
    &--index {
      position: sticky;
      left: 0;
      z-index: 2;
      width: 72rpx;
      justify-content: center;
      background: $color-surface;
      color: $text-muted;
      font-weight: 500;
      box-shadow: 2rpx 0 6rpx rgba(17, 24, 39, 0.05);
    }

    &--head.table__cell--index {
      z-index: 3;
      background: $color-bg-muted;
      color: $text-secondary;
    }

    &--total.table__cell--index {
      background: $theme-soft;
      color: $theme-color;
    }

    &--total-index {
      padding: 0;
      font-size: 22rpx;
    }

    &--total {
      font-weight: 600;
    }

    // 删除列
    &--op {
      width: 72rpx;
      justify-content: center;
      padding: 0;
      border-right: none;
    }
  }

  &__value {
    width: 100%;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.35;
    padding: $smallPadding 0;

    &--empty {
      color: $text-weak;
    }

    &--total {
      color: $theme-color;
      font-weight: 600;
    }

    // 超过 15 字符：换行完整显示，不用省略号
    &--wrap {
      white-space: normal;
      overflow: visible;
      text-overflow: clip;
      word-break: break-all;
    }
  }

  // 单选 / 多选：彩色 tag 列表（多选自动换行）
  &__tags {
    width: 100%;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8rpx;
    padding: $smallPadding 0;
  }

  &__tag {
    display: inline-flex;
    align-items: center;
    max-width: 100%;
    padding: $smallPadding;
    border-radius: 8rpx;
    font-size: 22rpx;
    line-height: 1.4;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    box-sizing: border-box;
  }

  &__sec-tag {
    margin-left: 6rpx;
    padding: 0 $smallPadding;
    font-size: 18rpx;
    color: $text-muted;
    background: $color-surface;
    border-radius: 6rpx;
  }

  // 日期列：右下角小 tag 展示距上次记录天数（absolute 定位，不影响单元格原有间距）
  &__cell--date {
    position: relative;
  }

  &__day-tag {
    position: absolute;
    right: 6rpx;
    bottom: 2rpx;
    padding: 0 $smallPadding;
    border-radius: 4rpx;
    background: rgba(var(--theme-color-rgb), 0.1);
    font-size: 15rpx;
    line-height: 21rpx;
    color: $theme-color;
    white-space: nowrap;
  }

  &__del {
    width: 48rpx;
    height: 48rpx;
    line-height: 44rpx;
    text-align: center;
    border-radius: 50%;
    background: $color-bg;
    font-size: 32rpx;
    color: $text-muted;
  }

  // 放大/缩小按钮：表头左上角 # 单元格（仅项目笔记）
  &__orient-btn {
    padding: 0;

    &.table__cell--head.table__cell--index {
      color: $theme-color;
    }

    &:active {
      background: rgba(var(--theme-color-rgb), 0.14);
    }
  }

  &__orient-icon {
    font-size: 34rpx;
    line-height: 1;
  }
}

// 右侧渐隐，提示可横向滑动
.table-fade {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 40rpx;
  pointer-events: none;
  background: linear-gradient(
    90deg,
    rgba(var(--color-surface-rgb, 255, 255, 255), 0),
    rgba(var(--color-surface-rgb, 255, 255, 255), 0.95)
  );
}

.secondary-toggle {
  margin-top: 16rpx;
  padding: $smallPadding 0;
  text-align: center;
  font-size: 24rpx;
  font-weight: 500;
  color: $theme-color;
  background: $theme-soft;
  border-radius: $smallRadius;
}

/* ---------- 编辑字段弹窗 ---------- */
.field-list {
  &__hint {
    margin-top: 20rpx;
    text-align: center;
    font-size: 21rpx;
    line-height: 1.6;
    color: $text-muted;
  }
}

.field-card {
  margin-bottom: 20rpx;
  padding: $smallPadding $commonPadding $commonPadding;
  background: $color-surface-soft;
  border: 1rpx solid $color-border;
  border-radius: $smallRadius;

  &__top {
    display: flex;
    align-items: center;
    gap: 14rpx;
  }

  &__index {
    width: 40rpx;
    height: 40rpx;
    line-height: 40rpx;
    text-align: center;
    flex-shrink: 0;
    border-radius: 50%;
    background: $theme-soft;
    color: $theme-color;
    font-size: 22rpx;
    font-weight: 600;
  }

  &__name {
    flex: 1;
    min-width: 0;
    height: 64rpx;
    font-size: 30rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__del {
    width: 52rpx;
    height: 52rpx;
    line-height: 48rpx;
    text-align: center;
    flex-shrink: 0;
    border-radius: 50%;
    background: $color-surface;
    font-size: 34rpx;
    color: $text-muted;
  }

  &__move {
    width: 52rpx;
    height: 52rpx;
    line-height: 52rpx;
    text-align: center;
    flex-shrink: 0;
    border-radius: 50%;
    background: $color-surface;
    font-size: 28rpx;
    color: $text-secondary;

    &--disabled {
      color: $text-weak;
      opacity: 0.5;
    }
  }

  &__types {
    display: flex;
    gap: 8rpx;
    margin-top: 16rpx;
    padding: $smallPadding;
    background: $color-bg-muted;
    border-radius: $smallRadius;
  }

  &__type {
    flex: 1;
    height: 56rpx;
    line-height: 56rpx;
    text-align: center;
    font-size: 24rpx;
    color: $text-secondary;
    border-radius: $smallRadius;

    &--active {
      background: $theme-gradient;
      color: #ffffff;
      font-weight: 500;
      box-shadow: 0 4rpx 12rpx rgba(var(--theme-color-rgb), 0.22);
    }
  }

  &__secondary {
    display: flex;
    align-items: center;
    gap: 14rpx;
    margin-top: 16rpx;
    padding: $smallPadding;
  }

  &__switch {
    width: 68rpx;
    height: 38rpx;
    padding: $smallPadding;
    flex-shrink: 0;
    border-radius: 999rpx;
    background: $color-border;
    box-sizing: border-box;
    transition: background 0.2s;

    &--on {
      background: $theme-color;
    }
  }

  &__switch-dot {
    width: 32rpx;
    height: 32rpx;
    border-radius: 50%;
    background: $color-surface;
    box-shadow: 0 2rpx 6rpx rgba(17, 24, 39, 0.15);
    transition: transform 0.2s;
  }

  &__switch--on &__switch-dot {
    transform: translateX(30rpx);
  }

  &__secondary-text {
    font-size: 23rpx;
    color: $text-secondary;
  }

  &__options {
    margin-top: 16rpx;
    padding: $smallPadding;
    background: $color-surface;
    border-radius: $smallRadius;
    display: flex;
    flex-direction: column;
    gap: 12rpx;
  }

  &__option {
    display: flex;
    align-items: center;
    gap: 12rpx;
  }

  &__option-input {
    flex: 1;
    min-width: 0;
    height: 64rpx;
    padding: 0 $smallPadding;
    background: $color-surface-soft;
    border: 1rpx solid $color-border;
    border-radius: $smallRadius;
    font-size: 25rpx;
    color: $text-body;
    box-sizing: border-box;
  }

  &__option-btn {
    width: 52rpx;
    height: 52rpx;
    line-height: 48rpx;
    text-align: center;
    flex-shrink: 0;
    font-size: 34rpx;
    color: $text-secondary;
    background: $color-surface-soft;
    border-radius: 50%;
    box-sizing: border-box;

    &--disabled {
      color: $text-weak;
      background: $color-bg-muted;
    }
  }

  &__option-add {
    align-self: flex-start;
    padding: $smallPadding;
    font-size: 24rpx;
    font-weight: 500;
    color: $accent-orange;
  }
}

.add-dash {
  margin-top: 4rpx;
  height: 84rpx;
  line-height: 84rpx;
  text-align: center;
  font-size: 26rpx;
  font-weight: 500;
  color: $theme-color;
  background: $color-surface;
  border: 1rpx dashed rgba(var(--theme-color-rgb), 0.45);
  border-radius: $smallRadius;
  box-sizing: border-box;
}

/* ---------- 记录弹窗表单 ---------- */
.record-actions {
  display: flex;
  align-items: center;
  gap: 20rpx;

  .btn {
    flex: 1;
  }
}

.record-form {
  padding-bottom: $smallPadding;

  &__row {
    display: flex;
    align-items: center;
    gap: 20rpx;
    min-height: 104rpx;
    padding: $smallPadding 0;
    border-bottom: 1rpx solid $color-border;
    box-sizing: border-box;

    &:last-child {
      border-bottom: none;
    }
  }

  &__label {
    width: 140rpx;
    flex-shrink: 0;
    font-size: 27rpx;
    font-weight: 500;
    color: $text-secondary;
    word-break: break-all;
  }

  &__input {
    flex: 1;
    min-width: 0;
    height: 76rpx;
    padding: 0 $commonPadding;
    background: $color-bg;
    border-radius: $smallRadius;
    font-size: 28rpx;
    color: $text-title;
    box-sizing: border-box;
  }

  &__number {
    flex: 1;
    min-width: 0;

    :deep(.number-wrap) {
      width: 100%;
      height: 76rpx;
      border-radius: $smallRadius;
    }
  }

  &__date {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 10rpx;
  }

  &__date-box {
    flex: 1;
    min-width: 0;
    height: 76rpx;
    padding: 0 $commonPadding;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12rpx;
    box-sizing: border-box;
    background: $color-bg;
    border-radius: $smallRadius;
  }

  &__date-text {
    flex: 1;
    min-width: 0;
    font-size: 28rpx;
    color: $text-title;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;

    &--ph {
      color: $text-weak;
    }
  }

  &__date-icon {
    flex-shrink: 0;
    font-size: 30rpx;
    color: $text-muted;
  }

  &__date-clear {
    width: 48rpx;
    height: 48rpx;
    line-height: 44rpx;
    text-align: center;
    flex-shrink: 0;
    border-radius: 50%;
    background: $color-bg;
    font-size: 30rpx;
    color: $text-muted;
  }

  &__radios {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 14rpx;
    padding: $smallPadding 0;
  }

  &__radio {
    padding: $smallPadding $commonPadding;
    font-size: 25rpx;
    color: $text-body;
    background: $color-bg;
    border-radius: 32rpx;

    &--active {
      font-weight: 500;
      box-shadow: 0 4rpx 12rpx rgba(17, 24, 39, 0.12);
    }
  }
}

/* ===== 横屏：表格铺满整屏，一屏看全所有列 ===== */
.page--landscape {
  padding-bottom: $commonPadding;

  .editor {
    &__content {
      min-height: 160rpx;
    }
  }

  // 表格铺满可用宽度，列均分
  .table-wrap {
    width: 100%;
  }

  .table-scroll {
    width: 100%;
  }

  .table {
    display: flex;
    width: 100%;
    min-width: 100%;
  }

  .table__row {
    width: 100%;
  }

  // 各列按 colWidth 计算出的宽度展示；序号列/操作列固定
  .table__cell {
    flex: 0 0 auto;
    min-width: 96rpx;

    &--index,
    &--op {
      flex: 0 0 72rpx;
    }

    // 横屏一屏看全，序号列无需 sticky 悬浮
    &--index {
      position: static;
      box-shadow: none;
    }
  }

  // 横屏无横向滚动，去掉右侧渐隐提示
  .table-fade {
    display: none;
  }

  .records__hint {
    display: none;
  }

}

/* ===== 项目笔记横屏（CSS 旋转模拟，不调用系统方向）：表格旋转 90° 铺满全屏 ===== */
.page--table-full {
  // 隐藏标题/正文、区块头、次要字段切换、提示
  .editor,
  .section-head,
  .secondary-toggle,
  .records__hint {
    display: none;
  }

  // 表格容器：旋转 90° 铺满导航栏下方区域（导航栏不隐藏，也不留空隙）
  .table-wrap {
    position: fixed;
    top: 0;
    left: 0;
    width: calc(100vh - var(--nav-offset));
    height: 100vw;
    transform: translate(100vw, var(--nav-offset)) rotate(90deg);
    transform-origin: 0 0;
    z-index: 100;
    background: $color-bg;
    border-radius: 0;
    box-shadow: none;
    overflow: hidden;
  }

  // 表头浮在滚动区域上方常驻：数据行从表头下方穿过，被不透明表头遮住
  .table-head {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 5;
    border-radius: 0;
    overflow: hidden;
    box-shadow: none;
  }

  // 旋转坐标系内纵向滚动查看所有行：和原先一样占满容器高度
  .table-scroll {
    width: 100%;
    height: 100%;
    border-radius: 0;
  }

  .table-scroll--head {
    height: auto;
  }

  .table {
    display: flex;
    width: 100%;
    min-width: 100%;
    // 顶部留出表头高度（68rpx 单元格 + 1rpx 边框）
    margin-top: 69rpx;

    padding-top: 0;
    box-sizing: border-box;
  }

  // 表头自身不需要顶部占位
  .table--head {
    padding-top: 0;
  }

  .table__row {
    width: 100%;
  }

  // 各列按 colWidth 计算出的宽度展示（横竖屏同一规则）；序号列/操作列固定
  .table__cell {
    flex: 0 0 auto;
    min-width: 96rpx;

    &--index,
    &--op {
      flex: 0 0 72rpx;
    }

    &--index {
      position: static;
      box-shadow: none;
    }
  }

  .table-fade {
    display: none;
  }
}
</style>
