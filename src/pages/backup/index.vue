<template>
  <view class="page" :style="[{ paddingTop: statusBarHeight + 'px' }, themeVarsRef]">
    <view class="nav">
      <view class="nav__back" @click="goBack">‹</view>
      <view class="nav__title">备份</view>
      <view class="nav__space" />
    </view>

    <!-- Gitee 云端备份 -->
    <view class="group">
      <view class="group__head">
        <text class="group__title">Gitee 云端备份</text>
        <text :class="['group__tag', repoBound ? 'group__tag--on' : '']">
          {{ repoBound ? `已绑定 ${repoOwner}/${repoName}` : '未绑定' }}
        </text>
      </view>

      <template v-if="repoBound">
        <view class="cell cell--actions">
          <view class="cell__btn" @click="onExportCloud">导出到云端</view>
          <view class="cell__btn cell__btn--ghost" @click="onImportCloud">从云端导入</view>
        </view>
        <view class="hint">通过 Gitee 私有仓库备份，单文件 50MB。导入始终使用云端最新备份。</view>
        <view class="link" @click="onUnbindRepo">解除绑定</view>
      </template>
      <template v-else>
        <view class="cell cell--full" @click="onBindRepo">
          <view class="cell__icon cell__icon--cloud">☁️</view>
          <view class="cell__body">
            <text class="cell__title">绑定 Gitee 仓库</text>
            <text class="cell__desc">Gitee 建一个私有仓库（空仓库），填仓库名即可。</text>
          </view>
          <text class="cell__arrow">›</text>
        </view>
      </template>
    </view>
  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getStatusBarHeight } from '@/shared'
import { exportBackup, importBackup } from '@/shared/db'
import {
  clearRepoConfig,
  exportToRepo,
  fetchRepoFile,
  getRepoConfig,
  hasRepoBound,
  listRepoRoot,
  saveRepoConfig,
  verifyRepoToken,
  verifyRepo,
} from '@/shared/utils/repoBackup'

const statusBarHeight = getStatusBarHeight()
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
  uni.showLoading({ title: '生成备份中', mask: true })
  try {
    const data = await exportBackup()
    const json = JSON.stringify(data)
    uni.hideLoading()
    uni.showLoading({ title: '上传到 Gitee', mask: true })
    const result = await exportToRepo(json)
    uni.hideLoading()
    uni.showModal({
      title: result.isUpdate ? '云端已更新' : '云端备份成功',
      content: `时间：${result.updatedAt}\n\n链接：${result.htmlUrl}`,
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
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 0 $commonPadding 80rpx;
  background: $color-bg;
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
    background: $color-surface;
    color: $text-secondary;
    font-size: 40rpx;
    box-shadow: $card-shadow;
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

.group {
  background: $color-surface;
  margin: 0 0 24rpx;
  border-radius: 20rpx;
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

  &--actions {
    gap: 16rpx;
    border-bottom: none;
    padding: 16rpx 0 8rpx;
  }

  &--full {
    gap: 16rpx;
  }

  &__icon {
    width: 72rpx;
    height: 72rpx;
    border-radius: 18rpx;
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

  &__btn {
    flex: 1;
    height: 72rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background: $theme-gradient;
    color: #fff;
    font-size: 26rpx;
    font-weight: 500;
    border-radius: 12rpx;

    &--ghost {
      background: $color-surface;
      color: $theme-color;
      border: 1rpx solid $theme-color;
    }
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
