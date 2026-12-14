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

/** App 端：把备份写入公共文档/下载目录，返回可读路径 */
export const saveBackupFile = async (json: string, fileName: string) => {
  let lastError: any
  for (const alias of DIR_ALIASES) {
    try {
      await saveToDir(alias, fileName, json)
      uni.setStorageSync('willpower_backup_dir', alias)
      return { alias, path: `${dirLabel(alias)}/willpower/${fileName}` }
    } catch (e) {
      lastError = e
    }
  }
  throw lastError || new Error('SAVE_FAILED')
}

const dirLabel = (alias: string) => {
  if (alias === '_documents') return '文档'
  if (alias === '_downloads') return '下载'
  return alias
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
        return files.map((entry: any) => ({ name: entry.name, alias, entry }))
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
