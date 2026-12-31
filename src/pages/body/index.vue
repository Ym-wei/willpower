<template>
  <view class="body-page" :style="[themeVarsRef]">
    <common-nav-bar title="身体数据">
      <template #right>
        <view class="unit-switch">
          <view
            class="unit-switch__item"
            :class="{ 'unit-switch__item--on': weightUnit === 'kg' }"
            @click="setWeightUnit('kg')"
          >
            <text>公斤</text>
          </view>
          <view
            class="unit-switch__item"
            :class="{ 'unit-switch__item--on': weightUnit === 'jin' }"
            @click="setWeightUnit('jin')"
          >
            <text>斤</text>
          </view>
        </view>
      </template>
    </common-nav-bar>

    <template v-if="profiles.length">
      <!-- 角色切换（顶部 tab） -->
      <view class="role-bar">
      <scroll-view class="role-bar__scroll" scroll-x :show-scrollbar="false" :scroll-into-view="roleIntoView">
        <view class="role-bar__list">
          <view
            v-for="item in profiles"
            :id="'role-' + item.id"
            :key="item.id"
            class="role-tab"
            :class="{ 'role-tab--on': item.id === activeId }"
            @click="switchProfile(item.id)"
          >
            <text class="role-tab__name">{{ item.name }}</text>
            <view class="role-tab__indicator" />
          </view>
        </view>
      </scroll-view>
      <view class="role-bar__manage" @click="openRoleManager">
        <text class="role-bar__manage-plus">+</text>
      </view>
    </view>

    <view class="body">
      <!-- 左侧指标栏 -->
      <scroll-view class="rail" scroll-y :show-scrollbar="false">
        <view
          v-for="item in BODY_METRICS"
          :key="item.key"
          class="rail__item"
          :class="{ 'rail__item--on': item.key === metricKey }"
          @click="selectMetric(item.key)"
        >
          <image
            class="rail__icon"
            :src="metricIcon(item.key, item.key === metricKey)"
            mode="aspectFit"
          />
          <text class="rail__label">{{ item.label }}</text>
        </view>
        <view class="rail__tail" />
      </scroll-view>

      <!-- 右侧图表区 -->
      <scroll-view class="main" scroll-y :show-scrollbar="false">
        <!-- 标题 + 数字开关 + 记录入口 -->
        <view class="head">
          <text class="head__title">{{ metricTitle }}</text>
          <view class="head__actions">
            <view class="num-toggle" :class="{ 'num-toggle--on': showNumbers }" @click="toggleNumbers">
              <text class="num-toggle__text">数字</text>
              <view class="num-toggle__dot">
                <text v-if="showNumbers" class="num-toggle__tick">✓</text>
              </view>
            </view>
            <view class="head__add" @click="openEditor">
              <text class="head__add-plus">+</text>
            </view>
          </view>
        </view>

        <!-- 图表 -->
        <view class="chart-area">
          <view v-if="!points.length" class="chart-empty">
            <text class="chart-empty__title">暂无{{ metric.label }}记录</text>
            <text class="chart-empty__hint">点右上角 + 添加一条身体数据</text>
          </view>
          <view
            v-else
            class="chart-box"
            @touchstart="onChartTouch"
            @touchmove.stop.prevent="onChartTouch"
            @click="onChartTap"
          >
            <view class="chart-svg" v-html="chartSvg" />
          </view>
        </view>

        <!-- BMI 颜色区间与当前分级 -->
        <view v-if="metricKey === 'bmi'" class="bmi-panel">
          <view class="bmi-panel__head">
            <view class="bmi-panel__title-wrap">
              <text class="bmi-panel__title">BMI 区间</text>
              <text v-if="bmiPanel.standardName" class="bmi-panel__standard">{{ bmiPanel.standardName }}</text>
            </view>
            <view
              v-if="bmiPanel.category"
              class="bmi-panel__badge"
              :style="{ color: bmiPanel.category.color, backgroundColor: bmiPanel.category.bg }"
            >
              <text>{{ bmiPanel.category.label }}</text>
            </view>
          </view>
          <view v-if="bmiPanel.zones.length" class="bmi-panel__zones">
            <view
              v-for="zone in bmiPanel.zones"
              :key="zone.key"
              class="bmi-zone"
              :class="{ 'bmi-zone--on': bmiPanel.category?.key === zone.key }"
              :style="{
                borderColor: bmiPanel.category?.key === zone.key ? zone.color : 'transparent',
                backgroundColor: zone.bg,
              }"
            >
              <view class="bmi-zone__dot" :style="{ backgroundColor: zone.color }" />
              <text class="bmi-zone__label">{{ zone.label }}</text>
              <text class="bmi-zone__range">{{ zone.range }}</text>
            </view>
          </view>
          <text v-if="bmiPanel.note" class="bmi-panel__note">{{ bmiPanel.note }}</text>
        </view>

        <!-- 汇总 -->
        <view class="summary">
          <view class="summary__col">
            <text class="summary__label">最新{{ metric.label }}</text>
            <view class="summary__value-row">
              <text
                class="summary__value summary__value--accent"
                :class="{ 'summary__value--compact': latestText.length >= 5 }"
                :style="latestValueStyle"
              >{{ latestText }}</text>
              <text class="summary__unit">{{ displayUnit }}</text>
            </view>
            <text class="summary__sub">{{ latestPoint ? latestPoint.dateLabel : '-' }}</text>
          </view>
          <view class="summary__divider" />
          <view class="summary__col">
            <text class="summary__label">较前次</text>
            <view class="summary__value-row">
              <text class="summary__value">{{ diffText }}</text>
            </view>
            <text class="summary__sub">{{ prevPoint ? prevPoint.dateLabel : '-' }}</text>
          </view>
          <view class="summary__divider" />
          <view class="summary__col">
            <text class="summary__label">平均{{ metric.label }}</text>
            <view class="summary__value-row">
              <text class="summary__value" :class="{ 'summary__value--compact': avgText.length >= 5 }">{{ avgText }}</text>
              <text class="summary__unit">{{ displayUnit }}</text>
            </view>
            <text class="summary__sub">全部记录</text>
          </view>
        </view>

        <view class="main__tail" />
      </scroll-view>
    </view>
    </template>

    <!-- 还没有角色：引导先新增 -->
    <view v-else class="no-role">
      <view class="no-role__art">
        <text class="no-role__art-plus">+</text>
      </view>
      <text class="no-role__title">还没有角色</text>
      <text class="no-role__desc">先新增一位家人，如「爸爸」「妈妈」「女儿」，再开始记录身体数据</text>
      <view class="no-role__btn" @click="openRoleManager">
        <text class="no-role__btn-text">新增角色</text>
      </view>
    </view>

    <!-- 新增 / 编辑一条身体数据 -->
    <common-popup
      ref="editorRef"
      :title="editorTitle"
      height="80vh"
      :show-bottom="true"
      btn-name="保存"
      @submit="saveEditor"
      @close="onEditorClose"
    >
      <view class="edit">
        <view class="edit__date" @click="openEditorDate">
          <view class="edit__date-left">
            <text class="iconfont icon-riqi edit__date-icon" />
            <text class="edit__date-label">日期</text>
          </view>
          <view class="edit__date-value">
            <text class="edit__date-text">{{ draftDate }}</text>
            <text class="iconfont icon-xiala edit__date-arrow" />
          </view>
        </view>

        <view v-for="group in BODY_METRIC_GROUPS" :key="group.key" class="edit__group">
          <view class="edit__group-head">
            <text class="edit__group-title">{{ group.title }}</text>
            <text class="edit__group-hint">{{ group.hint }}</text>
          </view>
          <view class="edit__grid">
            <view v-for="item in group.metrics" :key="item.key" class="edit-item">
              <text class="edit-item__label">{{ item.label }}</text>
              <view v-if="item.key === 'bmi'" class="edit-item__box">
                <text class="edit-item__calc" :class="{ 'edit-item__calc--empty': draftBmi === null }">
                  {{ draftBmi === null ? '自动计算' : draftBmi }}
                </text>
                <text class="edit-item__unit">{{ item.unit }}</text>
              </view>
              <view v-else class="edit-item__box">
                <input
                  v-model="draft[item.key]"
                  class="edit-item__input"
                  type="digit"
                  placeholder="未填写"
                  placeholder-class="edit-item__ph"
                />
                <text class="edit-item__unit">{{ unitForMetric(item) }}</text>
              </view>
            </view>
          </view>
        </view>

        <view v-if="editingExisting" class="edit__del" @click="deleteEditing">
          <text>删除 {{ draftDate }} 的记录</text>
        </view>
      </view>
    </common-popup>

    <!-- 角色管理 -->
    <common-popup
      ref="roleRef"
      title="角色管理"
      height="78vh"
      :show-bottom="true"
      btn-name="完成"
      @submit="closeRoleManager"
      @close="onRolePopupClose"
    >
      <view class="roles">
        <view class="roles__add">
          <input
            v-model="newRoleName"
            class="roles__input"
            maxlength="8"
            placeholder="新增角色名称，如 儿子、爷爷"
            placeholder-class="roles__ph"
          />
          <view class="roles__add-btn" @click="handleAddRole">
            <text>添加</text>
          </view>
        </view>

        <!-- 新增角色的基础信息 -->
        <view class="roles__base">
          <view class="roles__base-row">
            <text class="roles__base-label">性别</text>
            <view class="gender-tabs">
              <view
                class="gender-tabs__item"
                :class="{ 'gender-tabs__item--on': newRoleGender === 'male' }"
                @click="toggleNewGender('male')"
              >
                <text>男</text>
              </view>
              <view
                class="gender-tabs__item"
                :class="{ 'gender-tabs__item--on': newRoleGender === 'female' }"
                @click="toggleNewGender('female')"
              >
                <text>女</text>
              </view>
            </view>
          </view>
          <view class="roles__base-row roles__base-row--date" @click="openBirthPicker('new')">
            <text class="roles__base-label">出生日期</text>
            <view class="roles__date-value">
              <text class="roles__date-text" :class="{ 'roles__date-text--ph': !newRoleBirthDate }">
                {{ newRoleBirthDate || '请选择' }}
              </text>
              <text
                v-if="newRoleBirthDate"
                class="roles__date-clear"
                @click.stop="newRoleBirthDate = ''"
              >×</text>
              <text class="iconfont icon-xiala roles__date-arrow" />
            </view>
          </view>
        </view>

        <view class="roles__quick">
          <view
            v-for="name in QUICK_ROLES"
            :key="name"
            class="quick-chip"
            :class="{ 'quick-chip--dis': hasRole(name) }"
            @click="quickAddRole(name)"
          >
            <text class="quick-chip__text">{{ name }}</text>
          </view>
        </view>
        <view class="roles__hint">
          <text>点选常用角色快速添加，添加后可点「编辑」补充基础信息；切换顶部标签即可查看各自的图表</text>
        </view>

        <view
          v-for="item in profiles"
          :key="item.id"
          class="role-row"
          :class="{ 'role-row--editing': editingRoleId === item.id }"
        >
          <template v-if="editingRoleId === item.id">
            <view class="role-edit">
              <text class="role-edit__title">编辑角色</text>
              <view class="role-edit__field">
                <text class="role-edit__label">名称</text>
                <input v-model="editingRoleName" class="role-edit__input" maxlength="8" />
              </view>
              <view class="role-edit__field">
                <text class="role-edit__label">性别</text>
                <view class="gender-tabs">
                  <view
                    class="gender-tabs__item"
                    :class="{ 'gender-tabs__item--on': editingRoleGender === 'male' }"
                    @click="toggleEditingGender('male')"
                  >
                    <text>男</text>
                  </view>
                  <view
                    class="gender-tabs__item"
                    :class="{ 'gender-tabs__item--on': editingRoleGender === 'female' }"
                    @click="toggleEditingGender('female')"
                  >
                    <text>女</text>
                  </view>
                </view>
              </view>
              <view class="role-edit__field" @click="openBirthPicker('edit')">
                <text class="role-edit__label">出生日期</text>
                <view class="roles__date-value">
                  <text class="roles__date-text" :class="{ 'roles__date-text--ph': !editingRoleBirthDate }">
                    {{ editingRoleBirthDate || '请选择' }}
                  </text>
                  <text
                    v-if="editingRoleBirthDate"
                    class="roles__date-clear"
                    @click.stop="editingRoleBirthDate = ''"
                  >×</text>
                  <text class="iconfont icon-xiala roles__date-arrow" />
                </view>
              </view>
              <view class="role-edit__actions">
                <view class="role-row__btn" @click="cancelEditRole">
                  <text>取消</text>
                </view>
                <view class="role-row__btn role-row__btn--primary" @click="saveRoleEdit">
                  <text>保存</text>
                </view>
              </view>
            </view>
          </template>
          <template v-else>
            <view class="role-row__info">
              <view class="role-row__line">
                <text class="role-row__name" :class="{ 'role-row__name--on': item.id === activeId }">{{ item.name }}</text>
                <text class="role-row__count">{{ item.records.length ? `${item.records.length} 条记录` : '暂无记录' }}</text>
              </view>
              <text class="role-row__meta">{{ roleMetaText(item) }}</text>
            </view>
            <view class="role-row__btn" @click="startEditRole(item)">
              <text>编辑</text>
            </view>
            <view class="role-row__btn role-row__btn--danger" @click="handleDeleteRole(item)">
              <text>删除</text>
            </view>
          </template>
        </view>
      </view>
    </common-popup>

    <!-- 记录日期选择（放到页面根节点，避免被弹层内的 transform 裁切） -->
    <common-date-picker ref="editorDatePickerRef" v-model="draftDate" :show-field="false" :max-date="today" />
    <!-- 角色出生日期选择 -->
    <common-date-picker
      ref="birthDatePickerRef"
      v-model="birthDateModel"
      :show-field="false"
      :show-quick="false"
      min-date="1900-01-01"
      :max-date="today"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, reactive, ref, watch } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getThemeConfig, themeVarsRef } from '@/shared'
