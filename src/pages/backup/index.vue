<template>
  <common-nav-bar title="备份" />
  <view class="page" :style="[themeVarsRef]">
    <!-- 两个操作按钮：上下布局 -->
    <view class="action-btns">
      <view class="action-btn action-btn--primary" @click="onBackupTap">
        <text class="iconfont icon-shangchuan action-btn__icon" />
        <view class="action-btn__body">
          <text class="action-btn__title">备份数据</text>
          <text class="action-btn__desc">{{ repoBound ? '上传当前数据至云端' : '先绑定 Gitee 仓库' }}</text>
        </view>
      </view>
      <view class="action-btn action-btn--ghost" @click="onRestoreTap">
        <text class="iconfont icon-xiazai_xiazai action-btn__icon" />
        <view class="action-btn__body">
          <text class="action-btn__title">拉取数据</text>
          <text class="action-btn__desc">{{ repoBound ? '从云端恢复最新备份' : '先绑定 Gitee 仓库' }}</text>
        </view>
      </view>
    </view>

    <!-- 备份 / 拉取范围 -->
    <view class="scope">
      <view v-if="!meterOnlyRole" class="scope__item" @click="toggleScope('basic')">
        <view :class="['scope__box', scopes.basic ? 'scope__box--on' : '']">
          <text v-if="scopes.basic" class="scope__tick">✓</text>
        </view>
        <view class="scope__body">
          <text class="scope__title">基础数据</text>
          <text class="scope__desc">打卡选项、记录、备注、笔记、身体数据</text>
        </view>
      </view>
      <view :class="['scope__item', meterOnlyRole ? 'scope__item--last' : '']" @click="toggleScope('meter')">
        <view :class="['scope__box', scopes.meter ? 'scope__box--on' : '']">
          <text v-if="scopes.meter" class="scope__tick">✓</text>
        </view>
        <view class="scope__body">
          <text class="scope__title">抄表数据</text>
          <text class="scope__desc">每月抄表记录与房间模板</text>
        </view>
      </view>
      <view v-if="!meterOnlyRole" class="scope__item" @click="toggleScope('fit')">
        <view :class="['scope__box', scopes.fit ? 'scope__box--on' : '']">
          <text v-if="scopes.fit" class="scope__tick">✓</text>
        </view>
        <view class="scope__body">
          <text class="scope__title">健身记录</text>
          <text class="scope__desc">训练历史（willpower-fit.json）</text>
        </view>
      </view>
      <view v-if="!meterOnlyRole" :class="['scope__item', 'scope__item--last']" @click="toggleScope('tpl')">
        <view :class="['scope__box', scopes.tpl ? 'scope__box--on' : '']">
          <text v-if="scopes.tpl" class="scope__tick">✓</text>
        </view>
        <view class="scope__body">
          <text class="scope__title">训练模板</text>
          <text class="scope__desc">训记模板与文件夹（willpower-templates.json）</text>
        </view>
      </view>
    </view>

    <!-- Gitee 云端仓库绑定信息 -->
    <view class="group">
      <view class="group__head">
        <text class="group__title">Gitee 云端仓库</text>
        <text :class="['group__tag', repoBound ? 'group__tag--on' : '']">
          {{ repoBound ? `${repoOwner}/${repoName}` : '未绑定' }}
        </text>
      </view>

      <template v-if="repoBound">
        <view class="hint">
          {{
            meterOnlyRole
              ? '当前为仅抄表权限，只会备份 / 恢复抄表数据（willpower-meter.json）。'
              : '基础数据（含身体数据）与抄表一起备份到 willpower-data.json；只勾抄表时写入 willpower-meter.json；健身记录与训练模板分别上传 willpower-fit.json、willpower-templates.json。'
          }}
        </view>
        <view class="link" @click="onUnbindRepo">解除绑定</view>
      </template>
      <view v-else class="cell cell--full" @click="onBindRepo">
        <view class="cell__icon cell__icon--cloud">☁️</view>
        <view class="cell__body">
          <text class="cell__title">绑定 Gitee 仓库</text>
          <text class="cell__desc">Gitee 建一个私有仓库（空仓库），填仓库名即可。</text>
        </view>
        <text class="cell__arrow">›</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { exportBackup, exportBasicBackup, exportMeterBackup, importBackup } from '@/shared/db'
