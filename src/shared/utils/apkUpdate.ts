import manifest from '@/manifest.json'
import { fetchRepoFile, getRepoConfig, hasRepoBound } from './repoBackup'

/**
 * APK 整包更新：从绑定的 Gitee 仓库读取 apk/latest.json 判断是否有新版本，
 * 再按其中的 apkPath 下载 APK 并调起系统安装。
 */
const APK_INFO_PATH = 'apk/latest.json'
const BRANCH = 'master'

/**
 * 当前实际安装的 APK 版本。
 * wgt 包里的 manifest 会跟随最新代码变成新版本号，但原生 APK 可能还是旧版，
 * 因此 App 端优先读 plus.runtime 的原生版本信息，避免 wgt 更新后误判 APK 已是最新。
 */
export const getLocalApkVersionName = () => {
  const runtime = (globalThis as any).plus?.runtime
  if (runtime?.version) return String(runtime.version)
  return String((manifest as any).versionName || '')
}

export const getLocalApkVersionCode = () => {
  const runtime = (globalThis as any).plus?.runtime
  const code = Number(runtime?.versionCode || 0)
  if (code > 0) return code
  return Number((manifest as any).versionCode || 0)
}

export interface ApkUpdateInfo {
  versionName?: string
  versionCode?: number | string
  apkPath?: string
  apkDesc?: string
  size?: number
  updatedAt?: string
}

export interface ApkCheckResult {
  hasUpdate: boolean
  info: ApkUpdateInfo | null
}

/** 比较点分版本号（如 1.0.2 与 1.0.10），a > b 返回 1 */
const compareVersionName = (a: string, b: string) => {
  const pa = a.split('.').map((n) => Number(n) || 0)
  const pb = b.split('.').map((n) => Number(n) || 0)
  const len = Math.max(pa.length, pb.length)
  for (let i = 0; i < len; i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0)
    if (diff) return diff > 0 ? 1 : -1
  }
  return 0
}

export const isNewerApk = (info: ApkUpdateInfo) => {
  const serverCode = Number(info.versionCode || 0)
  const localCode = getLocalApkVersionCode()
  if (serverCode > 0 && localCode > 0) {
    return serverCode > localCode
  }
  return compareVersionName(String(info.versionName || ''), getLocalApkVersionName()) > 0
}

/** Gitee API 原始文件下载地址（私有仓库需要 access_token）
 * 注意：Gitee raw 接口对 APK 路径必须把整段 repoPath 编码为 %2F，
 * 保留斜杠会返回 404 Not Found Project，导致点击更新后下载瞬间失败。
 */
export const buildApkDownloadUrl = (repoPath: string) => {
  const { token, owner, repo } = getRepoConfig()
  const encodedPath = encodeURIComponent(repoPath)
  return `https://gitee.com/api/v5/repos/${owner}/${repo}/raw/${encodedPath}?ref=${BRANCH}&access_token=${encodeURIComponent(token)}`
}

/** 读取 Gitee 仓库里的 apk/latest.json；还没发布过 APK 时返回 null */
export const fetchLatestApkInfo = async (): Promise<ApkUpdateInfo | null> => {
  if (!hasRepoBound()) throw new Error('请先在备份中绑定 Gitee 仓库')
  let text: string
  try {
    text = await fetchRepoFile(APK_INFO_PATH)
  } catch (e: any) {
    if (/不存在/.test(String(e?.message || e || ''))) return null
    throw e
  }
  let info: any = text
  if (typeof text === 'string') {
    try {
      info = JSON.parse(text)
    } catch (e) {
      throw new Error('APK 版本信息格式错误')
    }
  }
  if (!info || typeof info !== 'object') return null
  return info as ApkUpdateInfo
}

/** 检查 APK 更新：网络/配置异常会抛错，由调用方提示 */
export const checkApkUpdate = async (): Promise<ApkCheckResult> => {
  const info = await fetchLatestApkInfo()
  if (!info) return { hasUpdate: false, info: null }
  if (!info.apkPath) throw new Error('APK 版本信息缺少下载地址')
  return { hasUpdate: isNewerApk(info), info }
}