import { getToday, parseDate } from '@/shared/utils/calendar'
import {
  BODY_METRICS,
  BODY_METRIC_GROUPS,
  addBodyProfile,
  calcAgeFromBirthDate,
  deleteBodyProfile,
  deleteBodyRecord,
  getBodyProfilesState,
  getBodyRecord,
  getBodyWeightUnit,
  saveBodyRecord,
  setActiveBodyProfile,
  setBodyWeightUnit,
  updateBodyProfileInfo,
  type BodyGender,
  type BodyMetricDef,
  type BodyMetricKey,
  type BodyProfile,
  type BodyRecord,
} from '@/shared/utils/bodyData'
import { getBmiStandard, type BmiZone } from '@/shared/utils/bmi'
import iconWeight from '@/assets/body-icons/weight.png'
import iconWeightOn from '@/assets/body-icons/weight-on.png'
import iconBmi from '@/assets/body-icons/bmi.png'
import iconBmiOn from '@/assets/body-icons/bmi-on.png'
import iconHeight from '@/assets/body-icons/height.png'
import iconHeightOn from '@/assets/body-icons/height-on.png'
import iconNeck from '@/assets/body-icons/neck.png'
import iconNeckOn from '@/assets/body-icons/neck-on.png'
import iconArm from '@/assets/body-icons/arm.png'
import iconArmOn from '@/assets/body-icons/arm-on.png'
import iconHip from '@/assets/body-icons/hip.png'
import iconHipOn from '@/assets/body-icons/hip-on.png'
import iconCalf from '@/assets/body-icons/calf.png'
import iconCalfOn from '@/assets/body-icons/calf-on.png'
import iconShoulder from '@/assets/body-icons/shoulder.png'
import iconShoulderOn from '@/assets/body-icons/shoulder-on.png'
import iconChest from '@/assets/body-icons/chest.png'
import iconChestOn from '@/assets/body-icons/chest-on.png'
import iconWaist from '@/assets/body-icons/waist.png'
import iconWaistOn from '@/assets/body-icons/waist-on.png'
import iconThigh from '@/assets/body-icons/thigh.png'
import iconThighOn from '@/assets/body-icons/thigh-on.png'
import iconForearm from '@/assets/body-icons/forearm.png'
import iconForearmOn from '@/assets/body-icons/forearm-on.png'

