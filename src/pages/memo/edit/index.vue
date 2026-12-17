<template>
  <view class="page" :style="{ paddingTop: statusBarHeight + 'px' }">
    <view class="nav">
      <view class="nav__back" @click="goBack">‹</view>
      <view class="nav__title">{{ pageTitle }}</view>
      <view class="nav__space" />
    </view>

    <!-- 标题（文本笔记附带正文） -->
    <view class="editor">
      <input
        class="editor__title"
        v-model="title"
        :placeholder="isProject ? '项目标题（选填）' : '标题'"
        placeholder-class="editor__placeholder"
        maxlength="50"
      />
      <template v-if="!isProject">
        <textarea
          class="editor__content"
          v-model="content"
          placeholder="记录内容…一行一条，例如：&#10;2026.9.10 换芯 422"
          placeholder-class="editor__placeholder"
          :maxlength="-1"
          auto-height
        />
        <view class="editor__hint">一行一条记录，会按行展示；也可以写普通段落文本。</view>
      </template>
    </view>

    <!-- 项目笔记：记录列表 -->
    <view v-if="isProject" class="records">
      <view class="section-head">
        <view class="section-head__title">
          <view class="section-head__bar" />
          <text class="section-head__text">记录列表</text>
        </view>
        <view class="records__edit" @click="editFields">编辑字段</view>
      </view>

      <view v-if="rows.length" class="records__list">
        <view
          v-for="(row, ri) in rows"
          :key="ri"
          class="record-item"
          @click="openEditRecord(ri)"
        >
          <view class="record-item__index">{{ ri + 1 }}</view>
          <view class="record-item__body">
            <view v-for="(col, ci) in columns" :key="ci" class="record-item__field">
              <text class="record-item__name">{{ col.name }}</text>
              <text
                class="record-item__value"
                :class="{ 'record-item__value--empty': !row[ci] }"
              >
                {{ row[ci] || '未填写' }}
              </text>
            </view>
          </view>
          <view class="record-item__del" @click.stop="removeRow(ri)">×</view>
        </view>
      </view>
      <view v-else class="records__empty">还没有记录，点下方添加记录</view>

      <view class="add-dash" @click="openAddRecord">＋ 添加记录</view>
      <view class="records__hint">点击记录可修改，右侧 × 删除。</view>
    </view>

    <view class="footer-bar">
      <view v-if="isEdit" class="delete-btn" @click="onDelete">删除笔记</view>
      <view class="save-btn" @click="onSave">保存</view>
    </view>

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
        <view v-for="(col, ci) in fieldDraft" :key="ci" class="field-card">
          <view class="field-card__top">
            <view class="field-card__index">{{ ci + 1 }}</view>
            <input
              class="field-card__name"
              v-model="col.name"
              placeholder="输入字段名"
              placeholder-class="editor__placeholder"
              maxlength="10"
            />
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

          <view v-if="col.type === 'radio'" class="field-card__options">
            <view
              v-for="(option, oi) in col.options"
              :key="oi"
              class="field-card__option"
            >
              <input
                class="field-card__option-input"
                v-model="col.options[oi]"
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
        <view class="field-list__hint">支持文本、日期、单选；例如：时间（日期）、内容（文本）。</view>
      </view>
    </common-popup>

    <!-- 添加 / 编辑记录弹窗 -->
    <common-popup
      ref="recordPopupRef"
      :title="recordEditIndex > -1 ? '编辑记录' : '添加记录'"
      :height="popupHeight"
      btn-name="保存"
      show-bottom
      @submit="onSubmitRecord"
      @close="onPopupClose"
    >
      <view class="record-form">
        <view v-for="(col, ci) in columns" :key="ci" class="record-form__row">
          <text class="record-form__label">{{ col.name }}</text>

          <!-- 文本 -->
          <input
            v-if="col.type === 'text'"
            class="record-form__input"
            v-model="draft[ci]"
            :placeholder="`请输入${col.name}`"
            placeholder-class="editor__placeholder"
            maxlength="50"
          />

          <!-- 日期 -->
          <view v-else-if="col.type === 'date'" class="record-form__date">
            <picker
              class="record-form__picker"
              mode="date"
              :value="draft[ci] || today"
              @change="onDateChange(ci, $event)"
            >
              <view
                class="record-form__picker-box"
                :class="{ 'record-form__picker-box--empty': !draft[ci] }"
              >
                {{ draft[ci] || '选择日期' }}
              </view>
            </picker>
            <view v-if="draft[ci]" class="record-form__clear" @click="clearDraft(ci)">×</view>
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
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getStatusBarHeight } from '@/shared'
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
  origin?: number
}

