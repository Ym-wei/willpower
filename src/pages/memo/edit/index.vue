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

      <view v-if="rows.length" class="table-wrap">
        <scroll-view class="table-scroll" :scroll-x="!isLandscape" :scroll-y="isLandscape" enable-flex>
          <view class="table">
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
                :style="{ width: colWidth(item.col) }"
              >
                {{ item.col.name }}
                <text v-if="item.col.secondary" class="table__sec-tag">次</text>
              </view>
            </view>
            <!-- 数据行：倒序展示（最新在前），保留原始索引供编辑/删除 -->
            <view v-for="entry in displayRows" :key="entry.ri" class="table__row" @click="openEditRecord(entry.ri)">
              <view class="table__cell table__cell--index">{{ entry.ri + 1 }}</view>
              <view
                v-for="item in visibleColumns"
                :key="item.ci"
                class="table__cell"
                :style="{ width: colWidth(item.col) }"
              >
                <text
                  class="table__value"
                  :class="{
                    'table__value--empty': !entry.row[item.ci],
                    'table__value--wrap': shouldWrap(entry.row[item.ci]),
                  }"
                >
                  {{ cellText(item.col, entry.row[item.ci]) || '—' }}
                </text>
              </view>
            </view>
            <!-- 合计行：数值列求和 -->
            <view v-if="hasNumberTotal" class="table__row table__row--total">
              <view class="table__cell table__cell--index table__cell--total-index">合计</view>
              <view
                v-for="item in visibleColumns"
                :key="`total-${item.ci}`"
                class="table__cell table__cell--total"
                :style="{ width: colWidth(item.col) }"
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
      :height="fieldPopupHeight"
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

          <view v-if="col.type === 'radio'" class="field-card__options">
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
        <view class="field-list__hint">支持文本、日期、单选、数值；数值列底部自动合计。例如：时间（日期）、内容（文本）、金额（数值）。</view>
      </view>
    </common-popup>

    <!-- 添加 / 编辑记录弹窗 -->
    <common-popup
      ref="recordPopupRef"
      :title="recordEditIndex > -1 ? '编辑记录' : '添加记录'"
      :height="popupHeight"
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
            <view
              class="record-form__picker-box"
              :class="{ 'record-form__picker-box--empty': !draft[ci] }"
              @click="openDatePicker(ci)"
            >
              <text class="record-form__picker-value">{{ draft[ci] || '选择日期' }}</text>
              <text class="record-form__picker-icon iconfont icon-riqi" />
            </view>
            <view v-if="draft[ci]" class="record-form__clear" @click="clearDraft(ci)">×</view>
          </view>

          <!-- 数值 -->
          <view v-else-if="col.type === 'number'" class="record-form__number">
            <common-number-box v-model="draft[ci]" full-w :cursor-spacing="120" />
          </view>

          <!-- 单选 -->
          <view v-else class="record-form__radios">
            <view
              v-for="option in col.options"
              :key="option"
              class="record-form__radio"
              :class="{ 'record-form__radio--active': draft[ci] === option }"
              @click="selectRadio(ci, option)"
            >
              {{ option }}
            </view>
          </view>
        </view>
      </view>
    </common-popup>

    <!-- 日期选择弹层 -->
    <common-date-picker ref="datePickerRef" @confirm="onDateConfirm" />
  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { computed, ref, watch } from 'vue'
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
  { value: 'number', label: '数值' },
]

/** 项目笔记默认预设的字段 */
const DEFAULT_PROJECT_FIELDS: Omit<FieldDraft, 'uid'>[] = [
  { name: '时间', type: 'date', options: [], secondary: false },
  { name: '内容', type: 'text', options: [], secondary: false },
]

const pad = (n: number) => String(n).padStart(2, '0')
const today = (() => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
})()