/** 左侧指标图标：体重/围度线稿 + 同风格补充的身高、BMI */
const BODY_METRIC_ICONS: Record<BodyMetricKey, { base: string; on: string }> = {
  weight: { base: iconWeight, on: iconWeightOn },
  bmi: { base: iconBmi, on: iconBmiOn },
  height: { base: iconHeight, on: iconHeightOn },
  neck: { base: iconNeck, on: iconNeckOn },
  arm: { base: iconArm, on: iconArmOn },
  hip: { base: iconHip, on: iconHipOn },
  calf: { base: iconCalf, on: iconCalfOn },
  shoulder: { base: iconShoulder, on: iconShoulderOn },
  chest: { base: iconChest, on: iconChestOn },
  waist: { base: iconWaist, on: iconWaistOn },
  thigh: { base: iconThigh, on: iconThighOn },
  forearm: { base: iconForearm, on: iconForearmOn },
}

const metricIcon = (key: BodyMetricKey, on: boolean) => {
  const set = BODY_METRIC_ICONS[key]
  if (!set) return ''
  return on ? set.on : set.base
}

type WeightUnit = 'kg' | 'jin'

interface ChartPoint {
  key: string
  value: number
  /** X 轴短标签 */
  label: string
  /** 气泡里的完整日期 */
  callout: string
  /** 汇总区里的日期说明 */
  dateLabel: string
}

/* ============================================================
 * 状态
 * ============================================================ */
const today = getToday()
const records = ref<BodyRecord[]>([])
const profiles = ref<BodyProfile[]>([])
const activeId = ref('')
const roleIntoView = ref('')
const metricKey = ref<BodyMetricKey>('weight')
const weightUnit = ref<WeightUnit>(getBodyWeightUnit())
const showNumbers = ref(true)
const selIndex = ref(0)

const activeProfile = computed<BodyProfile | null>(() => profiles.value.find((item) => item.id === activeId.value) || profiles.value[0] || null)
const metric = computed<BodyMetricDef>(() => BODY_METRICS.find((item) => item.key === metricKey.value) || BODY_METRICS[0])
const isJin = computed(() => weightUnit.value === 'jin')
const bmiStandard = computed(() =>
  getBmiStandard(activeProfile.value?.gender, activeProfile.value?.birthDate),
)

const unitForMetric = (item: BodyMetricDef) => {
  if (item.key !== 'weight') return item.unit
  return isJin.value ? '斤' : 'kg'
}
const displayUnit = computed(() => unitForMetric(metric.value))
const metricTitle = computed(() => (displayUnit.value ? `${metric.value.label}(${displayUnit.value})` : metric.value.label))

/** 当前指标从 kg 换算到展示单位的倍数 */
const valueFactor = computed(() => (metricKey.value === 'weight' && isJin.value ? 2 : 1))
const factorForMetric = (item: BodyMetricDef) => (item.key === 'weight' && isJin.value ? 2 : 1)

/* ============================================================
 * 角色切换
 * ============================================================ */
/** 从本地重新读取角色与当前角色的记录 */
const reloadProfiles = () => {
  const state = getBodyProfilesState()
  profiles.value = state.profiles
  activeId.value = state.activeId
  records.value = activeProfile.value ? activeProfile.value.records : []
}

const switchProfile = (id: string) => {
  if (id === activeId.value) return
  setActiveBodyProfile(id)
  reloadProfiles()
}

const roleRef = ref<any>(null)
const rolePopupOpen = ref(false)
const newRoleName = ref('')
const newRoleGender = ref<BodyGender | ''>('')
const newRoleBirthDate = ref('')
const editingRoleId = ref('')
const editingRoleName = ref('')
const editingRoleGender = ref<BodyGender | ''>('')
const editingRoleBirthDate = ref('')

const birthDatePickerRef = ref<any>(null)
const birthPickerTarget = ref<'new' | 'edit'>('new')
const birthDateModel = computed({
  get: () => (birthPickerTarget.value === 'edit' ? editingRoleBirthDate.value : newRoleBirthDate.value),
  set: (value: string) => {
    if (birthPickerTarget.value === 'edit') editingRoleBirthDate.value = value
    else newRoleBirthDate.value = value
  },
})

const openBirthPicker = (target: 'new' | 'edit') => {
  birthPickerTarget.value = target
  const current = target === 'edit' ? editingRoleBirthDate.value : newRoleBirthDate.value
  const seedYear = new Date().getFullYear() - 30
  birthDatePickerRef.value?.open(current || `${seedYear}-01-01`)
}

const resetNewRoleForm = () => {
  newRoleName.value = ''
  newRoleGender.value = ''
  newRoleBirthDate.value = ''
}

const resetEditingRole = () => {
  editingRoleId.value = ''
  editingRoleName.value = ''
  editingRoleGender.value = ''
  editingRoleBirthDate.value = ''
}

const openRoleManager = () => {
  resetNewRoleForm()
  resetEditingRole()
  rolePopupOpen.value = true
  roleRef.value?.open()
}

const closeRoleManager = () => {
  resetEditingRole()
  roleRef.value?.close()
  rolePopupOpen.value = false
}

const onRolePopupClose = () => {
  resetEditingRole()
  rolePopupOpen.value = false
}

const focusRoleTab = (id: string) => {
  roleIntoView.value = ''
  nextTick(() => {
    roleIntoView.value = `role-${id}`
  })
}

const QUICK_ROLES = ['我', '爸爸', '妈妈', '女儿', '儿子', '爷爷', '奶奶', '外公', '外婆']
const hasRole = (name: string) => profiles.value.some((item) => item.name === name)

const toggleNewGender = (gender: BodyGender) => {
  newRoleGender.value = newRoleGender.value === gender ? '' : gender
}

const toggleEditingGender = (gender: BodyGender) => {
  editingRoleGender.value = editingRoleGender.value === gender ? '' : gender
}