const FIELD_TYPES: { value: NoteFieldType; label: string }[] = [
  { value: 'text', label: '文本' },
  { value: 'date', label: '日期' },
  { value: 'radio', label: '单选' },
]

/** 项目笔记默认预设的字段 */
const DEFAULT_PROJECT_FIELDS: FieldDraft[] = [
  { name: '时间', type: 'date', options: [] },
  { name: '内容', type: 'text', options: [] },
]

const pad = (n: number) => String(n).padStart(2, '0')
const today = (() => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
})()

const statusBarHeight = getStatusBarHeight()
const noteId = ref(0)
const type = ref<NoteType>('text')
const title = ref('')
const content = ref('')
const columns = ref<FieldDraft[]>([])
const rows = ref<string[][]>([])

/** 编辑字段弹窗 */
const fieldPopupRef = ref<any>(null)
const fieldDraft = ref<FieldDraft[]>([])
const removedOrigins = ref<number[]>([])

/** 记录弹窗 */
const recordPopupRef = ref<any>(null)
const recordEditIndex = ref(-1)
const draft = ref<string[]>([])

const isEdit = computed(() => noteId.value > 0)
const isProject = computed(() => type.value === 'project')
const pageTitle = computed(() => {
  if (isEdit.value) return '编辑笔记'
  return isProject.value ? '新建项目' : '新建文本'
})
const popupHeight = computed(() => {
  const count = Math.max(1, columns.value.length)
  return `${Math.min(74, 26 + count * 15)}vh`
})
const fieldPopupHeight = computed(() => {
  const count = Math.max(2, fieldDraft.value.length)
  return `${Math.min(80, 32 + count * 17)}vh`
})

/** 深拷贝字段（保留 origin，选项独立） */
const cloneFields = (list: FieldDraft[]): FieldDraft[] =>
  list.map((col, index) => ({
    name: col.name,
    type: col.type,
    options: col.options.slice(),
    origin: col.origin !== undefined ? col.origin : index,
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
          })),
        )
      : cloneFields(DEFAULT_PROJECT_FIELDS)
    rows.value = note.rows.map((row) => syncRowWidth(row.map((cell) => String(cell ?? ''))))
  }
})

const goBack = () => {
  uni.navigateBack()
}

/* ---------- 编辑字段弹窗 ---------- */
const editFields = () => {
  fieldDraft.value = cloneFields(columns.value)
  removedOrigins.value = []
  fieldPopupRef.value?.open()
}

const addField = () => {
  fieldDraft.value.push({ name: '', type: 'text', options: [] })
}

const removeField = (ci: number) => {
  if (fieldDraft.value.length <= 1) {
    uni.showToast({ title: '至少保留一个字段', icon: 'none' })
    return
  }
  const col = fieldDraft.value[ci]
  if (col.origin !== undefined) removedOrigins.value.push(col.origin)
  fieldDraft.value.splice(ci, 1)
}

const setFieldType = (ci: number, next: NoteFieldType) => {
  const col = fieldDraft.value[ci]
  col.type = next
  if (next === 'radio' && !col.options.length) col.options.push('')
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
      result.push({ name, type: 'radio', options })
    } else {
      result.push({ name, type: col.type, options: [] })
    }
  }
  return result
}

const onSubmitFields = () => {
  const cols = validateFields(fieldDraft.value)
  if (!cols) return
  // 删除字段时，同步删除已有记录中对应的列（从后往前，避免索引错位）
  removedOrigins.value
    .slice()
    .sort((a, b) => b - a)
    .forEach((origin) => rows.value.forEach((row) => row.splice(origin, 1)))
  fieldDraft.value.forEach((col) => {
    col.name = col.name.trim()
  })
  columns.value = cloneFields(fieldDraft.value)
  rows.value = rows.value.map((row) => syncRowWidth(row))
  fieldPopupRef.value?.close()
}

