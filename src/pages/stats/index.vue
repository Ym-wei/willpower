<template>
  <view class="page" :style="{ paddingTop: statusBarHeight + 'px' }">
    <view class="header">
      <view class="header__title">统计报表</view>
      <view class="header__sub">看见坚持的轨迹</view>
    </view>

    <view class="overview">
      <view class="stat-card">
        <text class="stat-card__value">{{ overview.recordCount }}</text>
        <text class="stat-card__label">记录次数</text>
      </view>
      <view class="stat-card">
        <text class="stat-card__value">{{ overview.recordDays }}</text>
        <text class="stat-card__label">记录天数</text>
      </view>
      <view class="stat-card">
        <text class="stat-card__value">{{ overview.checkinDays }}</text>
        <text class="stat-card__label">打卡天数</text>
      </view>
      <view class="stat-card">
        <text class="stat-card__value">{{ overview.noteCount }}</text>
        <text class="stat-card__label">备注条数</text>
      </view>
    </view>

    <view class="card">
      <view class="card__head">
        <text class="card__title">各选项次数</text>
        <view class="month-switch">
          <text class="month-switch__btn" @click="changeMonth(-1)">‹</text>
          <text class="month-switch__text">{{ monthTitle }}</text>
          <text class="month-switch__btn" @click="changeMonth(1)">›</text>
        </view>
      </view>

      <view v-if="counts.length" class="count-list">
        <view v-for="item in counts" :key="item.option.id" class="count-item">
          <view class="count-item__head">
            <view class="count-item__name">
              <text class="iconfont icon" :class="item.option.icon" :style="{ color: item.option.color }" />
              <text>{{ item.option.name }}</text>
            </view>
            <text class="count-item__value">{{ item.count }} 次</text>
          </view>
          <view class="count-item__track">
            <view
              class="count-item__fill"
              :style="{ width: countWidth(item.count), backgroundColor: item.option.color }"
            />
          </view>
        </view>
      </view>
      <common-empty v-else title="本月还没有记录" small />
    </view>

    <view class="card">
      <view class="card__head">
        <text class="card__title">星期分布</text>
        <text class="card__tip">{{ monthTitle }}</text>
      </view>

      <view class="weekday-chart">
        <view v-for="(count, index) in weekdayCounts" :key="index" class="weekday-chart__col">
          <text class="weekday-chart__value">{{ count || '' }}</text>
          <view class="weekday-chart__bar-wrap">
            <view class="weekday-chart__bar" :style="weekdayBarStyle(count)" />
          </view>
          <text class="weekday-chart__label">{{ weekdayLabels[index] }}</text>
        </view>
      </view>
    </view>

    <view class="card">
      <view class="card__head">
        <text class="card__title">连续天数 / 戒断</text>
        <text class="card__tip">截至今天</text>
      </view>

      <view v-if="streaks.length" class="streak-list">
        <view v-for="item in streaks" :key="item.option.id" class="streak-item">
          <view class="streak-item__name">
            <text class="iconfont icon" :class="item.option.icon" :style="{ color: item.option.color }" />
            <text>{{ item.option.name }}</text>
          </view>
          <view class="streak-item__nums">
            <view class="streak-item__num">
              <text class="streak-item__value">{{ item.currentDays === null ? '—' : item.currentDays }}</text>
              <text class="streak-item__unit">天未记录</text>
            </view>
            <view class="streak-item__num">
              <text class="streak-item__value">{{ item.longestDays }}</text>
              <text class="streak-item__unit">最长戒断</text>
            </view>
          </view>
        </view>
      </view>
      <common-empty v-else title="暂无选项" small />
    </view>

    <view class="card">
      <view class="card__head">
        <text class="card__title">近 30 天趋势</text>
        <text class="card__tip">每日记录次数</text>
      </view>

      <view class="chart">
        <view v-for="item in trend" :key="item.date" class="chart__col">
          <view class="chart__bar" :style="barStyle(item.count)" />
        </view>
      </view>
      <view class="chart__labels">
        <text>{{ trendStart }}</text>
        <text>{{ trendEnd }}</text>
      </view>
    </view>

    <view class="card notes-entry" @click="goNotes">
      <view class="card__head">
        <text class="card__title">历史备注</text>
        <text class="card__tip">{{ notes.length }} 条 · 查看全部 ›</text>
      </view>

      <view v-if="notePreview.length" class="note-preview">
        <view v-for="item in notePreview" :key="item.date" class="note-preview__item">
          <view class="note-preview__head">
            <text class="note-preview__date">{{ getDateTitle(item.date) }}</text>
            <text v-if="item.checked" class="note-preview__checked">✓</text>
          </view>
          <text class="note-preview__text">{{ item.note }}</text>
        </view>
      </view>
      <common-empty v-else title="还没有备注" small />
    </view>

    <view class="card backup">
      <view class="card__head">
        <text class="card__title">数据备份</text>
        <text class="card__tip">换手机时使用</text>
      </view>

      <view class="backup__section">
        <view class="backup__section-head">
          <text class="backup__section-title">本地备份</text>
        </view>
        <view class="backup__actions">
          <view class="backup__btn" @click="onExport">导出备份</view>
          <view class="backup__btn backup__btn--ghost" @click="onImport">导入备份</view>
        </view>
        <view class="backup__hint">导出保存为 JSON 文件到手机的文档/willpower 或下载/willpower 目录。</view>
      </view>

      <view class="backup__section">
        <view class="backup__section-head">
          <text class="backup__section-title">Gitee 云端备份</text>
          <text :class="['backup__bind-tag', repoBound ? 'backup__bind-tag--on' : '']">
            {{ repoBound ? `已绑定 ${repoOwner}/${repoName}` : '未绑定' }}
          </text>
        </view>

        <template v-if="repoBound">
          <view class="backup__actions">
            <view class="backup__btn" @click="onExportCloud">导出到云端</view>
            <view class="backup__btn backup__btn--ghost" @click="onImportCloud">从云端导入</view>
          </view>
          <view class="backup__hint">通过 Gitee 私有仓库备份，单文件 50MB，自带版本历史。</view>
          <view class="backup__unbind" @click="onUnbindRepo">解除绑定</view>
        </template>
        <template v-else>
          <view class="backup__btn backup__btn--full" @click="onBindRepo">绑定 Gitee 仓库</view>
          <view class="backup__hint">Gitee 建一个私有仓库（空仓库），填仓库名即可。</view>
        </template>
      </view>
    </view>
    <Tabbar />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import Tabbar from '@/components/tabbar/index.vue'