const roleMetaText = (item: BodyProfile) => {
  const parts: string[] = []
  if (item.gender) parts.push(item.gender === 'male' ? '男' : '女')
  if (item.birthDate) {
    const age = calcAgeFromBirthDate(item.birthDate)
    const ageText = age === null ? '' : age === 0 ? '不满1岁' : `${age}岁`
    parts.push(ageText ? `${item.birthDate} · ${ageText}` : item.birthDate)
  }
  return parts.length ? parts.join(' · ') : '未填写基础信息'
}

const doAddRole = (
  rawName: string,
  extra?: { gender?: BodyGender | ''; birthDate?: string },
) => {
  const res = addBodyProfile(rawName, extra)
  if (!res.ok || !res.profile) {
    uni.showToast({ title: res.message || '添加失败', icon: 'none' })
    return
  }
  const created = res.profile
  newRoleName.value = ''
  if (extra) {
    newRoleGender.value = ''
    newRoleBirthDate.value = ''
  }
  editingRoleId.value = ''
  reloadProfiles()
  if (activeProfile.value && activeProfile.value.id === created.id) focusRoleTab(created.id)
  uni.showToast({ title: `已添加「${created.name}」`, icon: 'none' })
}

const handleAddRole = () => {
  doAddRole(newRoleName.value, {
    gender: newRoleGender.value,
    birthDate: newRoleBirthDate.value,
  })
}

const quickAddRole = (name: string) => {
  if (hasRole(name)) {
    uni.showToast({ title: `已有角色「${name}」`, icon: 'none' })
    return
  }
  doAddRole(name)
}

const startEditRole = (item: BodyProfile) => {
  editingRoleId.value = item.id
  editingRoleName.value = item.name
  editingRoleGender.value = item.gender || ''
  editingRoleBirthDate.value = item.birthDate || ''
}

const cancelEditRole = () => {
  resetEditingRole()
}

const saveRoleEdit = () => {
  const res = updateBodyProfileInfo(editingRoleId.value, editingRoleName.value, {
    gender: editingRoleGender.value,
    birthDate: editingRoleBirthDate.value,
  })
  if (!res.ok) {
    uni.showToast({ title: res.message || '修改失败', icon: 'none' })
    return
  }
  cancelEditRole()
  reloadProfiles()
  uni.showToast({ title: '已修改', icon: 'none' })
}

const handleDeleteRole = (item: BodyProfile) => {
  const count = item.records.length
  const tail = profiles.value.length <= 1 ? '删除后将回到「还没有角色」状态。' : ''
  uni.showModal({
    title: '删除角色',
    content: count
      ? `确定删除角色「${item.name}」吗？其下 ${count} 条身体数据也会一并删除。${tail}`
      : `确定删除角色「${item.name}」吗？${tail}`,
    success: (res) => {
      if (!res.confirm) return
      const del = deleteBodyProfile(item.id)
      if (!del.ok) {
        uni.showToast({ title: del.message || '删除失败', icon: 'none' })
        return
      }
      if (editingRoleId.value === item.id) cancelEditRole()
      reloadProfiles()
      if (activeProfile.value) focusRoleTab(activeProfile.value.id)
      uni.showToast({ title: '已删除', icon: 'none' })
    },
  })
}

const setWeightUnit = (unit: WeightUnit) => {
  if (weightUnit.value === unit) return
  weightUnit.value = unit
  setBodyWeightUnit(unit)
}

const selectMetric = (key: BodyMetricKey) => {
  if (metricKey.value === key) return
  metricKey.value = key
  selIndex.value = 0
}

const toggleNumbers = () => {
  showNumbers.value = !showNumbers.value
}

/* ============================================================
 * 数据点（按日期逐条，从早到晚）
 * ============================================================ */
const pad2 = (n: number) => (n < 10 ? `0${n}` : String(n))
const round2 = (v: number) => Math.round(v * 100) / 100

const fmtNum = (value: number) => {
  if (!Number.isFinite(value)) return '-'
  return String(Math.round(value * 100) / 100)
}
const fmtDiff = (value: number) => {
  const rounded = Math.round(value * 100) / 100
  if (rounded === 0) return '0'
  return `${rounded > 0 ? '+' : '-'}${Math.abs(rounded)}`
}

/* 身高记录（用于 BMI 推导与新增记录时的默认身高） */
const heightRecords = computed(() =>
  records.value
    .filter((item) => typeof item.values.height === 'number' && (item.values.height as number) > 0)
    .slice()
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
)

/** 取某天（含之前）最近一次记录的身高，找不到则退回最早一次身高 */
const heightAtDate = (date: string): number | null => {
  const list = heightRecords.value
  if (!list.length) return null
  let height: number | null = null
  for (const item of list) {
    if (item.date <= date) height = item.values.height as number
    else break
  }
  if (height === null) height = list[0].values.height as number
  return height
}

/** 某条记录在指定指标下的数值（BMI 由体重 + 身高推导，不落库） */
const valueOfMetric = (record: BodyRecord, key: BodyMetricKey): number | null => {
  if (key === 'bmi') {
    const weight = record.values.weight
    if (typeof weight !== 'number') return null
    const height = heightAtDate(record.date)
    if (!height) return null
    return Math.round((weight / Math.pow(height / 100, 2)) * 100) / 100
  }
  const value = record.values[key]
  return typeof value === 'number' ? value : null
}

const buildDayMeta = (date: string) => {
  const d = parseDate(date)
  const md = `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}`
  return { label: md, callout: `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`, dateLabel: md }
}

const points = computed<ChartPoint[]>(() => {
  const key = metricKey.value
  const factor = valueFactor.value
  return records.value
    .map((item) => ({ date: item.date, value: valueOfMetric(item, key) }))
    .filter((item): item is { date: string; value: number } => item.value !== null)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
    .map((item) => ({ key: item.date, value: round2(item.value * factor), ...buildDayMeta(item.date) }))
})

const latestPoint = computed<ChartPoint | null>(() => points.value[points.value.length - 1] || null)
const prevPoint = computed<ChartPoint | null>(() => (points.value.length > 1 ? points.value[points.value.length - 2] : null))

const latestText = computed(() => (latestPoint.value ? fmtNum(latestPoint.value.value) : '-'))
const diffText = computed(() => {
  const latest = latestPoint.value
  const prev = prevPoint.value
  if (!latest || !prev) return '-'
  return fmtDiff(latest.value - prev.value)
})
const avgText = computed(() => {
  const list = points.value
  if (!list.length) return '-'
  const sum = list.reduce((acc, item) => acc + item.value, 0)
  return fmtNum(sum / list.length)
})

const bmiPanel = computed<{
  standardName: string
  note: string
  zones: BmiZone[]
  category: BmiZone | null
}>(() => {
  const standard = bmiStandard.value
  if (!standard.applicable) {
    return { standardName: '', note: standard.note, zones: standard.zones, category: null }
  }
  const latest = metricKey.value === 'bmi' ? latestPoint.value : null
  const categoryKey = latest ? standard.categoryOf(latest.value) : null
  const category = categoryKey
    ? standard.zones.find((zone) => zone.key === categoryKey) || null
    : null
  return {
    standardName: standard.standardName,
    note: standard.note,
    zones: standard.zones,
    category,
  }
})

const latestValueStyle = computed(() => {
  if (metricKey.value === 'bmi' && bmiPanel.value.category) {
    return { color: bmiPanel.value.category.color }
  }
  return undefined
})

