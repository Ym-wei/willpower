<template>
  <view class="wrapper" :style="[themeVarsRef]">
    <common-nav-bar title="动作库" />

    <view class="toolbar">
      <view class="search">
        <text class="iconfont icon-sousuo search__icon" />
        <input
          v-model="keyword"
          class="search__input"
          placeholder="搜索动作名称"
          placeholder-class="search__ph"
          confirm-type="search"
        />
        <view v-if="keyword" class="search__clear" @click="keyword = ''">
          <text class="iconfont icon-guanbi" />
        </view>
      </view>
      <view class="toggle" @click="toggleSide">
        <text class="iconfont" :class="collapsed ? 'icon-Right' : 'icon-Left'" />
      </view>
      <view class="add" @click="openForm">
        <text class="iconfont icon-xinzeng" />
      </view>
      <view class="bind" @click="goBind">
        <text class="bind__text">配图</text>
      </view>
    </view>

    <view v-if="!hasAccess" class="notice">
      <text class="notice__text">未绑定 Gitee 仓库，动作图片无法加载</text>
      <text class="notice__btn" @click="goBackup">去绑定</text>
    </view>

    <view class="body">
      <scroll-view v-if="!collapsed" class="side" scroll-y :show-scrollbar="false">
        <view class="side__item" :class="{ 'side__item--on': part === 'all' }" @click="switchPart('all')">
          <text class="side__text">全部</text>
        </view>
        <template v-for="tab in parts" :key="tab.key">
          <view class="side__item" :class="{ 'side__item--on': part === tab.key }" @click="switchPart(tab.key)">
            <text class="side__text">{{ tab.label }}</text>
            <text v-if="tab.subs" class="side__caret" :class="{ 'side__caret--open': part === tab.key }">›</text>
          </view>
          <template v-if="tab.subs && part === tab.key">
            <view
              v-for="item in tab.subs"
              :key="item.key"
              class="side__sub"
              :class="{ 'side__sub--on': sub === item.key }"
              @click="switchSub(tab.key, item.key)"
            >
              {{ item.label }}
            </view>
          </template>
        </template>
      </scroll-view>

      <scroll-view class="main" scroll-y :show-scrollbar="false" :lower-threshold="80" @scrolltolower="loadMore">
        <template v-if="groups.length">
          <view v-for="group in groups" :key="group.key" class="group">
            <view class="group__head">
              <text class="group__title">{{ group.label }}</text>
              <text class="group__count">{{ group.items.length }}</text>
            </view>
            <view class="grid">
              <view
                v-for="item in group.items"
                :key="item.key"
                class="card"
                @click="goDetail(item)"
                @longpress="removeCustom(item)"
              >
                <view class="card__thumb">
                  <view v-if="item.isCustom" class="card__ghost">
                    <text>{{ item.name.slice(0, 1) }}</text>
                  </view>
                  <image v-else class="card__img" :src="srcOf(item.file)" mode="aspectFit" lazy-load />
                  <text v-if="countOf(item)" class="card__count">{{ countOf(item) }}次</text>
                </view>
                <view class="card__body">
                  <text class="card__name">{{ item.name }}</text>
                  <text class="card__equip">{{ item.isCustom ? '自定义' : item.equipment || '自重' }}</text>
                </view>
              </view>
            </view>
          </view>
        </template>
        <common-empty v-else title="没有匹配的动作" />

        <view v-if="visible.length" class="tip">
          {{ filtered.length > visible.length ? '上滑加载更多' : `共 ${filtered.length} 个动作` }}
        </view>
      </scroll-view>

      <scroll-view class="equip" scroll-y :show-scrollbar="false">
        <view
          v-for="item in equipTabs"
          :key="item.key"
          class="equip__item"
          :class="{ 'equip__item--on': equipFilter === item.key }"
          @click="switchEquip(item.key)"
        >
          <text class="equip__text">{{ item.label }}</text>
        </view>
      </scroll-view>
    </view>

    <view v-if="formVisible" class="mask" @click="closeForm">
      <view class="sheet" @click.stop>
        <view class="sheet__head">
          <text class="sheet__title">自定义动作</text>
          <text class="sheet__close iconfont icon-guanbi" @click="closeForm" />
        </view>
        <input v-model="form.name" class="sheet__input" placeholder="动作名称" placeholder-class="sheet__ph" />
        <picker :range="partLabels" :value="form.partIndex" @change="onPartChange">
          <view class="sheet__row">
            <text class="sheet__label">部位</text>
            <text class="sheet__value">{{ partLabels[form.partIndex] }}</text>
          </view>
        </picker>
        <picker v-if="subLabels.length > 1" :range="subLabels" :value="form.subIndex" @change="onSubChange">
          <view class="sheet__row">
            <text class="sheet__label">细分</text>
            <text class="sheet__value">{{ subLabels[form.subIndex] }}</text>
          </view>
        </picker>
        <picker :range="equipLabels" :value="form.equipIndex" @change="onEquipChange">
          <view class="sheet__row">
            <text class="sheet__label">器械</text>
            <text class="sheet__value">{{ equipLabels[form.equipIndex] }}</text>
          </view>
        </picker>
        <view class="sheet__btn" @click="saveCustom">保存</view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import {
  EXERCISE_EQUIPMENTS,
  EXERCISE_PARTS,
  EXERCISES,
  themeVarsRef,
  type ExerciseItem,
  type ExercisePart,
} from '@/shared'
import {
  addCustomExercise,
  deleteCustomExercise,
  getCustomExercises,
  getExercisePins,
  getExerciseRecords,
  type CustomExercise,
} from '@/shared/db'
import { assetSrc, hasAssetAccess, prefetchAssets, scanCachedAssets } from '@/shared/utils/xunjiAsset'