/** 表格横屏/竖屏切换：仅项目笔记，通过表格左上角 # 按钮手动切换（CSS 旋转模拟，不依赖系统屏幕方向） */
const isLandscape = ref(false)
const toggleLandscape = () => {
  isLandscape.value = !isLandscape.value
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

/** 记录弹窗 */
const recordPopupRef = ref<any>(null)
const recordEditIndex = ref(-1)
const draft = ref<Array<string | number>>([])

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
  columns.value.map((col, ci) => ({ col, ci })).filter(item => !item.col.secondary || showSecondary.value)
)
/** 展示用倒序行：最新添加的记录排最前；保留原始索引 ri 供编辑/删除，不改底层 rows 顺序 */
const displayRows = computed(() => rows.value.map((row, ri) => ({ row, ri })).reverse())
/** 当前可见列里是否有数值列，有才显示合计行 */
const hasNumberTotal = computed(() => visibleColumns.value.some(item => item.col.type === 'number'))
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
/** 列宽按字段类型分配：日期列固定宽度（YYMMDD 六位），文本列加宽容纳约 15 字，单选窄 */
const colWidth = (col: FieldDraft) => {
  // 横屏：不设固定宽度，交给 CSS flex 均分铺满整屏
  if (isLandscape.value) return ''
  if (col.type === 'date') return '150rpx'
  if (col.type === 'radio') return '150rpx'
  if (col.type === 'number') return '220rpx'
  return '440rpx'
}
/** 单元格显示文本：日期列统一 YYMMDD（如 2026-01-09 → 260109），其余原样 */
const cellText = (col: FieldDraft, value: unknown): string => {
  const raw = String(value ?? '')
  if (!raw || col.type !== 'date') return raw
  const m = raw.match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/) || raw.match(/^(\d{4})(\d{2})(\d{2})$/)
  if (m) return `${m[1].slice(2)}${pad(Number(m[2]))}${pad(Number(m[3]))}`
  return raw
}
/** 内容超过 15 字符才换行完整显示，否则保持单行不省略 */
const shouldWrap = (value: unknown) => String(value ?? '').length > 15
const popupHeight = computed(() => {
  return `90vh`
})
const fieldPopupHeight = computed(() => {
  return `85vh`
})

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
}

const removeField = (ci: number) => {
  if (fieldDraft.value.length <= 1) {
    uni.showToast({ title: '至少保留一个字段', icon: 'none' })
    return
  }
  fieldDraft.value.splice(ci, 1)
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
  if (next === 'radio' && !col.options.length) col.options.push('')
}

const toggleFieldSecondary = (ci: number) => {
  fieldDraft.value[ci].secondary = !fieldDraft.value[ci].secondary
}

const addOption = (ci: number) => {
  fieldDraft.value[ci].options.push('')
}