const onFieldPopupClose = () => {
  fieldDraft.value = []
  removedOrigins.value = []
}

/* ---------- 添加 / 编辑记录弹窗 ---------- */
const openAddRecord = () => {
  recordEditIndex.value = -1
  draft.value = columns.value.map(() => '')
  recordPopupRef.value?.open()
}

const openEditRecord = (ri: number) => {
  recordEditIndex.value = ri
  draft.value = columns.value.map((_, ci) => String(rows.value[ri]?.[ci] ?? ''))
  recordPopupRef.value?.open()
}

const onDateChange = (ci: number, event: any) => {
  draft.value[ci] = String(event?.detail?.value || '')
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

const removeRow = (ri: number) => {
  rows.value.splice(ri, 1)
}

const persist = async (input: {
  type: NoteType
  title: string
  content: string
  columns: NoteColumn[]
  rows: string[][]
}) => {
  try {
    if (isEdit.value) {
      await updateNote(noteId.value, input)
    } else {
      await addNote(input)
    }
    uni.showToast({ title: '已保存', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 400)
  } catch (e) {
    console.error('save note error:', e)
    uni.showToast({ title: '保存失败，请重试', icon: 'none' })
  }
}

const onSave = async () => {
  const t = title.value.trim()

  if (!isProject.value) {
    const c = content.value.trim()
    if (!t && !c) {
      uni.showToast({ title: '先写点内容吧', icon: 'none' })
      return
    }
    await persist({ type: type.value, title: t, content: content.value, columns: [], rows: [] })
    return
  }

  const cols = validateFields(columns.value)
  if (!cols) return
  await persist({ type: type.value, title: t, content: '', columns: cols, rows: rows.value })
}

const onDelete = () => {
  if (!isEdit.value) return
  uni.showModal({
    title: '删除笔记',
    content: title.value ? `确定删除「${title.value}」吗？` : '确定删除这篇笔记吗？',
    success: async (res) => {
      if (!res.confirm) return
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
  min-height: 100vh;
  padding: 0 $commonPadding 220rpx;
  background: #f5f6f8;
  box-sizing: border-box;
}

.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx 0 24rpx;

  &__back {
    width: 64rpx;
    height: 64rpx;
    line-height: 60rpx;
    text-align: center;
    border-radius: 50%;
    background: #ffffff;
    color: $text-secondary;
    font-size: 40rpx;
    box-shadow: $card-shadow;
    flex-shrink: 0;
  }

  &__title {
    font-size: 34rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__space {
    width: 64rpx;
  }
}

.editor__placeholder {
  color: $text-weak;
}

/* ---------- 标题 / 正文卡片 ---------- */
.editor {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 20rpx 28rpx;
  box-shadow: $card-shadow;

  &__title {
    width: 100%;
    height: 80rpx;
    font-size: 32rpx;
    font-weight: 600;
    color: $text-title;
    box-sizing: border-box;
  }

  &__content {
    width: 100%;
    min-height: 380rpx;
    margin-top: 12rpx;
    padding-top: 24rpx;
    border-top: 1rpx solid #f2f4f7;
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
}

/* ---------- 记录列表 ---------- */
.records {
  &__edit {
    padding: 8rpx 22rpx;
    font-size: 22rpx;
    font-weight: 500;
    color: $theme-color;
    background: #fff1f1;
    border-radius: 26rpx;
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: 18rpx;
  }

  &__empty {
    padding: 56rpx 0;
    text-align: center;
    font-size: 24rpx;
    color: $text-muted;
    background: #ffffff;
    border: 1rpx dashed #e3e6ec;
    border-radius: 20rpx;
  }

  &__hint {
    margin-top: 20rpx;
    text-align: center;
    font-size: 21rpx;
    color: $text-muted;
  }
}

.record-item {
  display: flex;
  align-items: flex-start;
  gap: 16rpx;
  padding: 22rpx 18rpx 22rpx 20rpx;
  background: #ffffff;
  border-radius: 20rpx;
  box-shadow: $card-shadow;

  &__index {
    width: 44rpx;
    height: 44rpx;
    line-height: 44rpx;
    text-align: center;
    flex-shrink: 0;
    border-radius: 50%;
    background: $theme-gradient;
    color: #ffffff;
    font-size: 22rpx;
    font-weight: 600;
  }

  &__body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 10rpx;
    padding-top: 2rpx;
  }

  &__field {
    display: flex;
    align-items: flex-start;
    gap: 14rpx;
    font-size: 26rpx;
    line-height: 1.5;
  }

  &__name {
    flex-shrink: 0;
    max-width: 40%;
    color: $text-secondary;
    word-break: break-all;
  }

  &__value {
    flex: 1;
    min-width: 0;
    color: $text-title;
    word-break: break-all;

    &--empty {
      color: $text-weak;
    }
  }

  &__del {
    width: 48rpx;
    height: 48rpx;
    line-height: 44rpx;
    text-align: center;
    flex-shrink: 0;
    border-radius: 50%;
    background: #f5f6f8;
    font-size: 32rpx;
    color: $text-muted;
  }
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
  background: #fafbfc;
  border: 1rpx solid #eef0f3;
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
    background: #fff1f1;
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
    background: #ffffff;
    font-size: 34rpx;
    color: $text-muted;
  }

  &__types {
    display: flex;
    gap: 8rpx;
    margin-top: 16rpx;
    padding: 6rpx;
    background: #eef0f3;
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
      box-shadow: 0 4rpx 12rpx rgba(255, 92, 88, 0.22);
    }
  }

  &__options {
    margin-top: 16rpx;
    padding: 16rpx 16rpx 8rpx;
    background: #ffffff;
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
    background: #f7f8fa;
    border: 1rpx solid #e8ebf0;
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
    background: #f7f8fa;
    border-radius: 50%;
    box-sizing: border-box;

    &--disabled {
      color: $text-weak;
      background: #f0f2f5;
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
  background: #ffffff;
  border: 1rpx dashed rgba(255, 92, 88, 0.45);
  border-radius: 20rpx;
  box-sizing: border-box;
}

/* ---------- 记录弹窗表单 ---------- */
.record-form {
  padding-bottom: 8rpx;

  &__row {
    display: flex;
    align-items: center;
    gap: 20rpx;
    min-height: 104rpx;
    padding: 14rpx 0;
    border-bottom: 1rpx solid #f2f4f7;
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
    background: #f5f6f8;
    border-radius: 14rpx;
    font-size: 28rpx;
    color: $text-title;
    box-sizing: border-box;
  }

  &__date {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 10rpx;
  }

  &__picker {
    flex: 1;
    min-width: 0;
  }

  &__picker-box {
    height: 76rpx;
    line-height: 76rpx;
    padding: 0 22rpx;
    background: #f5f6f8;
    border-radius: 14rpx;
    font-size: 28rpx;
    color: $text-title;
    box-sizing: border-box;

    &--empty {
      color: $text-weak;
    }
  }

  &__clear {
    width: 48rpx;
    height: 48rpx;
    line-height: 44rpx;
    text-align: center;
    flex-shrink: 0;
    border-radius: 50%;
    background: #f5f6f8;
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
    background: #f5f6f8;
    border-radius: 32rpx;

    &--active {
      background: $theme-gradient;
      color: #ffffff;
      font-weight: 500;
      box-shadow: 0 4rpx 12rpx rgba(255, 92, 88, 0.22);
    }
  }
}

.footer-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
  display: flex;
  gap: 20rpx;
  padding: 20rpx $commonPadding calc(20rpx + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, rgba(245, 246, 248, 0), #f5f6f8 30%);
}

.delete-btn {
  flex: 1;
  height: 88rpx;
  line-height: 86rpx;
  text-align: center;
  font-size: 28rpx;
  font-weight: 500;
  color: $theme-color;
  background: #fff1f1;
  border: 1rpx solid #ffd6d4;
  border-radius: 44rpx;
  box-sizing: border-box;
}

.save-btn {
  flex: 2;
  height: 88rpx;
  line-height: 88rpx;
  text-align: center;
  background: $theme-gradient;
  color: #fff;
  font-size: 30rpx;
  font-weight: 500;
  border-radius: 44rpx;
  box-shadow: 0 8rpx 20rpx rgba(255, 92, 88, 0.28);
}
</style>