import { roleRef } from '@/shared/permission'
import { getCachedHistory, getHistoryJson, HISTORY_FILE_PATH, restoreHistory } from '@/shared/utils/historySource'
import { getTemplatesJson, TEMPLATE_FILE_PATH, restoreTemplates } from '@/shared/utils/templateStore'
import {
  clearRepoConfig,
  DATA_FILE_PATH,
  exportToRepo,
  fetchRepoFile,
  getRepoConfig,
  hasRepoBound,
  listRepoRoot,
  METER_FILE_PATH,
  saveRepoConfig,
  verifyRepoToken,
  verifyRepo,
} from '@/shared/utils/repoBackup'

const repoBound = ref(hasRepoBound())
const repoOwner = ref(getRepoConfig().owner || '')
const repoName = ref(getRepoConfig().repo || '')

/** 抄表角色只能备份/恢复抄表数据 */
const meterOnlyRole = computed(() => roleRef.value === 'meter')

const goBack = () => {
  uni.navigateBack()
}

onShow(() => {
  repoBound.value = hasRepoBound()
  const c = getRepoConfig()
  repoOwner.value = c.owner || ''
  repoName.value = c.repo || ''
  // 抄表角色下强制只保留抄表数据
  if (meterOnlyRole.value) scopes.value = { basic: false, meter: true, fit: false, tpl: false }
})

// ==================== 数据范围选择 ====================

/** 勾选的类型：基础数据 / 抄表数据 / 健身记录 / 训练模板 */
const scopes = ref({ basic: true, meter: true, fit: !!getCachedHistory(), tpl: true })

const toggleScope = (key: 'basic' | 'meter' | 'fit' | 'tpl') => {
  const next = { ...scopes.value, [key]: !scopes.value[key] }
  if (!next.basic && !next.meter && !next.fit && !next.tpl) {
    uni.showToast({ title: '至少选择一项', icon: 'none' })
    return
  }
  scopes.value = next
}

