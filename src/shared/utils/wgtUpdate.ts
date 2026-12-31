import manifest from '@/manifest.json'
import { fetchRepoFile, getRepoConfig, hasRepoBound } from './repoBackup'

/**
 * wgt 资源更新：直接从绑定的 Gitee 仓库读取 wgt/latest.json 判断版本，
 * 再下载对应 wgt 并静默安装重启。
 */
const UPDATE_INFO_PATH = 'wgt/latest.json'
const BRANCH = 'master'
const localWgtVersion = Number((manifest as any).wgtVersion || 0)

interface WgtUpdateInfo {
  versionName?: string
  wgtVersion?: number | string
  wgtPath?: string
  wgtDesc?: string
}

const toast = (title: string) => {
  try {
    uni.showToast({ title, icon: 'none' })
  } catch (e) {
    // 忽略不支持的环境
  }
}

/** Gitee API 原始文件下载地址（私有仓库需要 access_token；网页 raw 地址对私仓会 403） */
const buildDownloadUrl = (repoPath: string) => {
  const { token, owner, repo } = getRepoConfig()
  return `https://gitee.com/api/v5/repos/${owner}/${repo}/raw/${encodeURIComponent(repoPath)}?ref=${BRANCH}&access_token=${encodeURIComponent(token)}`
}

/** 下载 wgt 后静默安装并重启 */
const installWgt = (url: string) => {
  uni.showLoading({ title: '正在下载更新', mask: true })
  uni.downloadFile({
    url,
    success: (result) => {
      if (result.statusCode !== 200) {
        uni.hideLoading()
        toast('更新下载失败')
        return
      }
      ;(globalThis as any).plus.runtime.install(
        result.tempFilePath,
        { force: true },
        () => {
          uni.hideLoading()
          ;(globalThis as any).plus.runtime.restart()
        },
        (e: any) => {
          uni.hideLoading()
          console.error('wgt 安装失败', e)
          toast('更新安装失败')
        },
      )
    },
    fail: (e) => {
      uni.hideLoading()
      console.error('wgt 下载失败', e)
      toast('更新下载失败')
    },
  })
}

const handleUpdateInfo = (info: WgtUpdateInfo | null) => {
  if (!info) return
  const serverWgtVersion = Number(info.wgtVersion || 0)
  if (!info.wgtPath || !serverWgtVersion || serverWgtVersion <= localWgtVersion) return
  // 自动热更新：下载 → 安装 → 重启，全程不弹窗
  installWgt(buildDownloadUrl(String(info.wgtPath)))
}

/** App 启动时检查 wgt 更新：直接读取 Gitee 仓库里的更新信息 */
export const checkAppUpdate = () => {
  // #ifdef APP-PLUS
  if (!hasRepoBound()) return
  fetchRepoFile(UPDATE_INFO_PATH)
    .then((text) => {
      let info: any = text
      if (typeof text === 'string') {
        try {
          info = JSON.parse(text)
        } catch (e) {
          return
        }
      }
      handleUpdateInfo(info as WgtUpdateInfo)
    })
    .catch((e) => {
      console.warn('检查更新失败', e)
    })
  // #endif
}