/* ============================================================
 * 图表 SVG（App 端模板内联 svg 不渲染，统一走 v-html）
 * ============================================================ */
const CHART_W = 300
const CHART_H = 322
const PLOT_L = 4
const PLOT_R = 244
const PLOT_T = 20
const PLOT_B = 264

const xPos = (index: number, count: number) => {
  if (count <= 1) return PLOT_L + (PLOT_R - PLOT_L) * 0.28
  const inner = PLOT_R - PLOT_L - 16
  return PLOT_L + 8 + (index / (count - 1)) * inner
}

const chartSvg = computed(() => {
  const list = points.value
  if (!list.length) return ''

  const accent = getThemeConfig().primary || '#2f8ef2'
  const n = list.length
  const values = list.map((item) => item.value)
  let lo = Math.min(...values)
  let hi = Math.max(...values)
  if (hi - lo < 1e-9) {
    const pad = Math.max(0.5, Math.round(Math.abs(hi) * 0.03))
    lo -= pad
    hi += pad
  } else {
    const pad = Math.max((hi - lo) * 0.18, 0.5)
    lo = Math.floor((lo - pad) * 10) / 10
    hi = Math.ceil((hi + pad) * 10) / 10
  }
  if (hi <= lo) hi = lo + 1

  const plotH = PLOT_B - PLOT_T
  const yAt = (v: number) => PLOT_T + ((hi - v) / (hi - lo)) * plotH
  const sel = Math.min(Math.max(selIndex.value, 0), n - 1)
  const coords = list.map((item, i) => ({ x: xPos(i, n), y: yAt(item.value) }))

  // 0. BMI 分级区间背景色
  let bmiBands = ''
  if (metricKey.value === 'bmi' && bmiStandard.value.applicable) {
    bmiStandard.value.zones.forEach((zone) => {
      const topValue = Math.min(hi, zone.max)
      const bottomValue = Math.max(lo, zone.min)
      if (bottomValue >= topValue) return
      const yTop = yAt(topValue)
      const yBottom = yAt(bottomValue)
      bmiBands += `<rect x="${PLOT_L}" y="${yTop.toFixed(1)}" width="${PLOT_R - PLOT_L}" height="${(yBottom - yTop).toFixed(1)}" fill="${zone.bg}" />`
    })
  }

  // 1. 网格线 + 右侧刻度
  let grid = ''
  for (let k = 0; k <= 4; k++) {
    const y = PLOT_T + (plotH * k) / 4
    const major = k % 2 === 0
    grid += `<line x1="${PLOT_L}" y1="${y.toFixed(1)}" x2="${PLOT_R}" y2="${y.toFixed(1)}" stroke="${major ? '#e6eaf0' : '#eef1f5'}" stroke-width="1"${major ? '' : ' stroke-dasharray="4 4"'} />`
    if (major && showNumbers.value) {
      const val = hi - ((hi - lo) * k) / 4
      grid += `<text x="297" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="12" fill="#a6acb6">${val.toFixed(2)}</text>`
    }
  }

  // 2. 折线 + 渐变面积
  let series = ''
  if (n > 1) {
    const pts = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ')
    const area =
      `M ${coords[0].x.toFixed(1)} ${PLOT_B} ` +
      coords.map((c) => `L ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ') +
      ` L ${coords[n - 1].x.toFixed(1)} ${PLOT_B} Z`
    series += `<path d="${area}" fill="url(#bodyAreaFill)" stroke="none" />`
    series += `<polyline points="${pts}" fill="none" stroke="${accent}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />`
  }

  // 3. 选中竖线
  const selCoord = coords[sel]
  const guide = `<line x1="${selCoord.x.toFixed(1)}" y1="${PLOT_T}" x2="${selCoord.x.toFixed(1)}" y2="${PLOT_B + 10}" stroke="#cfd4dc" stroke-width="1.4" />`

  // 4. 数据点
  let dots = ''
  coords.forEach((c, i) => {
    if (i === sel) return
    dots += `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3.2" fill="#ffffff" stroke="${accent}" stroke-width="2" />`
  })
  dots += `<circle cx="${selCoord.x.toFixed(1)}" cy="${selCoord.y.toFixed(1)}" r="4.8" fill="#ffffff" stroke="${accent}" stroke-width="2.4" />`

  // 5. 点上的数值（选中点在气泡里已展示数值，不再重复标）
  let valueLabels = ''
  if (showNumbers.value && n > 1 && n <= 12) {
    coords.forEach((c, i) => {
      if (i === sel) return
      valueLabels += `<text x="${c.x.toFixed(1)}" y="${(c.y - 10).toFixed(1)}" text-anchor="middle" font-size="10.5" fill="#9aa0aa">${fmtNum(list[i].value)}</text>`
    })
  }

  // 6. 气泡卡片
  const boxW = 106
  const boxH = 46
  const bx = Math.max(0, Math.min(CHART_W - boxW, selCoord.x - boxW / 2))
  let by = selCoord.y - boxH - 12
  if (by < 4) by = selCoord.y + 14
  if (by + boxH > PLOT_B) by = PLOT_B - boxH
  const callout =
    `<rect x="${bx.toFixed(1)}" y="${(by + 1.5).toFixed(1)}" width="${boxW}" height="${boxH}" rx="9" fill="#0f172a" fill-opacity="0.06" />` +
    `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${boxW}" height="${boxH}" rx="9" fill="#ffffff" stroke="#e2e6ec" stroke-width="1" />` +
    `<text x="${(bx + boxW / 2).toFixed(1)}" y="${(by + 22).toFixed(1)}" text-anchor="middle" font-size="19" font-weight="700" fill="#1f2329">${fmtNum(list[sel].value)}</text>` +
    `<text x="${(bx + boxW / 2).toFixed(1)}" y="${(by + 38).toFixed(1)}" text-anchor="middle" font-size="10" fill="#6b7280">${list[sel].callout}</text>`

  // 7. X 轴日期
  let axisLabels = ''
  if (showNumbers.value) {
    const idxSet = new Set<number>()
    if (n <= 8) {
      for (let i = 0; i < n; i++) idxSet.add(i)
    } else {
      idxSet.add(0)
      idxSet.add(n - 1)
    }
    idxSet.add(sel)
    Array.from(idxSet)
      .sort((a, b) => a - b)
      .forEach((i) => {
        const c = coords[i]
        if (i === sel) {
          const x = Math.max(22, Math.min(CHART_W - 22, c.x))
          axisLabels += `<text x="${x.toFixed(1)}" y="${PLOT_B + 32}" text-anchor="middle" font-size="14" font-weight="600" fill="#1f2329">${list[i].label}</text>`
        } else {
          const anchor = i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'
          const x = i === 0 ? Math.max(PLOT_L, c.x - 10) : i === n - 1 ? Math.min(CHART_W - 2, c.x + 10) : c.x
          axisLabels += `<text x="${x.toFixed(1)}" y="${PLOT_B + 28}" text-anchor="${anchor}" font-size="10.5" fill="#9aa0aa">${list[i].label}</text>`
        }
      })
  }

  const defs =
    `<defs><linearGradient id="bodyAreaFill" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${accent}" stop-opacity="0.16" />` +
    `<stop offset="1" stop-color="${accent}" stop-opacity="0" />` +
    `</linearGradient></defs>`

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CHART_W} ${CHART_H}" preserveAspectRatio="xMidYMid meet" ` +
    `font-family="-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', Arial, sans-serif" ` +
    `style="display:block;width:100%;height:auto;">` +
    defs +
    bmiBands +
    grid +
    series +
    guide +
    dots +
    valueLabels +
    callout +
    axisLabels +
    `</svg>`
  )
})