interface DisplayItem extends ExerciseItem {
  /** 唯一标识：内置动作用 file，自定义动作用 custom:<id> */
  key: string
  isCustom: boolean
  customId?: number
}

const PAGE_SIZE = 30
const COLLAPSE_KEY = 'wp_exercise_side_collapsed'

const parts: ExercisePart[] = EXERCISE_PARTS
const part = ref('all')
/** 二级分类，空串表示不细分 */
const sub = ref('')
/** 器械筛选：空串表示全部，pin 表示置顶 */
const equipFilter = ref('')
const keyword = ref('')
const limit = ref(PAGE_SIZE)
/** 缓存扫描完成后自增，触发图片地址重算 */
const cachedTick = ref(0)
/** 磁盘缓存是否已扫描过，未扫描前不预取，避免重复下载已有文件 */
const scanned = ref(false)
/** 侧栏收起状态，收起后卡片区恢复全宽 */
const collapsed = ref(!!uni.getStorageSync(COLLAPSE_KEY))
const hasAccess = ref(hasAssetAccess())

/** 动作标识 -> 训练次数 */
const recordCount = ref<Record<string, number>>({})
const pinned = ref<string[]>([])
const customs = ref<CustomExercise[]>([])

const equipTabs = computed(() => [
  { key: 'pin', label: '置顶' },
  ...EXERCISE_EQUIPMENTS.map((item) => ({ key: item.key, label: item.label })),
])

const pinnedSet = computed(() => new Set(pinned.value))

const allItems = computed<DisplayItem[]>(() => [
  ...customs.value.map((item) => ({
    file: `custom:${item.id}`,
    key: `custom:${item.id}`,
    name: item.name,
    part: item.part,
    equipment: '',
    equip: item.equip || 'bodyweight',
    sub: item.sub,
    isCustom: true,
    customId: item.id,
  })),
  ...EXERCISES.map((item) => ({ ...item, key: item.file, isCustom: false })),
])

const filtered = computed(() => {
  const kw = keyword.value.trim()
  return allItems.value.filter((item) => {
    if (part.value !== 'all' && item.part !== part.value) return false
    if (sub.value && item.sub !== sub.value) return false
    if (equipFilter.value === 'pin') {
      if (!pinnedSet.value.has(item.key)) return false
    } else if (equipFilter.value && (item.equip || 'bodyweight') !== equipFilter.value) {
      return false
    }
    if (kw && !item.name.includes(kw)) return false
    return true
  })
})

const visible = computed(() => filtered.value.slice(0, limit.value))

