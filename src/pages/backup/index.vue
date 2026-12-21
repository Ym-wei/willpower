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

    <!-- Gitee 云端仓库绑定信息 -->
    <view class="group">
      <view class="group__head">
        <text class="group__title">Gitee 云端仓库</text>
        <text :class="['group__tag', repoBound ? 'group__tag--on' : '']">
          {{ repoBound ? `${repoOwner}/${repoName}` : '未绑定' }}
        </text>
      </view>

      <template v-if="repoBound">
        <view class="hint">备份和拉取时可选择范围：全量数据（willpower-data.json）或仅抄电表（willpower-meter.json）。</view>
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
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { exportBackup, importBackup } from '@/shared/db'
import { roleRef } from '@/shared/permission'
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

const goBack = () => {
  uni.navigateBack()
}

onShow(() => {
  repoBound.value = hasRepoBound()
  const c = getRepoConfig()
  repoOwner.value = c.owner || ''
  repoName.value = c.repo || ''
})

// ==================== 数据范围选择 ====================

type BackupScope = 'full' | 'meter'

/** 让用户选择备份/恢复的数据范围 */
const pickScope = (): Promise<BackupScope | ''> =>
  new Promise((resolve) => {
    uni.showActionSheet({
      itemList: ['全量数据（打卡、笔记等）', '仅抄电表数据'],
      success: (res) => resolve(res.tapIndex === 0 ? 'full' : 'meter'),
      fail: () => resolve(''),
    })
  })

const confirmImport = (text: string) => {
  let data: any
  try {
    data = JSON.parse(text)
  } catch {
    uni.showToast({ title: '备份内容无效', icon: 'none' })
    return
  }
  const optionCount = Array.isArray(data?.options) ? data.options.length : 0
  const meterCount = Array.isArray(data?.meters) ? data.meters.length : 0
  const noteCount = Array.isArray(data?.notes) ? data.notes.length : 0
  if (!optionCount && !meterCount && !noteCount) {
    uni.showToast({ title: '备份内容无效', icon: 'none' })
    return
  }
  const recordCount = Array.isArray(data?.records) ? data.records.length : 0
  const partialOnly = !optionCount
  const parts: string[] = []
  if (meterCount) parts.push(`${meterCount} 条抄表记录`)
  if (noteCount) parts.push(`${noteCount} 篇笔记`)
  let content: string
  if (!partialOnly) {
    content = `检测到 ${optionCount} 个选项、${recordCount} 条记录${noteCount ? `、${noteCount} 篇笔记` : ''}。导入会覆盖当前全部数据，确定继续吗？`
  } else if (data?.scope === 'meter') {
    content = `检测到 ${meterCount} 条抄表记录。将整体替换当前抄表数据与模板，打卡、笔记等其他数据不受影响。确定继续吗？`
  } else {
    content = `检测到 ${parts.join('、')}。将合并导入，已有的数据不受影响。确定继续吗？`
  }
  uni.showModal({
    title: partialOnly ? '导入部分数据' : '导入备份',
    content,
    success: async (result) => {
      if (!result.confirm) return
      try {
        await importBackup(text)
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
  const scope = await pickScope()
  if (!scope) return
  uni.showLoading({ title: '生成备份中', mask: true })
  try {
    const data = await exportBackup()
    const isMeter = scope === 'meter'
    // 仅抄电表：单独上传抄表文件；全量：上传完整数据文件
    const json = isMeter
      ? JSON.stringify({
          version: data.version,
          scope: 'meter',
          dataVersion: data.dataVersion,
          exportedAt: data.exportedAt,
          meters: data.meters || [],
          meterTemplate: data.meterTemplate || [],
        })
      : JSON.stringify(data)
    const filePath = isMeter ? METER_FILE_PATH : DATA_FILE_PATH
    uni.hideLoading()
    uni.showLoading({ title: '上传到 Gitee', mask: true })
    const result = await exportToRepo(json, filePath)
    uni.hideLoading()
    uni.showModal({
      title: result.isUpdate ? '云端已更新' : '云端备份成功',
      content: `${isMeter ? '仅抄电表' : '全量数据'}\n时间：${result.updatedAt}\n\n文件：${result.htmlUrl}`,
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

  // mama 角色（仅抄电表）固定拉取抄表备份；其他角色先选范围
  let scope: BackupScope | ''
  if (roleRef.value === 'meter') {
    scope = 'meter'
  } else {
    scope = await pickScope()
    if (!scope) return
  }

  const findFile = (path: string) => files.find((f) => f.name === path || f.path === path)

  if (scope === 'meter') {
    const meterFile = findFile(METER_FILE_PATH)
    if (!meterFile) {
      uni.showToast({ title: '仓库里还没有抄表备份文件', icon: 'none' })
      return
    }
    files = [meterFile]
  } else {
    const fullFiles = files.filter((f) => f.name !== METER_FILE_PATH && f.path !== METER_FILE_PATH)
    if (!fullFiles.length) {
      uni.showToast({ title: '仓库里还没有全量备份文件', icon: 'none' })
      return
    }
    files = fullFiles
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
    confirmImport(text)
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
  padding: $commonPadding $commonPadding 80rpx;
  background: $color-bg;
  box-sizing: border-box;
}

.action-btns {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding: 24rpx 0 32rpx;
}

.action-btn {
  width: 100%;
  height: 132rpx;
  padding: 0 32rpx;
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

.group {
  background: $color-surface;
  margin: 0 0 24rpx;
  border-radius: $smallRadius;
  padding: 24rpx;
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
    padding: 4rpx 14rpx;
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
  padding: 20rpx 0;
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
  padding: 8rpx 0 0;
  line-height: 1.6;
}

.link {
  font-size: 24rpx;
  color: $theme-color;
  padding: 16rpx 0 4rpx;
}
</style>
