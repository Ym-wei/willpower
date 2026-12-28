/**
 * 动作素材统一解析：云端动图（Gitee 按需拉取 + 本地缓存）优先，官方 CDN gif 兜底，再退官方演示视频。
 */
import { OFFICIAL_MEDIA, type OfficialMediaItem } from '../constant/officialMedia'
import { MOVE_THUMB } from '../constant/moveThumb'
import { assetSrc, hasAssetAccess } from './xunjiAsset'

export interface ExerciseMedia {
  /** 可直接给 <image> 的地址；只有视频时为空 */
  image: string
  /** 官方演示视频地址 */
  video: string
  /** 需要走 Gitee/本地缓存的 xunji-assets 文件名 */
  asset: string
}

export const getOfficialMedia = (key?: string): OfficialMediaItem | undefined => (key ? OFFICIAL_MEDIA[key] : undefined)

/** 云端动图：首次看到时下载，缓存到 App 本地后离线可用 */
const cloudThumb = (rel: string, video: string): ExerciseMedia => ({
  image: assetSrc(rel),
  video,
  asset: rel,
})

export const getExerciseMedia = (key?: string): ExerciseMedia => {
  const official = getOfficialMedia(key)
  const video = official?.mp4 || ''
  const thumb = key ? MOVE_THUMB[key] : ''

  // 已绑定资源仓库：优先用自己的云端动图（覆盖 98% 动作），看过一次就缓存到本地
  if (thumb && hasAssetAccess()) return cloudThumb(thumb, video)

  // 没绑定时先用训记官方 CDN 动图，至少有图可看
  if (official?.gif) {
    return { image: official.gif, video, asset: '' }
  }

  // 没绑定也给出云端地址（公开仓库可直接看，私有仓库需要先绑定 token）
  if (thumb) return cloudThumb(thumb, video)

  // 没有任何图片素材时只保留官方演示视频
  return { image: '', video, asset: '' }
}