const confirmImport = (text: string, selected: { basic: boolean; meter: boolean }) => {
  let payload: any
  try {
    payload = JSON.parse(text)
  } catch {
    uni.showToast({ title: '备份内容无效', icon: 'none' })
    return
  }
  const meters = Array.isArray(payload?.meters) ? payload.meters : []
  const optionCount = Array.isArray(payload?.options) ? payload.options.length : 0
  const recordCount = Array.isArray(payload?.records) ? payload.records.length : 0
  const noteCount = Array.isArray(payload?.notes) ? payload.notes.length : 0
  // 身体数据（随基础数据备份；旧备份没有 body 字段，恢复时保留本地身体数据）
  const bodyRaw = payload?.body && typeof payload.body === 'object' && Array.isArray(payload.body.profiles) ? payload.body : null
  const bodyRoleCount = bodyRaw ? bodyRaw.profiles.length : 0
  const bodyRecordCount = bodyRaw
    ? bodyRaw.profiles.reduce((sum: number, role: any) => sum + (Array.isArray(role?.records) ? role.records.length : 0), 0)
    : 0
  const basicCount = optionCount + recordCount + noteCount + (bodyRaw ? 1 : 0)
  if (selected.basic && !basicCount) {
    uni.showToast({ title: '备份里没有基础数据', icon: 'none' })
    return
  }
  if (selected.meter && !meters.length) {
    uni.showToast({ title: '备份里没有抄表数据', icon: 'none' })
    return
  }
  // 按勾选裁剪，避免恢复时动到没选中的数据
  if (!selected.meter) {
    delete payload.meters
    delete payload.meterTemplate
    payload.scope = 'basic'
  } else if (!selected.basic) {
    payload = {
      version: payload.version,
      scope: 'meter',
      dataVersion: payload.dataVersion,
      exportedAt: payload.exportedAt,
      meters,
      meterTemplate: payload.meterTemplate || [],
    }
  }

  const parts: string[] = []
  if (selected.basic) {
    let basicDesc = `${optionCount} 个选项 / ${recordCount} 条记录`
    if (noteCount) basicDesc += ` / ${noteCount} 篇笔记`
    if (bodyRaw) basicDesc += ` / ${bodyRoleCount} 个身体数据角色（${bodyRecordCount} 条记录）`
    parts.push(basicDesc)
  }
  if (selected.meter) parts.push(`${meters.length} 条抄表记录`)
  const content =
    selected.basic && selected.meter
      ? `检测到 ${parts.join('、')}。导入会覆盖当前全部数据，确定继续吗？`
      : selected.basic
      ? `检测到 ${parts.join('')}。将覆盖打卡、选项、备注与笔记，身体数据若备份包含则一并覆盖，抄表数据不受影响。确定继续吗？`
      : `检测到 ${parts.join('')}。将整体替换抄表记录与模板，其他数据不受影响。确定继续吗？`
  uni.showModal({
    title: '导入备份',
    content,
    success: async (result) => {
      if (!result.confirm) return
      try {
        await importBackup(JSON.stringify(payload))
        uni.showToast({ title: '导入成功', icon: 'success' })
      } catch (e) {
        console.error('import backup error:', e)
        uni.showToast({ title: '备份内容无效', icon: 'none' })
      }
    },
  })
}

// ==================== Gitee 云端备份 ====================

const onBindRepo = () => {
  uni.showModal({
    title: '绑定 Gitee 仓库（1/3）',
    editable: true,
    placeholderText: '粘贴你的 Gitee 私人令牌',
    confirmText: '下一步',
    success: async (res1: any) => {
      if (!res1.confirm) return
      const token = String(res1.content || '').trim()
      if (!token) {
        uni.showToast({ title: 'token 不能为空', icon: 'none' })
        return
      }
      uni.showLoading({ title: '验证 token', mask: true })
      try {
        const login = await verifyRepoToken(token)
        uni.hideLoading()
        uni.showModal({
          title: `绑定 Gitee 仓库（2/3）\n账号：${login}`,
          editable: true,
          placeholderText: '输入仓库名，例如 willpower-backup',
          confirmText: '验证仓库',
          success: async (res2: any) => {
            if (!res2.confirm) return
            const repo = String(res2.content || '').trim()
            if (!repo) {
              uni.showToast({ title: '仓库名不能为空', icon: 'none' })
              return
            }
            uni.showLoading({ title: '验证仓库', mask: true })
            try {
              await verifyRepo(login, repo, token)
              uni.hideLoading()
              saveRepoConfig({ token, owner: login, repo })
              repoOwner.value = login
              repoName.value = repo
              repoBound.value = true
              uni.showToast({ title: `绑定成功（${login}/${repo}）`, icon: 'success' })
            } catch (e: any) {
              uni.hideLoading()
              uni.showModal({
                title: '仓库验证失败',
                content: String(e?.message || e || '未知错误'),
                showCancel: false,
              })
            }
          },
        })
      } catch (e: any) {
        uni.hideLoading()
        uni.showModal({
          title: 'token 验证失败',
          content: String(e?.message || e || '未知错误'),
          showCancel: false,
        })
      }
    },
  })
}

const onUnbindRepo = () => {
  uni.showModal({
    title: '解除绑定',
    content: '解除后不会删除云端仓库里的备份，只是不再自动使用这个 token。',
    success: (res) => {
      if (!res.confirm) return
      clearRepoConfig()
      repoBound.value = false
      repoOwner.value = ''
      repoName.value = ''
      uni.showToast({ title: '已解除绑定', icon: 'none' })
    },
  })
}

