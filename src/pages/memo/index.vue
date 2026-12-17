<template>
  <view class="page" :style="[{ paddingTop: statusBarHeight + 'px' }, themeVarsRef]">
    <view class="nav">
      <view class="nav__back" @click="goBack">‹</view>
      <view class="nav__title-wrap">
        <view class="nav__title">笔记</view>
        <view class="nav__sub">{{ notes.length ? `${notes.length} 篇笔记` : '随手记录' }}</view>
      </view>
      <view class="nav__space" />
    </view>

    <view class="search">
      <text class="iconfont search__icon icon-suo" />
      <input
        class="search__input"
        v-model="keyword"
        placeholder="搜索标题或内容"
        placeholder-class="search__placeholder"
        confirm-type="search"
      />
      <text v-if="keyword" class="search__clear" @click="keyword = ''">×</text>
    </view>

    <view class="tabs">
      <view
        v-for="tab in tabs"
        :key="tab.key"
        class="tabs__item"
        :class="{ 'tabs__item--active': activeType === tab.key }"
        @click="activeType = tab.key"
      >
        {{ tab.label }}
        <text class="tabs__count">{{ tabCount(tab.key) }}</text>
      </view>
    </view>

    <template v-if="filteredNotes.length">
      <view class="board">
        <view v-for="(column, colIndex) in columns" :key="colIndex" class="board__col">
          <view
            v-for="note in column"
            :key="note.id"
            class="card"
            :class="{ 'card--project': note.type === 'project' }"
            @click="openNote(note)"
            @longpress="onDeleteNote(note)"
          >
            <view class="card__head">
              <text class="card__title">{{ note.title || '未命名' }}</text>
              <text class="card__date">{{ formatDate(note.updatedAt) }}</text>
            </view>
            <template v-if="note.type === 'project'">
              <view v-if="note.columns.length && note.rows.length" class="mini">
                <view v-for="(row, ri) in note.rows.slice(0, 2)" :key="ri" class="mini__record">
                  <text
                    v-for="(col, ci) in note.columns.slice(0, 3)"
                    :key="ci"
                    class="mini__value"
                  >
                    {{ row[ci] || '—' }}
                  </text>
                  <text v-if="note.columns.length > 3" class="mini__more">…</text>
                </view>
                <view v-if="note.rows.length > 2" class="mini__footer">
                  共 {{ note.rows.length }} 条记录
                </view>
              </view>
              <view v-else class="card__content card__content--empty">还没有记录</view>
            </template>
            <view v-else-if="note.content" class="card__content">{{ note.content }}</view>
          </view>
        </view>
      </view>
    </template>
    <view v-else class="empty-wrap">
      <common-empty :title="keyword ? '没有匹配的笔记' : '还没有笔记，点右下角 + 新建'" small />
    </view>

    <view class="fab" @click="goAdd">+</view>
  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getStatusBarHeight } from '@/shared'
import { deleteNote, getNotes, type NoteItem, type NoteType } from '@/shared/db'

const statusBarHeight = getStatusBarHeight()
const notes = ref<NoteItem[]>([])
const keyword = ref('')
const activeType = ref<'all' | NoteType>('all')

const tabs: { key: 'all' | NoteType; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'text', label: '文本' },
  { key: 'project', label: '项目' },
]

const tabCount = (key: 'all' | NoteType) => {
  if (key === 'all') return notes.value.length
  return notes.value.filter((note) => (note.type || 'text') === key).length
}

const load = async () => {
  notes.value = await getNotes()
}

onShow(() => {
  load()
})