import {
  addMonth,
  getDateTitle,
  getMonthKey,
  getMonthTitle,
  getStatusBarHeight,
  getToday,
  parseDate,
} from '@/shared'
import {
  exportBackup,
  getDailyTotals,
  getDayNotes,
  getMonthCounts,
  getMonthDayMarks,
  getMonthRecords,
  getStreaks,
  importBackup,
  type DailyTotal,
  type DayMark,
  type OptionCount,
  type OptionStreak,
} from '@/shared/db'
import {
  canUseFileBackup,
  downloadBackupFile,
  listBackupFiles,
  readBackupFile,
  saveBackupFile,
  shareBackupFile,
} from '@/shared/utils/backupFile'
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

const statusBarHeight = getStatusBarHeight()
const repoBound = ref(hasRepoBound())
const repoOwner = ref(getRepoConfig().owner || '')
const repoName = ref(getRepoConfig().repo || '')

const weekdayLabels = ['日', '一', '二', '三', '四', '五', '六']

const month = ref(getMonthKey(new Date()))
const counts = ref<OptionCount[]>([])
const streaks = ref<OptionStreak[]>([])
const trend = ref<DailyTotal[]>([])
const notes = ref<DayMark[]>([])
const weekdayCounts = ref<number[]>([0, 0, 0, 0, 0, 0, 0])
const overview = ref({ recordCount: 0, recordDays: 0, checkinDays: 0, noteCount: 0 })

const monthTitle = computed(() => getMonthTitle(month.value))
const trendStart = computed(() => (trend.value.length ? trend.value[0].date.slice(5) : ''))
const trendEnd = computed(() =>
  trend.value.length ? trend.value[trend.value.length - 1].date.slice(5) : '',
)
const notePreview = computed(() => notes.value.slice(0, 2))

const countWidth = (count: number) => {
  const max = Math.max(...counts.value.map((item) => item.count), 1)
  return `${Math.max(4, Math.round((count / max) * 100))}%`
}

const barStyle = (count: number) => {
  const max = Math.max(...trend.value.map((item) => item.count), 1)
  return {
    height: `${Math.max(4, Math.round((count / max) * 160))}rpx`,
    backgroundColor: count ? '#ff5c58' : '#eceff3',
  }
}

const weekdayBarStyle = (count: number) => {
  const max = Math.max(...weekdayCounts.value, 1)
  return {
    height: `${Math.max(4, Math.round((count / max) * 120))}rpx`,
    backgroundColor: count ? '#5f27cd' : '#eceff3',
  }
}

