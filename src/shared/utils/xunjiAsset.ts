/**
 * 训记动作动图资源：远端（Gitee 仓库）按需拉取 + App 本地缓存
 *
 * 资源放在云端备份仓库的 xunji-assets 目录下，和备份 JSON 同一个仓库。
 * 设计要点：
 * 1. 全部资源约 45MB，不能内置进包体，也不适合整包下载
 * 2. 按单个文件懒加载，用户看到哪个动作才下哪一个
 * 3. 版本号变化时整体清空缓存，避免旧图残留
 * 4. 网络失败只影响当前文件，界面先显示远端地址兜底
 */

import { getRepoConfig } from './repoBackup'

const getPlus = () => (globalThis as any).plus

/** 仓库没绑定时回退到默认值 */
const DEFAULT_OWNER = 'ym-wei'
const DEFAULT_REPO = 'willpower'
/** 资源在仓库中的目录 */
const ASSET_DIR = 'xunji-assets'
const BRANCH = 'master'

const VERSION_KEY = 'wp_xunji_assets_version'
const CACHE_DIR = 'xunji'

export interface AssetManifest {
  version: string
  generatedAt?: string
  count?: number
  totalBytes?: number
  groups?: Record<string, number>
  /** 相对路径 -> 字节数 */
  files?: Record<string, number>
}

export const canCacheAsset = () => !!getPlus()?.io

/** 仓库是私有的，没绑定 token 就拉不到资源 */
export const hasAssetAccess = () => !!getRepoConfig().token

/**
 * 远端地址，rel 形如 movegif/xxx.webp
 * 私有仓库必须带 token，走官方 raw 接口；未绑定时退化为公开 raw 直链
 */
export const remoteAssetUrl = (rel: string) => {
  const { owner, repo, token } = getRepoConfig()
  const path = `${ASSET_DIR}/${rel.replace(/^\/+/, '')}`
  const o = owner || DEFAULT_OWNER
  const r = repo || DEFAULT_REPO
  if (token) {
    return `https://gitee.com/api/v5/repos/${o}/${r}/raw/${path}?access_token=${encodeURIComponent(token)}`
  }
  return `https://gitee.com/${o}/${r}/raw/${BRANCH}/${path}`
}