const filteredNotes = computed(() => {
  const key = keyword.value.trim().toLowerCase()
  return notes.value.filter((note) => {
    if (activeType.value !== 'all' && (note.type || 'text') !== activeType.value) return false
    if (!key) return true
    const haystack = [
      note.title,
      note.content,
      ...note.columns.map((col) => `${col.name} ${(col.options || []).join(' ')}`),
      ...note.rows.flat(),
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(key)
  })
})

/** 瀑布流：按内容行数估算高度，贪心分配到较矮的一列 */
const columns = computed(() => {
  const cols: NoteItem[][] = [[], []]
  const heights = [0, 0]
  filteredNotes.value.forEach((note) => {
    const contentLines =
      note.type === 'project'
        ? Math.min(6, note.rows.length + 1)
        : note.content
          ? Math.min(6, note.content.split('\n').length)
          : 0
    const estimate = (note.title ? 1.6 : 0) + contentLines + 1
    const target = heights[0] <= heights[1] ? 0 : 1
    cols[target].push(note)
    heights[target] += estimate
  })
  return cols
})

const formatDate = (iso: string) => {
  try {
    const d = new Date(iso)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`
  } catch (e) {
    return ''
  }
}

const goBack = () => {
  uni.navigateBack()
}

const goAdd = () => {
  uni.showActionSheet({
    itemList: ['文本笔记', '项目笔记'],
    success: (res) => {
      const type = res.tapIndex === 1 ? 'project' : 'text'
      uni.navigateTo({ url: `/pages/memo/edit/index?type=${type}` })
    },
  })
}

const openNote = (note: NoteItem) => {
  uni.navigateTo({ url: `/pages/memo/edit/index?id=${note.id}` })
}

const onDeleteNote = (note: NoteItem) => {
  uni.showModal({
    title: '删除笔记',
    content: note.title ? `确定删除「${note.title}」吗？` : '确定删除这篇笔记吗？',
    success: async (res) => {
      if (!res.confirm) return
      await deleteNote(note.id)
      await load()
      uni.showToast({ title: '已删除', icon: 'none' })
    },
  })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 0 $commonPadding 160rpx;
  background: $color-bg;
  box-sizing: border-box;
}

.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx 0 20rpx;

  &__back {
    width: 64rpx;
    height: 64rpx;
    line-height: 60rpx;
    text-align: center;
    border-radius: 50%;
    background: $color-surface;
    color: $text-secondary;
    font-size: 40rpx;
    box-shadow: $card-shadow;
    flex-shrink: 0;
  }

  &__title-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  &__title {
    font-size: 34rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__sub {
    margin-top: 2rpx;
    font-size: 20rpx;
    color: $text-muted;
  }

  &__space {
    width: 64rpx;
  }
}

.search {
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;
  padding: 0 24rpx;
  height: 72rpx;
  background: $color-surface;
  border-radius: 36rpx;
  box-shadow: $card-shadow;

  &__icon {
    font-size: 28rpx;
    color: $text-muted;
    margin-right: 14rpx;
  }

  &__input {
    flex: 1;
    height: 72rpx;
    font-size: 26rpx;
    color: $text-body;
  }

  &__placeholder {
    color: $text-weak;
  }

  &__clear {
    padding: 8rpx 4rpx 8rpx 16rpx;
    font-size: 32rpx;
    color: $text-weak;
  }
}

.tabs {
  display: flex;
  gap: 16rpx;
  margin-bottom: 24rpx;

  &__item {
    display: flex;
    align-items: center;
    gap: 8rpx;
    height: 64rpx;
    padding: 0 28rpx;
    background: $color-surface;
    border-radius: 32rpx;
    font-size: 26rpx;
    font-weight: 500;
    color: $text-secondary;
    box-shadow: $card-shadow;

    &--active {
      background: $theme-gradient;
      color: #ffffff;
      font-weight: 600;
    }
  }

  &__count {
    font-size: 22rpx;
    opacity: 0.8;
  }
}

.board {
  display: flex;
  gap: 20rpx;

  &__col {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 20rpx;
    min-width: 0;
  }
}

.card {
  position: relative;
  background: $color-surface;
  border-radius: 20rpx;
  padding: 24rpx;
  box-shadow: $card-shadow;
  overflow: hidden;

  // 顶部彩条：文本用主题色，项目用点缀色
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 6rpx;
    background: $theme-color;
  }

  &--project::before {
    background: $accent-orange;
  }

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12rpx;
    margin-bottom: 12rpx;
  }

  &__date {
    font-size: 20rpx;
    color: $text-weak;
    flex-shrink: 0;
  }

  &__title {
    flex: 1;
    min-width: 0;
    font-size: 28rpx;
    font-weight: 600;
    color: $text-title;
    line-height: 1.4;
    word-break: break-all;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__content {
    font-size: 24rpx;
    color: $text-body;
    line-height: 1.65;
    white-space: pre-line;
    word-break: break-all;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 6;
    overflow: hidden;

    &--empty {
      margin-top: 6rpx;
      color: $text-weak;
    }
  }
}

.add-card {
  min-height: 180rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  border: 2rpx dashed $theme-line;
  border-radius: 20rpx;
  background: rgba(var(--theme-color-rgb), 0.03);

  &:active {
    opacity: 0.7;
  }

  &__plus {
    font-size: 56rpx;
    font-weight: 300;
    line-height: 1;
    color: $theme-color;
  }

  &__text {
    font-size: 22rpx;
    color: $text-muted;
  }
}

.mini {
  margin-top: 12rpx;
  padding: 4rpx 16rpx;
  background: $color-surface-soft;
  border: 1rpx solid $color-border;
  border-radius: 14rpx;

  &__record {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8rpx 16rpx;
    padding: 12rpx 0;
    border-bottom: 1rpx dashed $color-border;

    &:last-of-type {
      border-bottom: none;
    }
  }

  &__value {
    max-width: 100%;
    font-size: 22rpx;
    line-height: 1.55;
    color: $text-title;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__more {
    margin-top: 2rpx;
    font-size: 20rpx;
    line-height: 1.4;
    color: $text-weak;
  }

  &__footer {
    padding: 10rpx 0 12rpx;
    border-top: 1rpx dashed $color-border;
    font-size: 20rpx;
    color: $text-weak;
  }
}

.empty-wrap {
  padding-top: 80rpx;
}

.fab {
  position: fixed;
  right: 40rpx;
  bottom: calc(60rpx + env(safe-area-inset-bottom));
  z-index: 10;
  width: 108rpx;
  height: 108rpx;
  line-height: 100rpx;
  text-align: center;
  border-radius: 50%;
  background: $theme-gradient;
  color: #ffffff;
  font-size: 64rpx;
  font-weight: 300;
  box-shadow: 0 12rpx 28rpx rgba(var(--theme-color-rgb), 0.35);
}
</style>