const removeOption = (ci: number, oi: number) => {
  const col = fieldDraft.value[ci]
  if (col.options.length <= 1) {
    uni.showToast({ title: '至少保留一个选项', icon: 'none' })
    return
  }
  col.options.splice(oi, 1)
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
    if (col.type === 'radio') {
      const options = cleanOptions(col.options)
      if (!options.length) {
        uni.showToast({ title: `「${name}」请填写选项`, icon: 'none' })
        return null
      }
      if (options.length !== col.options.filter((entry) => !!String(entry ?? '').trim()).length) {
        uni.showToast({ title: `「${name}」选项不能重复`, icon: 'none' })
        return null
      }
      result.push({ name, type: 'radio', options, secondary: col.secondary === true })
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

const datePickerRef = ref<any>(null)
/** 当前正在选择日期的字段下标 */
const dateTarget = ref(-1)

const openDatePicker = (ci: number) => {
  dateTarget.value = ci
  datePickerRef.value?.open(draft.value[ci] || today)
}

const onDateConfirm = (value: string) => {
  const ci = dateTarget.value
  if (ci > -1 && ci < draft.value.length) draft.value[ci] = value
  dateTarget.value = -1
}

const clearDraft = (ci: number) => {
  draft.value[ci] = ''
}

const selectRadio = (ci: number, option: string) => {
  draft.value[ci] = draft.value[ci] === option ? '' : option
}

const onPopupClose = () => {
  recordEditIndex.value = -1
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
  min-height: calc(100vh - 140rpx);
  padding: $commonPadding $commonPadding 120rpx;
  background: $color-bg;
  box-sizing: border-box;
}

.editor__placeholder {
  color: $text-weak;
}

/* ---------- 标题 / 正文卡片 ---------- */
.editor {
  background: $color-surface;
  border-radius: 24rpx;
  padding: 10rpx 20rpx;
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
    padding-top: 24rpx;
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
    padding: 8rpx 22rpx;
    font-size: 22rpx;
    font-weight: 500;
    color: $theme-color;
    background: $theme-soft;
    border-radius: 26rpx;
  }

  &__empty {
    padding: 56rpx 0;
    text-align: center;
    font-size: 24rpx;
    color: $text-muted;
    background: $color-surface;
    border: 1rpx dashed $color-border;
    border-radius: 20rpx;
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
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: $card-shadow;
}

.table-scroll {
  width: 100%;
  background: $color-surface;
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
    padding: 0 18rpx;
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
    padding: 12rpx 0;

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

  &__sec-tag {
    margin-left: 6rpx;
    padding: 0 6rpx;
    font-size: 18rpx;
    color: $text-muted;
    background: $color-surface;
    border-radius: 6rpx;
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
  padding: 14rpx 0;
  text-align: center;
  font-size: 24rpx;
  font-weight: 500;
  color: $theme-color;
  background: $theme-soft;
  border-radius: 16rpx;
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
  padding: 20rpx 22rpx 24rpx;
  background: $color-surface-soft;
  border: 1rpx solid $color-border;
  border-radius: 20rpx;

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
    padding: 6rpx;
    background: $color-bg-muted;
    border-radius: 14rpx;
  }

  &__type {
    flex: 1;
    height: 56rpx;
    line-height: 56rpx;
    text-align: center;
    font-size: 24rpx;
    color: $text-secondary;
    border-radius: 10rpx;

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
    padding: 4rpx 6rpx;
  }

  &__switch {
    width: 68rpx;
    height: 38rpx;
    padding: 3rpx;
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
    padding: 16rpx 16rpx 8rpx;
    background: $color-surface;
    border-radius: 14rpx;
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
    padding: 0 20rpx;
    background: $color-surface-soft;
    border: 1rpx solid $color-border;
    border-radius: 12rpx;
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
    padding: 6rpx 4rpx 8rpx;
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
  border-radius: 20rpx;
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
  padding-bottom: 8rpx;

  &__row {
    display: flex;
    align-items: center;
    gap: 20rpx;
    min-height: 104rpx;
    padding: 14rpx 0;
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
    padding: 0 22rpx;
    background: $color-bg;
    border-radius: 14rpx;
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
      border-radius: 14rpx;
    }
  }


  &__date {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 10rpx;
  }

  &__picker-box {
    flex: 1;
    min-width: 0;
    height: 76rpx;
    padding: 0 22rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12rpx;
    background: $color-bg;
    border-radius: 14rpx;
    box-sizing: border-box;

    &--empty {
      .record-form__picker-value {
        color: $text-weak;
      }
    }
  }

  &__picker-value {
    flex: 1;
    min-width: 0;
    font-size: 28rpx;
    color: $text-title;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__picker-icon {
    flex-shrink: 0;
    font-size: 30rpx;
    color: $text-muted;
  }

  &__clear {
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
    padding: 6rpx 0;
  }

  &__radio {
    padding: 12rpx 28rpx;
    font-size: 25rpx;
    color: $text-body;
    background: $color-bg;
    border-radius: 32rpx;

    &--active {
      background: $theme-gradient;
      color: #ffffff;
      font-weight: 500;
      box-shadow: 0 4rpx 12rpx rgba(var(--theme-color-rgb), 0.22);
    }
  }
}

/* ===== 横屏：表格铺满整屏，一屏看全所有列 ===== */
.page--landscape {
  padding-bottom: 24rpx;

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

  // 各列平分剩余宽度；序号列/操作列固定
  .table__cell {
    flex: 1 1 0;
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
  // 导航栏高度：APP 端 = 状态栏占位 28px + 导航条 44px；H5 端无状态栏占位 = 44px
  .table-wrap {
    --nav-offset: 44px;
    /* #ifdef APP-PLUS */
    --nav-offset: 72px;
    /* #endif */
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
  }

  // 旋转坐标系内纵向滚动查看所有行
  .table-scroll {
    width: 100%;
    height: 100%;
  }

  .table {
    display: flex;
    width: 100%;
    min-width: 100%;
  }

  .table__row {
    width: 100%;
  }

  // 表头吸顶：滚动时仍能看到列名与左上角切换按钮
  .table__row--head {
    position: sticky;
    top: 0;
    z-index: 5;
  }

  // 各列平分剩余宽度；序号列/操作列固定
  .table__cell {
    flex: 1 1 0;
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