const load = async () => {
  const [monthRecords, monthMarks, monthCounts, streakList, dailyTotals, noteList] = await Promise.all([
    getMonthRecords(month.value),
    getMonthDayMarks(month.value),
    getMonthCounts(month.value),
    getStreaks(),
    getDailyTotals(getToday(), 30),
    getDayNotes(),
  ])
  const perWeekday = [0, 0, 0, 0, 0, 0, 0]
  Object.entries(monthRecords).forEach(([date, ids]) => {
    perWeekday[parseDate(date).getDay()] += ids.length
  })
  weekdayCounts.value = perWeekday
  const marks = Object.values(monthMarks)
  overview.value = {
    recordCount: Object.values(monthRecords).reduce((total, ids) => total + ids.length, 0),
    recordDays: Object.keys(monthRecords).length,
    checkinDays: marks.filter((mark) => mark.checked).length,
    noteCount: noteList.length,
  }
  counts.value = monthCounts
  streaks.value = streakList
  trend.value = dailyTotals
  notes.value = noteList
}

onShow(() => {
  uni.hideTabBar({ animation: false })
  load()
})

const changeMonth = async (delta: number) => {
  month.value = addMonth(month.value, delta)
  await load()
}

const goNotes = () => {
  uni.navigateTo({ url: '/pages/notes/index' })
}

const buildBackupFileName = () => {
  const date = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `willpower-backup-${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(
    date.getHours(),
  )}${pad(date.getMinutes())}${pad(date.getSeconds())}.json`
}

const copyToClipboard = (json: string) => {
  uni.setClipboardData({
    data: json,
    success: () => {
      uni.showModal({
        title: '备份已复制',
        content: '内容已复制到剪贴板，请发送到微信或文件传输助手保存。',
        showCancel: false,
      })
    },
    fail: () => {
      uni.showToast({ title: '复制失败，请重试', icon: 'none' })
    },
  })
}

const onExport = async () => {
  uni.showLoading({ title: '正在生成备份', mask: true })
  try {
    const data = await exportBackup()
    const json = JSON.stringify(data)
    const fileName = buildBackupFileName()

    if (canUseFileBackup()) {
      try {
        const result = await saveBackupFile(json, fileName)
        uni.hideLoading()
        uni.showModal({
          title: '备份已保存',
          content: `文件位置：${result.path}\n把该文件传到新手机后，点“导入备份”选择它即可。`,
          showCancel: false,
        })
        return
      } catch (e) {
        console.warn('save backup file failed, fallback to clipboard', e)
      }
    } else {
      downloadBackupFile(json, fileName)
      uni.hideLoading()
      uni.showToast({ title: '备份文件已下载', icon: 'none' })
      return
    }

    uni.hideLoading()
    copyToClipboard(json)
  } catch (e: any) {
    uni.hideLoading()
    console.error('export backup error:', e)
    uni.showModal({
          title: '备份已保存',
          content: `位置：${result.path}\n物理路径：${result.physicalPath}\n\n可以点分享把文件发到微信或其他 App。`,
          confirmText: '分享',
          cancelText: '完成',
          success: (res) => {
            if (res.confirm) {
              shareBackupFile(result.physicalPath)
            }
          },
        })
  }
}

const confirmImport = (text: string) => {
  let data: any
  try {
    data = JSON.parse(text)
  } catch (e) {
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
        await load()
        uni.showToast({ title: '导入成功', icon: 'success' })
      } catch (e) {
        console.error('import backup error:', e)
        uni.showToast({ title: '备份内容无效', icon: 'none' })
      }
    },
  })
}

const importFromClipboard = () => {
  uni.getClipboardData({
    success: (res) => {
      const text = String(res.data || '').trim()
      if (!text) {
        uni.showToast({ title: '剪贴板为空', icon: 'none' })
        return
      }
      confirmImport(text)
    },
    fail: () => {
      uni.showToast({ title: '读取剪贴板失败', icon: 'none' })
    },
  })
}