/** 缓存文件名把目录层级压平，省去逐级建目录 */
const cacheName = (rel: string) => rel.replace(/^\/+/, '').replace(/\//g, '__')

const localAssetPath = (name: string) => {
  const rel = `_doc/${CACHE_DIR}/${name}`
  try {
    return getPlus().io.convertLocalFileSystemURL(rel)
  } catch {
    return rel
  }
}

let cachedNames = new Set<string>()
let scanTask: Promise<Set<string>> | null = null

const cacheDir = () =>
  new Promise<any>((resolve, reject) => {
    getPlus().io.resolveLocalFileSystemURL(
      '_doc/',
      (root: any) => {
        root.getDirectory(CACHE_DIR, { create: true }, resolve, reject)
      },
      reject
    )
  })

/** 扫描已缓存的文件名，只需在启动时做一次 */
export const scanCachedAssets = () => {
  if (scanTask) return scanTask
  scanTask = (async () => {
    if (!canCacheAsset()) return cachedNames
    try {
      const dir = await cacheDir()
      const entries: any[] = await new Promise((resolve, reject) => {
        dir.createReader().readEntries(resolve, reject)
      })
      cachedNames = new Set(entries.filter((entry: any) => entry.isFile).map((entry: any) => entry.name))
    } catch {
      // 首次启动还没有缓存目录
    }
    return cachedNames
  })()
  return scanTask
}

export const hasCachedAsset = (rel: string) => cachedNames.has(cacheName(rel))

export interface AssetCacheStats {
  /** 已缓存文件数 */
  count: number
  /** 已缓存文件总大小（字节） */
  totalBytes: number
}

/** 统计本机已缓存的动图数量与总大小，供设置页「缓存占用」展示 */
export const getAssetCacheStats = async (): Promise<AssetCacheStats> => {
  if (!canCacheAsset()) return { count: 0, totalBytes: 0 }
  try {
    const dir = await cacheDir()
    const entries: any[] = await new Promise((resolve, reject) => {
      dir.createReader().readEntries(resolve, reject)
    })
    const files = entries.filter((entry: any) => entry.isFile)
    let totalBytes = 0
    for (const file of files) {
      try {
        const meta: any = await new Promise((resolve, reject) => file.getMetadata(resolve, reject))
        totalBytes += Number(meta?.size || 0)
      } catch {
        // 单个文件元数据读取失败不阻断整体统计
      }
    }
    return { count: files.length, totalBytes }
  } catch {
    return { count: 0, totalBytes: 0 }
  }
}

/**
 * 该资源是否已可安全展示：
 * - App 端：只有已下载缓存到本地才返回 true，避免 <image> 主动加载远端图造成请求风暴
 * - H5 / 非 App：没有本地缓存能力，直接返回 true（走远端地址兜底）
 */
export const isAssetReady = (rel: string) => {
  if (!canCacheAsset()) return true
  return cachedNames.has(cacheName(rel))
}

/** 可直接给 <image> 用的地址：命中缓存用本地文件，否则先用远端地址兜底 */
export const assetSrc = (rel: string) => {
  if (!canCacheAsset()) return remoteAssetUrl(rel)
  const name = cacheName(rel)
  return cachedNames.has(name) ? localAssetPath(name) : remoteAssetUrl(rel)
}

const downloadToTemp = (url: string) =>
  new Promise<string>((resolve, reject) => {
    uni.downloadFile({
      url,
      success: (res) => {
        if (res.statusCode === 200 && res.tempFilePath) resolve(res.tempFilePath)
        else reject(new Error(`HTTP ${res.statusCode}`))
      },
      fail: reject,
    })
  })

const saveToCache = (name: string, tempPath: string) =>
  new Promise<string>((resolve, reject) => {
    getPlus().io.resolveLocalFileSystemURL(
      tempPath,
      (srcEntry: any) => {
        cacheDir().then((dir: any) => {
          const copy = () => srcEntry.copyTo(dir, name, () => resolve(localAssetPath(name)), reject)
          // 目标已存在时 copyTo 会失败，先删掉再复制
          dir.getFile(name, { create: false }, (old: any) => old.remove(copy, copy), copy)
        }, reject)
      },
      reject
    )
  })

const inflight = new Map<string, Promise<string>>()

/** 确保某个资源已缓存到本地，返回可用路径 */
export const ensureAsset = (rel: string) => {
  if (!canCacheAsset()) return Promise.resolve(remoteAssetUrl(rel))
  const name = cacheName(rel)
  if (cachedNames.has(name)) return Promise.resolve(localAssetPath(name))
  const running = inflight.get(name)
  if (running) return running
  const task = (async () => {
    const tempPath = await downloadToTemp(remoteAssetUrl(rel))
    const path = await saveToCache(name, tempPath)
    cachedNames.add(name)
    return path
  })().finally(() => {
    inflight.delete(name)
  })
  inflight.set(name, task)
  return task
}

/** 批量预取（例如用户进入某个部位时），单文件失败不影响其他 */
export const prefetchAssets = async (rels: string[], concurrency = 3) => {
  const queue = rels.filter((rel) => !cachedNames.has(cacheName(rel)))
  const run = async () => {
    for (;;) {
      const rel = queue.shift()
      if (!rel) return
      try {
        await ensureAsset(rel)
      } catch {
        // 忽略单个失败，等下次真正展示时再重试
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, run))
}

export const fetchAssetManifest = () =>
  new Promise<AssetManifest>((resolve, reject) => {
    uni.request({
      url: remoteAssetUrl('manifest.json'),
      timeout: 8000,
      success: (res) => {
        const data = res.data as AssetManifest
        if (res.statusCode === 200 && data?.version) resolve(data)
        else reject(new Error(`MANIFEST_${res.statusCode}`))
      },
      fail: reject,
    })
  })

const clearCache = () =>
  new Promise<void>((resolve) => {
    if (!canCacheAsset()) {
      resolve()
      return
    }
    const done = () => {
      cachedNames = new Set()
      scanTask = null
      resolve()
    }
    getPlus().io.resolveLocalFileSystemURL(
      '_doc/',
      (root: any) => {
        root.getDirectory(CACHE_DIR, { create: false }, (dir: any) => dir.removeRecursively(done, done), done)
      },
      done
    )
  })

/**
 * 启动时对照远端 manifest 检查资源版本
 * 版本变化则清空旧缓存；返回是否发生了清理
 */
export const syncAssetVersion = async () => {
  if (!canCacheAsset()) return false
  try {
    const manifest = await fetchAssetManifest()
    const localVersion = String(uni.getStorageSync(VERSION_KEY) || '')
    const changed = !!localVersion && localVersion !== manifest.version
    if (changed) await clearCache()
    uni.setStorageSync(VERSION_KEY, manifest.version)
    await scanCachedAssets()
    return changed
  } catch {
    // 网络不可用时继续用本地已有缓存
    await scanCachedAssets()
    return false
  }
}