/* ============================================================
 * 图表触摸选点
 * ============================================================ */
const instance = getCurrentInstance()
const chartRect = { left: 0, width: 0 }

const measureChart = () => {
  nextTick(() => {
    try {
      const query = uni.createSelectorQuery().in(instance?.proxy as any)
      query.select('.chart-box').boundingClientRect()
      query.exec((res: any[]) => {
        const rect = res && res[0]
        if (rect && rect.width) {
          chartRect.left = rect.left
          chartRect.width = rect.width
        }
      })
    } catch {
      // 测量失败时使用窗口宽度兜底
    }
  })
}

const getClientX = (e: any): number => {
  const t = e?.touches?.[0] || e?.changedTouches?.[0]
  if (t && typeof t.clientX === 'number') return t.clientX
  if (typeof e?.clientX === 'number') return e.clientX
  if (typeof e?.detail?.x === 'number') return e.detail.x
  return 0
}

const pickByClientX = (clientX: number) => {
  const list = points.value
  if (!list.length) return
  let left = chartRect.left
  let width = chartRect.width
  if (!width) {
    const winWidth = uni.getSystemInfoSync().windowWidth || 375
    left = winWidth * 0.27
    width = winWidth * 0.68
  }
  const ratio = Math.min(1, Math.max(0, (clientX - left) / width))
  const svgX = ratio * CHART_W
  let best = 0
  let bestDist = Infinity
  list.forEach((_, i) => {
    const dist = Math.abs(xPos(i, list.length) - svgX)
    if (dist < bestDist) {
      bestDist = dist
      best = i
    }
  })
  if (best !== selIndex.value) selIndex.value = best
}

const onChartTouch = (e: any) => {
  pickByClientX(getClientX(e))
}
const onChartTap = (e: any) => {
  pickByClientX(getClientX(e))
}

watch(
  points,
  (list) => {
    selIndex.value = list.length ? list.length - 1 : 0
    measureChart()
  },
  { immediate: true, flush: 'post' }
)

/* ============================================================
 * 新增 / 编辑身体数据
 * ============================================================ */
const editorRef = ref<any>(null)
const editorDatePickerRef = ref<any>(null)
const editorOpen = ref(false)
const draftDate = ref(today)
const editingExisting = ref(false)
const draft = reactive<Record<string, string>>({})

const editorTitle = computed(() => {
  const name = activeProfile.value?.name || ''
  if (!name || name === '我') return '记录我的身体数据'
  return `记录${name}的身体数据`
})

/** 记录弹层里的 BMI 实时预览：当前输入的体重 + 身高（未填身高时取该日最近一次身高记录） */
const draftBmi = computed<number | null>(() => {
  const weightRaw = String(draft.weight ?? '').trim()
  const weightNum = Number(weightRaw)
  if (!weightRaw || !Number.isFinite(weightNum) || weightNum <= 0) return null
  const weightKg = weightNum / (isJin.value ? 2 : 1)
  let height = Number(String(draft.height ?? '').trim())
  if (!Number.isFinite(height) || height <= 0) height = heightAtDate(draftDate.value) || 0
  if (height <= 0) return null
  return round2(weightKg / Math.pow(height / 100, 2))
})

const resetDraftFromDate = (date: string) => {
  const record = getBodyRecord(date)
  editingExisting.value = !!record
  for (const item of BODY_METRICS) {
    if (item.key === 'bmi') {
      draft[item.key] = ''
      continue
    }
    const value = record?.values[item.key]
    draft[item.key] = typeof value === 'number' ? String(round2(value * factorForMetric(item))) : ''
  }
}

const openEditor = () => {
  draftDate.value = today
  resetDraftFromDate(today)
  editorOpen.value = true
  editorRef.value?.open()
}

const openEditorDate = () => {
  editorDatePickerRef.value?.open()
}

watch(draftDate, (date) => {
  if (!editorOpen.value) return
  resetDraftFromDate(date)
})

const onEditorClose = () => {
  editorOpen.value = false
}

const saveEditor = () => {
  const values: Record<string, number> = {}
  for (const item of BODY_METRICS) {
    if (item.key === 'bmi') continue
    const raw = String(draft[item.key] ?? '').trim()
    if (!raw) continue
    const num = Number(raw)
    if (!Number.isFinite(num) || num <= 0) {
      uni.showToast({ title: `${item.label} 请输入大于 0 的数字`, icon: 'none' })
      return
    }
    values[item.key] = round2(num / factorForMetric(item))
  }
  if (!Object.keys(values).length) {
    uni.showToast({ title: '请至少填写一项', icon: 'none' })
    return
  }
  saveBodyRecord(draftDate.value, values)
  reloadProfiles()
  editorOpen.value = false
  editorRef.value?.close()
  uni.showToast({ title: '已保存', icon: 'none' })
}

const deleteEditing = () => {
  if (!editingExisting.value) return
  const date = draftDate.value
  uni.showModal({
    title: '删除记录',
    content: `确定删除 ${date} 的身体数据吗？`,
    success: (res) => {
      if (!res.confirm) return
      deleteBodyRecord(date)
      reloadProfiles()
      resetDraftFromDate(date)
      editorOpen.value = false
      editorRef.value?.close()
    },
  })
}

/* ============================================================
 * 生命周期
 * ============================================================ */
onShow(() => {
  reloadProfiles()
  measureChart()
})
</script>

<style lang="scss" scoped>
.body-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: $color-surface;
  box-sizing: border-box;
}

/* 导航栏右侧：公斤 / 斤 */
.unit-switch {
  display: flex;
  align-items: center;
  padding: 4rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.22);

  &__item {
    padding: 6rpx 20rpx;
    border-radius: 999rpx;
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.86);
    transition: all 0.18s ease;

    &--on {
      background: $color-surface;
      color: $theme-color;
      font-weight: 600;
      box-shadow: 0 2rpx 8rpx rgba(17, 24, 39, 0.1);
    }
  }
}