const onImport = async () => {
  if (!canUseFileBackup()) {
    importFromClipboard()
    return
  }

  uni.showLoading({ title: '读取备份列表', mask: true })
  try {
    const files = await listBackupFiles()
    uni.hideLoading()
    if (!files.length) {
      uni.showModal({
        title: '没有找到备份文件',
        content: '请把备份 JSON 放到手机的“文档/willpower”或“下载/willpower”目录后重试。也可以直接从剪贴板导入。',
        confirmText: '剪贴板导入',
        success: (res) => {
          if (res.confirm) importFromClipboard()
        },
      })
      return
    }
    const list = files.slice(0, 6)
    const itemList = [...list.map((item) => item.name), '从剪贴板导入']
    uni.showActionSheet({
      itemList,
      success: async (res) => {
        if (res.tapIndex === itemList.length - 1) {
          importFromClipboard()
          return
        }
        const target = list[res.tapIndex]
        uni.showLoading({ title: '正在读取', mask: true })
        try {
          const text = await readBackupFile(target.entry)
          uni.hideLoading()
          confirmImport(text)
        } catch (e) {
          uni.hideLoading()
          console.error('read backup file error:', e)
          uni.showToast({ title: '读取备份失败', icon: 'none' })
        }
      },
    })
  } catch (e) {
    uni.hideLoading()
    console.error('list backup files error:', e)
    uni.showToast({ title: '读取备份失败', icon: 'none' })
  }
}

// ========== Gitee 仓库云端备份 ==========

const onBindRepo = () => {
  // 第一步：输入 token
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
        // 第二步：输入仓库名（owner 从 /user 接口自动拿到）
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

  // 用户选文件（只有 1 个就直接用）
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

  // 查这个文件的 commit 历史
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

  const doDownload = (commitSha?: string, label?: string) => {
    uni.showLoading({ title: '下载备份', mask: true })
    const p = commitSha
      ? fetchRepoContentAtCommitForPath(commitSha, filePath)
      : fetchRepoFile(filePath)
    p.then((text) => {
      uni.hideLoading()
      confirmImport(text, label || '最新版')
    }).catch((e: any) => {
      uni.hideLoading()
      uni.showModal({ title: '下载失败', content: String(e?.message || e), showCancel: false })
    })
  }

  // 只有 1 条 commit 或没 commit 记录，直接读最新文件
  if (commits.length <= 1) {
    doDownload(undefined, commits[0]?.updatedAt)
    return
  }

  // 多条 commit，让用户选历史版本
  const list = commits.slice(0, 6)
  const itemList = list.map((c) => c.updatedAt)
  uni.showActionSheet({
    itemList: ['最新版（当前文件）', ...itemList],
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

/** 从任意文件的历史 commit 读取内容 */
const fetchRepoContentAtCommitForPath = async (commitSha: string, filePath: string): Promise<string> => {
  const { token, owner, repo } = getRepoConfig()
  const res = await new Promise<any>((resolve) => {
    uni.request({
      url: `https://gitee.com/api/v5/repos/${owner}/${repo}/raw/${commitSha}/${encodeURIComponent(filePath)}?access_token=${token}`,
      method: 'GET',
      success: (r) => resolve(r),
      fail: (r) => resolve({ statusCode: 0, data: '', errMsg: r.errMsg }),
    })
  })
  if (res.statusCode !== 200) throw new Error('读取历史版本失败')
  return typeof res.data === 'string' ? res.data : String(res.data || '')
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 0 $commonPadding 180rpx;
  background: #f5f6f8;
  box-sizing: border-box;
}

.header {
  padding: 48rpx 8rpx 28rpx;

  &__title {
    font-size: 48rpx;
    font-weight: 700;
    color: #1f2329;
    letter-spacing: 2rpx;
  }

  &__sub {
    margin-top: 10rpx;
    font-size: 24rpx;
    color: #9aa0a6;
  }
}

.overview {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-bottom: 8rpx;
}

.stat-card {
  width: calc(50% - 8rpx);
  margin-bottom: 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 28rpx 0;
  background: #ffffff;
  border-radius: 24rpx;
  box-shadow: 0 8rpx 24rpx rgba(17, 24, 39, 0.04);

  &__value {
    font-size: 44rpx;
    font-weight: 700;
    color: $theme-color;
  }

  &__label {
    margin-top: 8rpx;
    font-size: 22rpx;
    color: #9aa0a6;
  }
}

.card {
  margin-bottom: 24rpx;
  padding: 28rpx 24rpx;
  background: #ffffff;
  border-radius: 24rpx;
  box-shadow: 0 8rpx 24rpx rgba(17, 24, 39, 0.04);

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24rpx;
  }

  &__title {
    font-size: 30rpx;
    font-weight: 600;
    color: #1f2329;
  }

  &__tip {
    font-size: 22rpx;
    color: #c0c4cc;
  }
}

.month-switch {
  display: flex;
  align-items: center;

  &__btn {
    width: 48rpx;
    height: 48rpx;
    line-height: 44rpx;
    text-align: center;
    border-radius: 50%;
    background: #f5f6f8;
    color: #666666;
    font-size: 30rpx;
  }

  &__text {
    margin: 0 16rpx;
    font-size: 24rpx;
    color: #666666;
  }
}

.icon {
  margin-right: 10rpx;
  font-size: 32rpx;
}

.count-item {
  & + & {
    margin-top: 24rpx;
  }

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12rpx;
  }

  &__name {
    display: flex;
    align-items: center;
    font-size: 26rpx;
    color: #333333;
  }

  &__value {
    font-size: 24rpx;
    color: #9aa0a6;
  }

  &__track {
    height: 16rpx;
    border-radius: 999rpx;
    background: #f1f3f6;
    overflow: hidden;
  }

  &__fill {
    height: 100%;
    border-radius: 999rpx;
    transition: width 0.3s ease;
  }
}

.streak-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 0;

  & + & {
    border-top: 1rpx solid #f1f5f9;
  }

  &__name {
    display: flex;
    align-items: center;
    font-size: 26rpx;
    color: #333333;
  }

  &__nums {
    display: flex;
  }

  &__num {
    display: flex;
    align-items: baseline;
    margin-left: 32rpx;
  }

  &__value {
    font-size: 32rpx;
    font-weight: 700;
    color: #1f2329;
  }

  &__unit {
    margin-left: 6rpx;
    font-size: 20rpx;
    color: #9aa0a6;
  }
}