const onExportCloud = async () => {
  const { basic, meter, fit, tpl } = scopes.value
  uni.showLoading({ title: '生成备份中', mask: true })
  try {
    const tasks: Array<{ json: string; path: string; label: string }> = []
    if (basic && meter) {
      tasks.push({ json: JSON.stringify(await exportBackup()), path: DATA_FILE_PATH, label: '基础数据 + 抄表数据' })
    } else if (basic) {
      tasks.push({ json: JSON.stringify(await exportBasicBackup()), path: DATA_FILE_PATH, label: '仅基础数据' })
    } else if (meter) {
      tasks.push({ json: JSON.stringify(await exportMeterBackup()), path: METER_FILE_PATH, label: '仅抄表数据' })
    }
    if (fit) {
      tasks.push({ json: getHistoryJson(), path: HISTORY_FILE_PATH, label: '健身记录' })
    }
    if (tpl) {
      tasks.push({ json: getTemplatesJson(), path: TEMPLATE_FILE_PATH, label: '训练模板' })
    }
    const lines: string[] = []
    let updatedAt = ''
    let htmlUrl = ''
    let isUpdate = false
    for (const task of tasks) {
      uni.showLoading({ title: `上传${task.label}`, mask: true })
      const result = await exportToRepo(task.json, task.path)
      updatedAt = result.updatedAt
      htmlUrl = result.htmlUrl
      isUpdate = result.isUpdate || isUpdate
      lines.push(`${task.label} → ${task.path}`)
    }
    uni.hideLoading()
    uni.showModal({
      title: isUpdate ? '云端已更新' : '云端备份成功',
      content: `${lines.join('\n')}\n时间：${updatedAt}\n\n${htmlUrl}`,
      showCancel: false,
    })
  } catch (e: any) {
    uni.hideLoading()
    console.error('export cloud error:', e)
    uni.showModal({
      title: '导出失败',
      content: String(e?.message || e || '未知错误'),
      showCancel: false,
    })
  }
}

