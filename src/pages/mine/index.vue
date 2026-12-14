<template>
  <view class="page" :style="{ paddingTop: statusBarHeight + 'px' }">
    <view class="header">
      <view class="header__title">我的</view>
      <view class="header__sub">管理你的数据和偏好</view>
    </view>

    <!-- 功能列表 -->
    <view class="group">
      <view class="group__title">功能</view>
      <view class="cell" @click="goFuel">
        <view class="cell__icon cell__icon--fuel">⛽</view>
        <view class="cell__body">
          <text class="cell__title">加油记录</text>
          <text class="cell__desc">在线表格记录每次加油</text>
        </view>
        <text class="cell__arrow">›</text>
      </view>
      <view class="cell" @click="goSettings">
        <view class="cell__icon cell__icon--gear">⚙️</view>
        <view class="cell__body">
          <text class="cell__title">设置</text>
          <text class="cell__desc">打卡选项、主题等</text>
        </view>
        <text class="cell__arrow">›</text>
      </view>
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
        <view class="hint">通过 Gitee 私有仓库备份，单文件 50MB，自带版本历史。</view>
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

    <view class="footer">willpower · v{{ appJson.versionName }} · wgt-{{ appJson.wgtVersion }}</view>

    <Tabbar />
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import Tabbar from '@/components/tabbar/index.vue'
import { getStatusBarHeight } from '@/shared'
import { exportBackup, importBackup } from '@/shared/db'
import {
  clearRepoConfig,
  exportToRepo,
  fetchRepoContentAtCommit,
  fetchRepoFile,
  getRepoConfig,
  hasRepoBound,
  listRepoBackups,
  listRepoRoot,
  saveRepoConfig,
  verifyRepoToken,
  verifyRepo,
} from '@/shared/utils/repoBackup'
import appJson from '@/manifest.json'
const statusBarHeight = getStatusBarHeight()
const repoBound = ref(hasRepoBound())
const repoOwner = ref(getRepoConfig().owner || '')
const repoName = ref(getRepoConfig().repo || '')

const goFuel = () => {
  uni.navigateTo({
    url:
      '/pages/webview/index?url=' +
      encodeURIComponent('https://docs.qq.com/sheet/DQ0xlTGVTalJsaWpK?tab=BB08J2') +
      '&title=' +
      encodeURIComponent('加油记录'),
  })
}

const goSettings = () => {
  uni.showToast({ title: '设置页开发中', icon: 'none' })
}

onShow(() => {
  uni.hideTabBar({ animation: false })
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
  if (!optionCount) {
    uni.showToast({ title: '备份内容无效', icon: 'none' })
    return
  }
  const recordCount = Array.isArray(data?.records) ? data.records.length : 0
  uni.showModal({
    title: '导入备份',
    content: `检测到 ${optionCount} 个选项、${recordCount} 条记录。导入会覆盖当前全部数据，确定继续吗？`,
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

  uni.showLoading({ title: '读取历史版本', mask: true })
  let commits: any[] = []
  try {
    commits = await listRepoBackups(filePath)
    uni.hideLoading()
  } catch (e: any) {
    uni.hideLoading()
    uni.showModal({ title: '读取失败', content: String(e?.message || e), showCancel: false })
    return
  }

  const fetchRepoContentAtCommitForPath = async (commitSha: string, fPath: string): Promise<string> => {
    const { token, owner, repo } = getRepoConfig()
    const res = await new Promise<any>((resolve) => {
      uni.request({
        url: `https://gitee.com/api/v5/repos/${owner}/${repo}/raw/${commitSha}/${encodeURIComponent(
          fPath
        )}?access_token=${token}`,
        method: 'GET',
        success: (r) => resolve(r),
        fail: (r) => resolve({ statusCode: 0, data: '', errMsg: r.errMsg }),
      })
    })
    if (res.statusCode !== 200) throw new Error('读取历史版本失败')
    return typeof res.data === 'string' ? res.data : String(res.data || '')
  }

  const doDownload = (commitSha?: string, label?: string) => {
    uni.showLoading({ title: '下载备份', mask: true })
    const p = commitSha ? fetchRepoContentAtCommitForPath(commitSha, filePath) : fetchRepoFile(filePath)
    p.then((text) => {
      uni.hideLoading()
      confirmImport(text)
    }).catch((e: any) => {
      uni.hideLoading()
      uni.showModal({ title: '下载失败', content: String(e?.message || e), showCancel: false })
    })
  }

  if (commits.length <= 1) {
    doDownload(undefined, commits[0]?.updatedAt)
    return
  }

  const list = commits.slice(0, 6)
  const itemList = ['最新版（当前文件）', ...list.map((c) => c.updatedAt)]
  uni.showActionSheet({
    itemList,
    success: (res) => {
      if (res.tapIndex === 0) {
        doDownload(undefined, '最新版')
      } else {
        const target = list[res.tapIndex - 1]
        doDownload(target.commitSha, target.updatedAt)
      }
    },
  })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: #f5f6f8;
  padding-bottom: 160rpx;
  box-sizing: border-box;
}

.header {
  padding: 48rpx 32rpx 24rpx;

  &__title {
    font-size: 48rpx;
    font-weight: 700;
    color: #1f2329;
    letter-spacing: 2rpx;
  }

  &__sub {
    margin-top: 8rpx;
    font-size: 24rpx;
    color: #9aa0a6;
  }
}

.group {
  background: #fff;
  margin: 0 24rpx 24rpx;
  border-radius: 20rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(17, 24, 39, 0.03);

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16rpx;
  }

  &__title {
    font-size: 24rpx;
    font-weight: 500;
    color: #9aa0a6;
    margin-bottom: 12rpx;
    display: block;

    .group__head & {
      margin-bottom: 0;
    }
  }

  &__tag {
    font-size: 20rpx;
    color: #c0c4cc;
    background: #f0f2f5;
    padding: 4rpx 14rpx;
    border-radius: 20rpx;

    &--on {
      color: #ff5c58;
      background: #fff1f1;
    }
  }
}

.cell {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f5f6f8;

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

    &--fuel {
      background: #fff6ec;
    }
    &--gear {
      background: #eef1ff;
    }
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
    color: #1f2329;
  }

  &__desc {
    font-size: 22rpx;
    color: #9aa0a6;
    margin-top: 4rpx;
  }

  &__arrow {
    font-size: 32rpx;
    color: #c0c4cc;
    margin-left: 8rpx;
  }

  &__btn {
    flex: 1;
    height: 72rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #ff5c58;
    color: #fff;
    font-size: 26rpx;
    font-weight: 500;
    border-radius: 12rpx;

    &--ghost {
      background: #fff;
      color: #ff5c58;
      border: 1rpx solid #ff5c58;
    }
  }
}

.hint {
  font-size: 22rpx;
  color: #9aa0a6;
  padding: 8rpx 0 0;
  line-height: 1.6;
}

.link {
  font-size: 24rpx;
  color: #ff5c58;
  padding: 16rpx 0 4rpx;
}

.footer {
  text-align: center;
  font-size: 22rpx;
  color: #c0c4cc;
  margin-top: 32rpx;
}
</style>