/* 顶部角色切换 tab */
.role-bar {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  height: 88rpx;
  padding-left: $commonPadding;
  padding-right: $smallPadding;
  box-sizing: border-box;
  background: $color-surface;
  border-bottom: 1rpx solid $color-border;

  &__scroll {
    flex: 1;
    min-width: 0;
    height: 100%;
    white-space: nowrap;
  }

  &__list {
    display: inline-flex;
    align-items: stretch;
    height: 100%;
  }

  &__manage {
    flex-shrink: 0;
    width: 56rpx;
    height: 56rpx;
    margin-left: 12rpx;
    border-radius: 50%;
    background: $color-bg;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__manage-plus {
    font-size: 36rpx;
    line-height: 1;
    color: $text-secondary;
    margin-top: -4rpx;
  }
}

.role-tab {
  position: relative;
  height: 100%;
  padding: 0 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.18s ease;

  &__name {
    font-size: 28rpx;
    color: $text-secondary;
    transition: color 0.18s ease;
  }

  &__indicator {
    position: absolute;
    left: 50%;
    bottom: 12rpx;
    width: 36rpx;
    height: 6rpx;
    margin-left: -18rpx;
    border-radius: 999rpx;
    background: $theme-gradient;
    transform: scaleX(0);
    opacity: 0;
    transition: all 0.18s ease;
  }

  &--on {
    .role-tab__name {
      color: $text-title;
      font-weight: 600;
    }

    .role-tab__indicator {
      transform: scaleX(1);
      opacity: 1;
    }
  }
}

.body {
  flex: 1;
  min-height: 0;
  display: flex;
}

/* 还没有角色 */
.no-role {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0 80rpx 80rpx;
  box-sizing: border-box;

  &__art {
    width: 140rpx;
    height: 140rpx;
    border-radius: 50%;
    background: rgba(var(--color-primary-rgb, 47, 142, 242), 0.1);
    border: 2rpx dashed rgba(var(--color-primary-rgb, 47, 142, 242), 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__art-plus {
    font-size: 64rpx;
    line-height: 1;
    color: $theme-color;
    margin-top: -6rpx;
  }

  &__title {
    margin-top: 32rpx;
    font-size: 32rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__desc {
    margin-top: 14rpx;
    font-size: 24rpx;
    line-height: 1.6;
    color: $text-weak;
    text-align: center;
  }

  &__btn {
    margin-top: 40rpx;
    height: 76rpx;
    padding: 0 64rpx;
    border-radius: 999rpx;
    background: $theme-gradient;
    box-shadow: 0 10rpx 20rpx rgba(var(--color-primary-rgb, 47, 142, 242), 0.26);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__btn-text {
    font-size: 28rpx;
    color: #ffffff;
    font-weight: 600;
  }
}

/* 左侧指标栏 */
.rail {
  width: 208rpx;
  height: 100%;
  flex-shrink: 0;
  box-sizing: border-box;
  padding: $smallPadding $smallPadding $smallPadding $commonPadding;

  &__item {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 92rpx;
    margin-bottom: 14rpx;
    padding: 0 8rpx;
    box-sizing: border-box;
    border-radius: 18rpx;
    border: 2rpx solid $color-border;
    background: $color-surface;
    transition: all 0.18s ease;

    &--on {
      background: $theme-gradient;
      border-color: transparent;
      box-shadow: 0 8rpx 18rpx rgba(var(--color-primary-rgb, 47, 142, 242), 0.26);

      .rail__label {
        color: #ffffff;
        font-weight: 600;
      }
    }
  }

  &__icon {
    width: 40rpx;
    height: 40rpx;
    flex-shrink: 0;
    display: block;
    opacity: 0.82;
  }

  &__item--on &__icon {
    opacity: 1;
  }

  &__label {
    margin-left: 10rpx;
    font-size: 28rpx;
    color: $text-title;
    line-height: 1;
    white-space: nowrap;
  }

  &__tail {
    height: $smallPadding;
  }
}

/* 右侧主内容 */
.main {
  flex: 1;
  min-width: 0;
  height: 100%;
  box-sizing: border-box;
  padding: $smallPadding $commonPadding 0 4rpx;

  &__tail {
    height: 88rpx;
  }
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 4rpx;
  padding: 4rpx 0;

  &__title {
    font-size: 34rpx;
    font-weight: 700;
    color: $text-title;
  }

  &__actions {
    display: flex;
    align-items: center;
  }

  &__add {
    width: 56rpx;
    height: 56rpx;
    margin-left: 12rpx;
    border-radius: 50%;
    background: $theme-gradient;
    box-shadow: 0 6rpx 14rpx rgba(var(--color-primary-rgb, 47, 142, 242), 0.25);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__add-plus {
    font-size: 40rpx;
    line-height: 1;
    color: #ffffff;
    margin-top: -4rpx;
  }
}

.num-toggle {
  display: flex;
  align-items: center;
  padding: 8rpx 12rpx 8rpx $smallPadding;
  border-radius: 999rpx;
  border: 2rpx solid $color-border;
  background: $color-surface;

  &__text {
    font-size: 24rpx;
    color: $text-secondary;
  }

  &__dot {
    width: 32rpx;
    height: 32rpx;
    margin-left: 10rpx;
    border-radius: 50%;
    border: 2rpx solid $color-border;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__tick {
    font-size: 20rpx;
    line-height: 1;
    color: #ffffff;
  }

  &--on .num-toggle__dot {
    background: $theme-color;
    border-color: $theme-color;
  }
}

.chart-area {
  margin-top: 12rpx;
}

.chart-box {
  position: relative;
  width: 100%;
  box-sizing: border-box;

  :deep(svg) {
    display: block;
    width: 100%;
    height: auto;
  }
}

.chart-empty {
  height: 500rpx;
  border-radius: 20rpx;
  background: $color-surface-soft;
  border: 1rpx dashed $color-border;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  &__title {
    font-size: 28rpx;
    color: $text-secondary;
  }

  &__hint {
    margin-top: 12rpx;
    font-size: 24rpx;
    color: $text-weak;
  }
}

/* BMI 分级区间 */
.bmi-panel {
  margin-top: 12rpx;
  padding: 12rpx $commonPadding;
  border-radius: 18rpx;
  background: $color-surface-soft;
  border: 1rpx solid $color-border;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__title-wrap {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    min-width: 0;
  }

  &__title {
    font-size: 24rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__standard {
    margin-left: 10rpx;
    font-size: 21rpx;
    color: $text-weak;
  }

  &__badge {
    flex-shrink: 0;
    margin-left: 12rpx;
    padding: 4rpx 16rpx;
    border-radius: 999rpx;
    font-size: 22rpx;
    font-weight: 600;
    line-height: 1.4;
  }

  &__zones {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    margin-top: 6rpx;
  }

  &__note {
    display: block;
    margin-top: 8rpx;
    font-size: 21rpx;
    line-height: 1.4;
    color: $text-weak;
  }
}

.bmi-zone {
  width: 48.8%;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  margin-top: 8rpx;
  padding: 8rpx 12rpx;
  border-radius: 12rpx;
  border: 2rpx solid transparent;

  &--on {
    .bmi-zone__label {
      font-weight: 600;
    }
  }

  &__dot {
    width: 12rpx;
    height: 12rpx;
    flex-shrink: 0;
    border-radius: 50%;
  }

  &__label {
    margin-left: 8rpx;
    font-size: 22rpx;
    color: $text-title;
    white-space: nowrap;
  }

  &__range {
    margin-left: auto;
    font-size: 20rpx;
    color: $text-secondary;
    white-space: nowrap;
  }
}

.summary {
  display: flex;
  align-items: stretch;
  margin-top: $smallPadding;
  padding: $smallPadding 0;
  border-top: 1rpx solid $color-border;
  border-bottom: 1rpx solid $color-border;

  &__col {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  &__divider {
    width: 1rpx;
    background: $color-border;
    margin: 10rpx 0;
  }

  &__label {
    font-size: 24rpx;
    color: $text-secondary;
  }

  &__value-row {
    display: flex;
    align-items: baseline;
    justify-content: center;
    margin-top: 10rpx;
    min-height: 54rpx;
  }

  &__value {
    font-size: 44rpx;
    font-weight: 700;
    line-height: 1.1;
    color: $text-title;

    &--accent {
      color: $theme-color;
    }

    &--compact {
      font-size: 36rpx;
    }
  }

  &__unit {
    margin-left: 6rpx;
    font-size: 22rpx;
    color: $text-muted;
    white-space: nowrap;
  }

  &__sub {
    margin-top: 10rpx;
    font-size: 22rpx;
    color: $text-weak;
  }
}

/* 记录弹层 */
.edit {
  &__date {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: $smallPadding $commonPadding;
    border-radius: $smallRadius;
    background: $color-bg;
    margin-bottom: $smallPadding;
  }

  &__date-left {
    display: flex;
    align-items: center;
  }

  &__date-icon {
    font-size: 30rpx;
    color: $theme-color;
    margin-right: 10rpx;
  }

  &__date-label {
    font-size: 28rpx;
    color: $text-title;
  }

  &__date-value {
    display: flex;
    align-items: center;
  }

  &__date-text {
    font-size: 28rpx;
    color: $text-title;
  }

  &__date-arrow {
    margin-left: 10rpx;
    font-size: 24rpx;
    color: $text-weak;
  }

  &__grid {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
  }

  &__group {
    margin-bottom: 4rpx;
  }

  &__group-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: 12rpx;
    padding-left: 4rpx;
  }

  &__group-title {
    font-size: 26rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__group-hint {
    font-size: 22rpx;
    color: $text-weak;
  }

  &__del {
    margin-top: $smallPadding;
    padding: $smallPadding 0;
    text-align: center;
    font-size: 26rpx;
    color: #f66f39;
  }
}

.edit-item {
  width: 48.5%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: $smallPadding;
  padding: $smallPadding $commonPadding;
  box-sizing: border-box;
  border-radius: $smallRadius;
  background: $color-surface-soft;
  border: 1rpx solid $color-border;

  &__label {
    flex-shrink: 0;
    font-size: 26rpx;
    color: $text-secondary;
  }

  &__box {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    margin-left: 8rpx;
  }

  &__input {
    flex: 1;
    min-width: 0;
    height: 48rpx;
    text-align: right;
    font-size: 28rpx;
    color: $text-title;
  }

  &__ph {
    color: $text-weak;
    font-size: 24rpx;
  }

  &__calc {
    font-size: 28rpx;
    color: $theme-color;
    font-weight: 600;

    &--empty {
      font-size: 24rpx;
      color: $text-weak;
      font-weight: 400;
    }
  }

  &__unit {
    flex-shrink: 0;
    margin-left: 6rpx;
    font-size: 22rpx;
    color: $text-muted;
  }
}

/* 角色管理弹层 */
.roles {
  &__add {
    display: flex;
    align-items: center;
  }

  &__input {
    flex: 1;
    min-width: 0;
    height: 72rpx;
    padding: 0 $commonPadding;
    box-sizing: border-box;
    border-radius: $smallRadius;
    background: $color-bg;
    font-size: 28rpx;
    color: $text-title;

    &--row {
      margin-right: 12rpx;
    }
  }

  &__ph {
    color: $text-weak;
    font-size: 26rpx;
  }

  &__add-btn {
    flex-shrink: 0;
    margin-left: 12rpx;
    padding: 0 28rpx;
    height: 72rpx;
    line-height: 72rpx;
    border-radius: $smallRadius;
    background: $theme-gradient;
    font-size: 26rpx;
    color: #ffffff;
    box-shadow: 0 6rpx 14rpx rgba(var(--color-primary-rgb, 47, 142, 242), 0.22);
  }

  &__base {
    margin-top: 12rpx;
    padding: 0 $commonPadding;
    border-radius: $smallRadius;
    background: $color-surface-soft;
    border: 1rpx solid $color-border;
  }

  &__base-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 76rpx;
  }

  &__base-row + &__base-row {
    border-top: 1rpx solid $color-border;
  }

  &__base-label {
    flex-shrink: 0;
    margin-right: 16rpx;
    font-size: 26rpx;
    color: $text-secondary;
  }

  &__date-value {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    justify-content: flex-end;
  }

  &__date-text {
    font-size: 28rpx;
    color: $text-title;

    &--ph {
      font-size: 26rpx;
      color: $text-weak;
    }
  }

  &__date-clear {
    flex-shrink: 0;
    width: 36rpx;
    height: 36rpx;
    margin-left: 10rpx;
    line-height: 32rpx;
    text-align: center;
    border-radius: 50%;
    background: $color-bg;
    font-size: 26rpx;
    color: $text-weak;
  }

  &__date-arrow {
    flex-shrink: 0;
    margin-left: 10rpx;
    font-size: 24rpx;
    color: $text-weak;
  }

  &__quick {
    display: flex;
    flex-wrap: wrap;
    margin-top: $smallPadding;
  }

  &__hint {
    margin: $smallPadding 4rpx;
    font-size: 22rpx;
    color: $text-weak;
  }
}

.gender-tabs {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex: 1;

  &__item {
    padding: 8rpx 28rpx;
    border-radius: 999rpx;
    border: 1rpx solid $color-border;
    background: $color-surface;
    font-size: 24rpx;
    color: $text-secondary;

    &--on {
      border-color: transparent;
      background: $theme-gradient;
      color: #ffffff;
      font-weight: 600;
    }
  }

  &__item + &__item {
    margin-left: 12rpx;
  }
}

.quick-chip {
  margin: 0 12rpx 12rpx 0;
  padding: 10rpx 26rpx;
  border-radius: 999rpx;
  background: $color-bg;
  border: 1rpx solid $color-border;
  transition: all 0.18s ease;

  &__text {
    font-size: 26rpx;
    color: $text-title;
  }

  &--dis {
    opacity: 0.4;
  }
}

.role-row {
  display: flex;
  align-items: center;
  min-height: 88rpx;
  padding: 12rpx $commonPadding;
  margin-bottom: 12rpx;
  box-sizing: border-box;
  border-radius: $smallRadius;
  background: $color-surface-soft;
  border: 1rpx solid $color-border;

  &--editing {
    display: block;
    padding: 0;
  }

  &__info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }

  &__line {
    display: flex;
    align-items: baseline;
    max-width: 100%;
  }

  &__name {
    font-size: 28rpx;
    color: $text-title;

    &--on {
      font-weight: 600;
      color: $theme-color;
    }
  }

  &__count {
    margin-left: 14rpx;
    font-size: 22rpx;
    color: $text-weak;
  }

  &__meta {
    margin-top: 6rpx;
    font-size: 22rpx;
    line-height: 1.35;
    color: $text-weak;
    word-break: break-all;
  }

  &__btn {
    flex-shrink: 0;
    margin-left: 12rpx;
    padding: 8rpx 20rpx;
    border-radius: 999rpx;
    background: $color-bg;
    font-size: 24rpx;
    color: $text-secondary;

    &--primary {
      background: $theme-gradient;
      color: #ffffff;
    }

    &--danger {
      color: #f66f39;
    }
  }
}

.role-edit {
  padding: $smallPadding $commonPadding;

  &__title {
    display: block;
    margin-bottom: 8rpx;
    font-size: 28rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__field {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 76rpx;
  }

  &__field + &__field {
    border-top: 1rpx solid $color-border;
  }

  &__label {
    flex-shrink: 0;
    margin-right: 16rpx;
    font-size: 26rpx;
    color: $text-secondary;
  }

  &__input {
    flex: 1;
    min-width: 0;
    height: 64rpx;
    padding: 0 $commonPadding;
    box-sizing: border-box;
    border-radius: $smallRadius;
    background: $color-bg;
    font-size: 28rpx;
    color: $text-title;
  }

  &__actions {
    display: flex;
    justify-content: flex-end;
    margin-top: 12rpx;
  }
}
</style>