const onImportCloud = async () => {
  uni.showLoading({ title: '读取云端文件', mask: true })
  let files: any[] = []
  try {
    files = await listRepoRoot()
    uni.hideLoading()
  } catch (e: any) {
    uni.hideLoading()
    uni.showModal({ title: '读取失败', content: String(e?.message || e), showCancel: false })
    return
  }

  if (!files.length) {
    uni.showToast({ title: '仓库里还没有 JSON 文件', icon: 'none' })
    return
  }

  // mama 角色（仅抄电表）固定拉取抄表备份；其他角色按勾选判断
  const meterOnly = roleRef.value === 'meter' || (!scopes.value.basic && !scopes.value.fit && scopes.value.meter)
  const selected = meterOnly ? { basic: false, meter: true } : { ...scopes.value }

  const findFile = (path: string) => files.find((f) => f.name === path || f.path === path)

  const onlyFitOrTpl = !selected.basic && !selected.meter

  // 勾了健身记录：单独拉一份 willpower-fit.json 覆盖本地历史
  if (scopes.value.fit && roleRef.value !== 'meter') {
    const fitFile = findFile(HISTORY_FILE_PATH)
    if (!fitFile) {
      if (onlyFitOrTpl && !scopes.value.tpl) {
        uni.showToast({ title: '仓库里还没有健身记录文件', icon: 'none' })
        return
      }
      uni.showToast({ title: '仓库里没有健身记录，已跳过', icon: 'none' })
    } else {
      try {
        uni.showLoading({ title: '拉取健身记录', mask: true })
        const fitText = await fetchRepoFile(fitFile.path)
        const fitData = restoreHistory(fitText)
        uni.hideLoading()
        uni.showToast({ title: `健身记录 ${fitData.count} 条已更新`, icon: 'none' })
      } catch (e: any) {
        uni.hideLoading()
        uni.showModal({ title: '健身记录拉取失败', content: String(e?.message || e), showCancel: false })
      }
      if (onlyFitOrTpl && !scopes.value.tpl) return
    }
  } else if (onlyFitOrTpl && !scopes.value.tpl) {
    return
  }

  // 勾了训练模板：单独拉一份 willpower-templates.json 覆盖本地模板
  if (scopes.value.tpl && roleRef.value !== 'meter') {
    const tplFile = findFile(TEMPLATE_FILE_PATH)
    if (!tplFile) {
      if (onlyFitOrTpl && !scopes.value.fit) {
        uni.showToast({ title: '仓库里还没有训练模板文件', icon: 'none' })
        return
      }
      uni.showToast({ title: '仓库里没有训练模板，已跳过', icon: 'none' })
    } else {
      try {
        uni.showLoading({ title: '拉取训练模板', mask: true })
        const tplText = await fetchRepoFile(tplFile.path)
        const templates = restoreTemplates(tplText)
        uni.hideLoading()
        uni.showToast({ title: `训练模板 ${templates.length} 个已更新`, icon: 'none' })
      } catch (e: any) {
        uni.hideLoading()
        uni.showModal({ title: '训练模板拉取失败', content: String(e?.message || e), showCancel: false })
      }
      if (onlyFitOrTpl && !scopes.value.fit) return
    }
  } else if (onlyFitOrTpl && !scopes.value.fit) {
    return
  }

  if (meterOnly) {
    const meterFile = findFile(METER_FILE_PATH)
    if (!meterFile) {
      uni.showToast({ title: '仓库里还没有抄表备份文件', icon: 'none' })
      return
    }
    files = [meterFile]
  } else {
    const dataFile = findFile(DATA_FILE_PATH)
    if (dataFile) {
      files = [dataFile]
    } else {
      files = files.filter(
        (f) =>
          f.name !== METER_FILE_PATH &&
          f.path !== METER_FILE_PATH &&
          f.name !== HISTORY_FILE_PATH &&
          f.path !== HISTORY_FILE_PATH &&
          f.name !== TEMPLATE_FILE_PATH &&
          f.path !== TEMPLATE_FILE_PATH
      )
      if (!files.length) {
        uni.showToast({ title: '仓库里还没有数据备份文件', icon: 'none' })
        return
      }
    }
  }

  const pickFile = (): Promise<string> =>
    new Promise((resolve) => {
      if (files.length === 1) {
        resolve(files[0].path)
        return
      }
      const itemList = files.map((f: any) => `${f.name}  ·  ${f.updatedAt || '未知时间'}`)
      uni.showActionSheet({
        itemList,
        success: (res) => resolve(files[res.tapIndex].path),
        fail: () => resolve(''),
      })
    })

  const filePath = await pickFile()
  if (!filePath) return

  // 只读取云端最新备份（contents API），不再拉取历史 commit raw 文件
  uni.showLoading({ title: '下载最新备份', mask: true })
  try {
    const text = await fetchRepoFile(filePath)
    uni.hideLoading()
    confirmImport(text, selected)
  } catch (e: any) {
    uni.hideLoading()
    uni.showModal({ title: '下载失败', content: String(e?.message || e), showCancel: false })
  }
}

// ==================== 大圆圈入口 ====================

const onBackupTap = () => {
  if (!repoBound.value) {
    onBindRepo()
    return
  }
  onExportCloud()
}

const onRestoreTap = () => {
  if (!repoBound.value) {
    onBindRepo()
    return
  }
  onImportCloud()
}
</script>

<style lang="scss" scoped>
.page {
  min-height: calc(100vh - 140rpx);
  padding: $commonPadding $commonPadding calc($commonPadding * 3);
  background: $color-bg;
  box-sizing: border-box;
}

.action-btns {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding: $commonPadding 0;
}