const groups = computed(() => {
  const order = EXERCISE_EQUIPMENTS.map((item) => item.key)
  const buckets = new Map<string, DisplayItem[]>()
  visible.value.forEach((item) => {
    const key = item.equip || 'bodyweight'
    const list = buckets.get(key) || []
    list.push(item)
    buckets.set(key, list)
  })
  return order
    .filter((key) => buckets.has(key))
    .map((key) => ({
      key,
      label: EXERCISE_EQUIPMENTS.find((item) => item.key === key)?.label || '其他',
      items: (buckets.get(key) || []).slice().sort((a, b) => a.name.localeCompare(b.name, 'zh')),
    }))
})

const srcOf = (file: string) => {
  // 读取 tick 让缓存状态变化后能重新计算
  void cachedTick.value
  return assetSrc(file)
}

/** 把当前可见的动图下载到手机磁盘，下次启动直接读本地文件 */
const prefetchVisible = async () => {
  if (!scanned.value) return
  const files = visible.value.filter((item) => !item.isCustom).map((item) => item.file)
  if (!files.length) return
  await prefetchAssets(files, 3)
  cachedTick.value++
}

const countOf = (item: DisplayItem) => recordCount.value[item.key] || 0

const switchPart = (key: string) => {
  part.value = key
  sub.value = ''
  limit.value = PAGE_SIZE
}

/** 点二级项：再点一次回到该部位全部 */
const switchSub = (key: string, value: string) => {
  part.value = key
  sub.value = sub.value === value ? '' : value
  limit.value = PAGE_SIZE
}

const switchEquip = (key: string) => {
  equipFilter.value = equipFilter.value === key ? '' : key
  limit.value = PAGE_SIZE
}

const toggleSide = () => {
  collapsed.value = !collapsed.value
  uni.setStorageSync(COLLAPSE_KEY, collapsed.value ? 1 : '')
}

const loadMore = () => {
  if (limit.value < filtered.value.length) limit.value += PAGE_SIZE
}

watch(keyword, () => {
  limit.value = PAGE_SIZE
})

// 筛选/翻页后继续把新出现的动图落盘
watch(visible, () => {
  void prefetchVisible()
})

/* ---------------- 自定义动作 ---------------- */
const formVisible = ref(false)
const form = ref({ name: '', partIndex: 0, subIndex: 0, equipIndex: 8 })

const partLabels = computed(() => EXERCISE_PARTS.map((item) => item.label))
const subLabels = computed(() => {
  const subs = EXERCISE_PARTS[form.value.partIndex]?.subs || []
  return ['不限', ...subs.map((item) => item.label)]
})
const equipLabels = computed(() => EXERCISE_EQUIPMENTS.map((item) => item.label))

const openForm = () => {
  const index = EXERCISE_PARTS.findIndex((item) => item.key === part.value)
  form.value = { name: '', partIndex: index < 0 ? 0 : index, subIndex: 0, equipIndex: 8 }
  formVisible.value = true
}

const closeForm = () => {
  formVisible.value = false
}

const onPartChange = (event: any) => {
  form.value.partIndex = Number(event.detail.value) || 0
  form.value.subIndex = 0
}

const onSubChange = (event: any) => {
  form.value.subIndex = Number(event.detail.value) || 0
}

const onEquipChange = (event: any) => {
  form.value.equipIndex = Number(event.detail.value) || 0
}

const saveCustom = async () => {
  const name = form.value.name.trim()
  if (!name) {
    uni.showToast({ title: '请填写动作名称', icon: 'none' })
    return
  }
  const target = EXERCISE_PARTS[form.value.partIndex]
  const subs = target.subs || []
  const subKey = form.value.subIndex > 0 ? subs[form.value.subIndex - 1]?.key || '' : ''
  await addCustomExercise({
    name,
    part: target.key,
    sub: subKey,
    equip: EXERCISE_EQUIPMENTS[form.value.equipIndex].key,
  })
  formVisible.value = false
  customs.value = await getCustomExercises()
  uni.showToast({ title: '已添加', icon: 'none' })
}

const removeCustom = (item: DisplayItem) => {
  if (!item.isCustom || !item.customId) return
  uni.showModal({
    title: '删除动作',
    content: `确定删除「${item.name}」？`,
    success: async (res) => {
      if (!res.confirm || !item.customId) return
      await deleteCustomExercise(item.customId)
      customs.value = await getCustomExercises()
    },
  })
}