.weekday-chart {
  display: flex;
  align-items: flex-end;
  height: 170rpx;

  &__col {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
  }

  &__value {
    height: 28rpx;
    font-size: 20rpx;
    color: #9aa0a6;
  }

  &__bar-wrap {
    height: 120rpx;
    display: flex;
    align-items: flex-end;
  }

  &__bar {
    width: 14rpx;
    border-radius: 999rpx;
    transition: height 0.3s ease;
  }

  &__label {
    margin-top: 8rpx;
    font-size: 20rpx;
    color: #9aa0a6;
  }
}

.chart {
  display: flex;
  align-items: flex-end;
  height: 180rpx;

  &__col {
    flex: 1;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    height: 100%;
  }

  &__bar {
    width: 10rpx;
    border-radius: 999rpx;
    transition: height 0.3s ease;
  }

  &__labels {
    display: flex;
    justify-content: space-between;
    margin-top: 12rpx;
    font-size: 20rpx;
    color: #c0c4cc;
  }
}

.notes-entry {
  padding-bottom: 16rpx;
}

.backup {
  &__section {
    padding-top: 24rpx;

    & + & {
      margin-top: 24rpx;
      padding-top: 28rpx;
      border-top: 1rpx solid #f1f5f9;
    }
  }

  &__section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12rpx;
  }

  &__section-title {
    font-size: 24rpx;
    font-weight: 600;
    color: #333;
  }

  &__bind-tag {
    font-size: 20rpx;
    color: #f39c12;
    background: #fef5e7;
    padding: 4rpx 14rpx;
    border-radius: 20rpx;

    &--on {
      color: #27ae60;
      background: #eafaf1;
    }
  }

  &__actions {
    display: flex;
    margin-top: 8rpx;
  }

  &__btn {
    flex: 1;
    height: 76rpx;
    line-height: 76rpx;
    text-align: center;
    border-radius: 38rpx;
    background: $theme-color;
    color: #ffffff;
    font-size: 26rpx;
    font-weight: 600;

    &--ghost {
      margin-left: 16rpx;
      background: #f2f3f7;
      color: #555555;
    }

    &--full {
      width: 100%;
      flex: none;
      background: #ff6633; // Gitee 橙
      color: #ffffff;
    }
  }

  &__hint {
    margin-top: 16rpx;
    font-size: 22rpx;
    line-height: 34rpx;
    color: #9aa0a6;
  }

  &__unbind {
    margin-top: 16rpx;
    font-size: 22rpx;
    color: #e74c3c;
    text-align: center;
  }
}

.note-preview {
  &__item {
    padding: 18rpx 0;

    & + & {
      border-top: 1rpx solid #f1f5f9;
    }
  }

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__date {
    font-size: 22rpx;
    color: #9aa0a6;
  }

  &__checked {
    font-size: 22rpx;
    font-weight: 700;
    color: #10ac84;
  }

  &__text {
    display: block;
    margin-top: 8rpx;
    font-size: 26rpx;
    line-height: 38rpx;
    color: #333333;
  }
}
</style>