.action-btn {
  width: 100%;
  height: 132rpx;
  padding: 0 $commonPadding;
  display: flex;
  align-items: center;
  gap: 22rpx;
  box-sizing: border-box;
  border-radius: $smallRadius;
  transition: transform 0.15s;

  &:active {
    transform: scale(0.98);
  }

  &__icon {
    font-size: 48rpx;
    line-height: 1;
    flex-shrink: 0;
  }

  &__body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4rpx;
  }

  &__title {
    font-size: 30rpx;
    font-weight: 600;
  }

  &__desc {
    font-size: 22rpx;
    opacity: 0.82;
  }

  &--primary {
    background: $theme-gradient;
    color: #ffffff;
    box-shadow: 0 12rpx 28rpx rgba(var(--theme-color-rgb), 0.26);

    .action-btn__desc {
      color: rgba(255, 255, 255, 0.85);
    }
  }

  &--ghost {
    background: $color-surface;
    color: $theme-color;
    border: 2rpx solid $theme-line;
    box-shadow: $card-shadow;

    .action-btn__desc {
      color: $text-muted;
      opacity: 1;
    }
  }
}

.scope {
  background: $color-surface;
  border-radius: $smallRadius;
  box-shadow: $card-shadow;
  padding: $smallPadding $commonPadding;
  margin: 0 0 24rpx;

  &__item {
    display: flex;
    align-items: center;
    gap: 20rpx;
    padding: $commonPadding 0;
    border-bottom: 1rpx solid $color-border;

    &--last {
      border-bottom: none;
    }
  }

  &__box {
    width: 40rpx;
    height: 40rpx;
    border-radius: 10rpx;
    border: 2rpx solid $color-border;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: background-color 0.15s, border-color 0.15s;

    &--on {
      background: $theme-color;
      border-color: $theme-color;
    }
  }

  &__tick {
    font-size: 26rpx;
    line-height: 1;
    color: #ffffff;
  }

  &__body {
    display: flex;
    flex-direction: column;
    gap: 4rpx;
  }

  &__title {
    font-size: 28rpx;
    font-weight: 500;
    color: $text-title;
  }

  &__desc {
    font-size: 22rpx;
    color: $text-muted;
  }
}

.group {
  background: $color-surface;
  margin: 0 0 24rpx;
  border-radius: $smallRadius;
  padding: $commonPadding;
  box-shadow: $card-shadow;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16rpx;
  }

  &__title {
    font-size: 24rpx;
    font-weight: 500;
    color: $text-muted;
    display: block;
  }

  &__tag {
    font-size: 20rpx;
    color: $text-weak;
    background: $color-bg-muted;
    padding: $smallPadding;
    border-radius: 20rpx;

    &--on {
      color: $theme-color;
      background: $theme-soft;
    }
  }
}

.cell {
  display: flex;
  align-items: center;
  padding: $smallPadding 0;
  border-bottom: 1rpx solid $color-border;

  &:last-child {
    border-bottom: none;
  }

  &--full {
    gap: 16rpx;
  }

  &__icon {
    width: 72rpx;
    height: 72rpx;
    border-radius: $smallRadius;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 36rpx;
    flex-shrink: 0;
    margin-right: 20rpx;

    &--cloud {
      background: #e8f5e9;
    }
  }

  &__body {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  &__title {
    font-size: 28rpx;
    font-weight: 500;
    color: $text-title;
  }

  &__desc {
    font-size: 22rpx;
    color: $text-muted;
    margin-top: 4rpx;
  }

  &__arrow {
    font-size: 32rpx;
    color: $text-weak;
    margin-left: 8rpx;
  }
}

.hint {
  font-size: 22rpx;
  color: $text-muted;
  padding: $smallPadding 0 0;
  line-height: 1.6;
}

.link {
  font-size: 24rpx;
  color: $theme-color;
  padding: $smallPadding 0;
}
</style>