onShow(async () => {
  hasAccess.value = hasAssetAccess()
  const [records, pins, customList] = await Promise.all([getExerciseRecords(), getExercisePins(), getCustomExercises()])
  const counter: Record<string, number> = {}
  records.forEach((record) => {
    counter[record.file] = (counter[record.file] || 0) + 1
  })
  recordCount.value = counter
  pinned.value = pins
  customs.value = customList
  await scanCachedAssets()
  scanned.value = true
  cachedTick.value++
  void prefetchVisible()
})

const goDetail = (item: DisplayItem) => {
  uni.navigateTo({ url: `/pages/exercise/detail/index?file=${encodeURIComponent(item.file)}` })
}

const goBackup = () => {
  uni.navigateTo({ url: '/pages/backup/index' })
}

const goBind = () => {
  uni.navigateTo({ url: '/pages/exercise/bind/index' })
}
</script>

<style lang="scss" scoped>
.wrapper {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: $color-bg;
  box-sizing: border-box;
}

.toolbar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx 12rpx;
}

.search {
  flex: 1;
  display: flex;
  align-items: center;
  height: 76rpx;
  padding: 0 24rpx;
  border-radius: 999rpx;
  background: $color-surface;
  border: 1rpx solid $color-border;
  min-width: 0;

  &__icon {
    margin-right: 12rpx;
    font-size: 30rpx;
    color: $text-muted;
  }

  &__input {
    flex: 1;
    height: 100%;
    font-size: 26rpx;
    color: $text-title;
  }

  &__ph {
    color: $text-weak;
  }

  &__clear {
    width: 40rpx;
    height: 40rpx;
    line-height: 40rpx;
    text-align: center;
    border-radius: 50%;
    background: $color-border;

    .iconfont {
      font-size: 22rpx;
      color: $text-muted;
    }
  }
}

.toggle,
.add {
  flex-shrink: 0;
  width: 68rpx;
  height: 68rpx;
  margin-left: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: $color-surface;
  border: 1rpx solid $color-border;

  .iconfont {
    font-size: 28rpx;
    color: $text-secondary;
  }
}

.add {
  background: $theme-color;
  border-color: $theme-color;

  .iconfont {
    color: #ffffff;
  }
}

.bind {
  flex-shrink: 0;
  height: 68rpx;
  padding: 0 22rpx;
  margin-left: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  background: $color-surface;
  border: 1rpx solid $color-border;

  &__text {
    font-size: 24rpx;
    color: $text-secondary;
  }
}

.notice {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 4rpx 24rpx 12rpx;
  padding: 18rpx 24rpx;
  border-radius: $smallRadius;
  background: rgba(255, 159, 67, 0.12);
  border: 1rpx solid rgba(255, 159, 67, 0.3);

  &__text {
    flex: 1;
    font-size: 24rpx;
    color: $text-secondary;
  }

  &__btn {
    flex-shrink: 0;
    margin-left: 16rpx;
    padding: 8rpx 20rpx;
    border-radius: 999rpx;
    background: $color-accent;
    font-size: 22rpx;
    color: #ffffff;
  }
}

.body {
  flex: 1;
  min-height: 0;
  display: flex;
}

.side {
  width: 156rpx;
  height: 100%;
  flex-shrink: 0;
  background: $color-surface-soft;
  border-right: 1rpx solid $color-border;

  &__item {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 92rpx;
    padding: 0 8rpx;

    &--on {
      background: $color-bg;
    }

    &--on::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 6rpx;
      height: 40rpx;
      border-radius: 0 6rpx 6rpx 0;
      background: $theme-color;
    }
  }

  &__text {
    font-size: 24rpx;
    color: $text-secondary;
    text-align: center;
    line-height: 1.2;
  }

  &__item--on &__text {
    font-weight: 600;
    color: $theme-color;
  }

  &__caret {
    position: absolute;
    right: 8rpx;
    top: 50%;
    margin-top: -18rpx;
    font-size: 24rpx;
    line-height: 36rpx;
    color: $text-weak;
    transition: transform 0.2s;

    &--open {
      transform: rotate(90deg);
      color: $theme-color;
    }
  }

  &__sub {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 72rpx;
    padding-left: 12rpx;
    font-size: 22rpx;
    color: $text-muted;
    background: $color-surface-soft;

    &--on {
      background: $color-bg;
      font-weight: 600;
      color: $theme-color;
    }
  }
}

