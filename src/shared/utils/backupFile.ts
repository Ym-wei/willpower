const DIR_ALIASES = ['_documents', '_downloads'] as const

const getPlus = () => (globalThis as any).plus

export const canUseFileBackup = () => !!getPlus()?.io

const resolveRoot = (alias: string) =>
  new Promise<any>((resolve, reject) => {
    getPlus().io.resolveLocalFileSystemURL(`${alias}/`, resolve, reject)
  })

const ensureDir = (alias: string) =>
  new Promise<any>((resolve, reject) => {
    resolveRoot(alias).then((root: any) => {
      root.getDirectory('willpower', { create: true }, resolve, reject)
    }, reject)
  })

const saveToDir = async (alias: string, fileName: string, json: string) => {
  const dir = await ensureDir(alias)
  const entry: any = await new Promise((resolve, reject) => {
    dir.getFile(fileName, { create: true }, resolve, reject)
  })
  await new Promise<void>((resolve, reject) => {
    entry.createWriter((writer: any) => {
      writer.onwrite = () => resolve()
      writer.onerror = () => reject(writer.error)
      writer.write(json)
    }, reject)
  })
  return entry
}

const dirLabel = (alias: string) => {
  if (alias === '_documents') return '文档'
  if (alias === '_downloads') return '下载'
  return alias
}

/** 把 plus.io entry 转成真实物理路径，如 /sdcard/Download/willpower/xxx.json */
const toPhysicalPath = (entry: any) => {
  try {
    return getPlus().io.convertLocalFileSystemURL(entry.toLocalURL())
  } catch {
    try {
      return entry.toNativeURL?.() || entry.toLocalURL?.() || entry.fullPath
    } catch {
      return entry.fullPath
    }
  }
}

/** App 端：把备份写入公共文档/下载目录，返回可读路径 + 物理路径 */
export const saveBackupFile = async (json: string, fileName: string) => {
  let lastError: any
  for (const alias of DIR_ALIASES) {
    try {
      const entry = await saveToDir(alias, fileName, json)
      uni.setStorageSync('willpower_backup_dir', alias)
      const physicalPath = toPhysicalPath(entry)
      return {
        alias,
        /** 用户可见的简短描述，如「下载/willpower/xxx.json」 */
        path: `${dirLabel(alias)}/willpower/${fileName}`,
        /** 真实物理路径，如 /sdcard/Download/willpower/xxx.json 或 /storage/emulated/0/Download/willpower/xxx.json */
        physicalPath,
        /** plus.io entry，后续 listBackupFiles / readBackupFile 复用 */
        entry,
      }
    } catch (e) {
      lastError = e
    }
  }
  throw lastError || new Error('SAVE_FAILED')
}

/** App 端：列出已存在的备份文件，按文件名倒序（文件名含时间戳） */
export const listBackupFiles = async () => {
  const stored = uni.getStorageSync('willpower_backup_dir')
  const aliases = Array.from(new Set([stored, ...DIR_ALIASES].filter(Boolean))) as string[]
  for (const alias of aliases) {
    try {
      const dir = await ensureDir(alias)
      const entries: any[] = await new Promise((resolve, reject) => {
        dir.createReader().readEntries(resolve, reject)
      })
      const files = entries
        .filter((entry: any) => entry.isFile && /\.json$/i.test(entry.name))
        .sort((a: any, b: any) => b.name.localeCompare(a.name))
      if (files.length) {
        return files.map((entry: any) => ({
          name: entry.name,
          alias,
          path: `${dirLabel(alias)}/willpower/${entry.name}`,
          physicalPath: toPhysicalPath(entry),
          entry,
        }))
      }
    } catch (e) {
      // 目录不存在时继续尝试下一个
    }
  }
  return []
}

/** App 端：读取备份文件内容 */
export const readBackupFile = (entry: any) =>
  new Promise<string>((resolve, reject) => {
    entry.file((file: any) => {
      const reader = new (getPlus().io.FileReader)()
      reader.onloadend = (e: any) => resolve(String(e?.target?.result || ''))
      reader.onerror = reject
      reader.readAsText(file, 'utf-8')
    }, reject)
  })

/** App 端：用系统"分享"把备份文件发到微信/QQ/邮件 */
export const shareBackupFile = (physicalPath: string) =>
  new Promise<void>((resolve) => {
    try {
      getPlus().runtime.openSystemFileChooser?.({
        type: 'share',
        filePath: physicalPath,
        fileMime: 'application/json',
        success: () => resolve(),
        fail: () => resolve(),
      })
    } catch {
      // 低版本用 Intent 方式
      try {
        const Intent = getPlus().android.importClass('android.content.Intent')
        const File = getPlus().android.importClass('java.io.File')
        const Uri = getPlus().android.importClass('android.net.Uri')
        const intent = new Intent(Intent.ACTION_SEND)
        intent.setType('application/json')
        const file = new File(physicalPath)
        const uri = Uri.fromFile(file)
        intent.putExtra(Intent.EXTRA_STREAM, uri)
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        getPlus().android.startActivity(Intent.createChooser(intent, '分享备份文件'))
      } catch {
        // 都不行就 showToast
        uni.showToast({ title: '当前系统不支持分享', icon: 'none' })
      }
      resolve()
    }
  })

/** H5：直接下载成 JSON 文件 */
export const downloadBackupFile = (json: string, fileName: string) => {
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
