/**
 * 受限权限（仅抄电表）下的数据自动同步
 *
 * 进入应用时如果当前角色为「仅抄电表」，且已绑定 Gitee 云端备份，
 * 自动拉取云端最新备份并更新本地数据。
 * 同步前先校验版本号：云端版本不高于本地已同步版本时不再导入。
 */
import { exportMeterBackup, getSyncedDataVersion, importBackup, setSyncedDataVersion } from '@/shared/db'
import { roleRef } from '@/shared/permission'
import {
  DATA_FILE_PATH,
  METER_FILE_PATH,
  exportToRepo,
  fetchRepoFile,
  hasRepoBound,
  listRepoRoot,
} from '@/shared/utils/repoBackup'

let syncing = false

const SHA_KEY = 'wp_synced_backup_sha'

const getSyncedSha = (): string => {
  try {
    return String(uni.getStorageSync(SHA_KEY) || '')
  } catch (e) {
    return ''
  }
}

const setSyncedSha = (sha: string) => {
  try {
    uni.setStorageSync(SHA_KEY, sha || '')
  } catch (e) {
    // 忽略
  }
}

const toast = (title: string) => {
  try {
    uni.showToast({ title, icon: 'none' })
  } catch (e) {
    // 忽略不支持的环境
  }
}

/** 云端备份的数据版本号（兼容旧备份：无 dataVersion 时取 version） */
const readCloudVersion = (text: string): number | null => {
  try {
    const data = JSON.parse(text)
    if (!data || typeof data !== 'object') return null
    const version = Number(data.dataVersion ?? data.version)
    return Number.isFinite(version) ? version : null
  } catch (e) {
    return null
  }
}

/** 抄表记录新增/删除后自动备份抄表数据（只上传 willpower-meter.json，静默失败不打扰） */
export const autoBackupMeter = async () => {
  if (!hasRepoBound()) return
  try {
    const data = await exportMeterBackup()
    await exportToRepo(JSON.stringify(data), METER_FILE_PATH)
  } catch (e) {
    console.error('autoBackupMeter error:', e)
  }
}

/** 拉取云端最新备份并更新本地数据；仅在角色为 meter 且已绑定仓库时执行 */
export const autoSyncMeterData = async (): Promise<boolean> => {
  if (roleRef.value !== 'meter') return false
  if (!hasRepoBound()) return false
  if (syncing) return false
  syncing = true
  try {
    const files = await listRepoRoot()
    if (!files.length) return false
    // 仅抄表角色：优先只拉取抄表专用备份，其次主备份，最后取最新一份
    const latest =
      files.find((f) => f.name === METER_FILE_PATH || f.path === METER_FILE_PATH) ||
      files.find((f) => f.name === DATA_FILE_PATH || f.path === DATA_FILE_PATH) ||
      files[0]
    if (latest.sha && latest.sha === getSyncedSha()) return false

    const text = await fetchRepoFile(latest.path)
    const cloudVersion = readCloudVersion(text)
    if (cloudVersion === null) {
      toast('云端备份格式无效')
      return false
    }

    // 版本号校验：云端版本不大于本地已同步版本，说明已是最新，无需同步
    const localVersion = getSyncedDataVersion()
    if (cloudVersion <= localVersion) {
      setSyncedSha(latest.sha || latest.path)
      return false
    }

    await importBackup(text)
    setSyncedDataVersion(cloudVersion)
    setSyncedSha(latest.sha || latest.path)
    toast('数据已自动同步')
    return true
  } catch (e: any) {
    console.error('autoSyncMeterData error:', e)
    toast('数据同步失败，请稍后重试')
    return false
  } finally {
    syncing = false
  }
}