.main {
  flex: 1;
  height: 100%;
  min-width: 0;
}

.group {
  &__head {
    display: flex;
    align-items: center;
    padding: 18rpx 20rpx 10rpx;
  }

  &__title {
    font-size: 24rpx;
    font-weight: 600;
    color: $text-secondary;
  }

  &__count {
    margin-left: 10rpx;
    font-size: 20rpx;
    color: $text-weak;
  }
}

.grid {
  display: flex;
  flex-wrap: wrap;
  padding: 0 20rpx;
}

.card {
  width: calc(50% - 8rpx);
  margin-bottom: 16rpx;
  border-radius: $smallRadius;
  background: $color-surface;
  box-shadow: 0 8rpx 24rpx rgba(var(--color-primary-rgb, 47, 142, 242), 0.08);
  overflow: hidden;

  &:nth-child(odd) {
    margin-right: 16rpx;
  }

  &:active {
    opacity: 0.9;
  }

  &__thumb {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 186rpx;
    background: #ffffff;
  }

  &__img {
    width: 164rpx;
    height: 164rpx;
  }

  &__ghost {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 130rpx;
    height: 130rpx;
    border-radius: 20rpx;
    background: $theme-soft;
    border: 2rpx dashed $theme-line;
    font-size: 52rpx;
    color: $theme-color;
  }

  &__count {
    position: absolute;
    top: 10rpx;
    right: 12rpx;
    padding: 2rpx 12rpx;
    border-radius: 999rpx;
    background: rgba(0, 0, 0, 0.06);
    font-size: 20rpx;
    color: $text-muted;
  }

  &__body {
    padding: 12rpx 16rpx 16rpx;
  }

  &__name {
    display: block;
    font-size: 25rpx;
    font-weight: 500;
    line-height: 1.35;
    color: $text-title;
  }

  &__equip {
    display: block;
    margin-top: 6rpx;
    font-size: 21rpx;
    color: $text-muted;
  }
}

.equip {
  width: 96rpx;
  height: 100%;
  flex-shrink: 0;
  background: $color-surface-soft;
  border-left: 1rpx solid $color-border;

  &__item {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 84rpx;
    padding: 0 6rpx;
  }

  &__text {
    font-size: 22rpx;
    color: $text-muted;
    text-align: center;
    line-height: 1.2;
  }

  &__item--on {
    background: $theme-soft;

    .equip__text {
      font-weight: 600;
      color: $theme-color;
    }
  }
}

.tip {
  padding: 20rpx 0 40rpx;
  text-align: center;
  font-size: 22rpx;
  color: $text-weak;
}

.mask {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  display: flex;
  align-items: flex-end;
  background: rgba(0, 0, 0, 0.45);
}

.sheet {
  width: 100%;
  padding: 28rpx 32rpx 48rpx;
  border-radius: $smallRadius $smallRadius 0 0;
  background: $color-surface;
  box-sizing: border-box;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12rpx;
  }

  &__title {
    font-size: 30rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__close {
    font-size: 30rpx;
    color: $text-muted;
  }

  &__input {
    height: 84rpx;
    margin-top: 16rpx;
    padding: 0 20rpx;
    border-radius: $smallRadius;
    background: $color-surface-soft;
    font-size: 27rpx;
    color: $text-title;
  }

  &__ph {
    color: $text-weak;
  }

  &__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 88rpx;
    border-bottom: 1rpx solid $color-border;
  }

  &__label {
    font-size: 26rpx;
    color: $text-secondary;
  }

  &__value {
    font-size: 26rpx;
    color: $text-title;
  }

  &__btn {
    height: 88rpx;
    margin-top: 36rpx;
    line-height: 88rpx;
    text-align: center;
    border-radius: 999rpx;
    background: $theme-color;
    font-size: 28rpx;
    color: #ffffff;
  }
}
</style>
