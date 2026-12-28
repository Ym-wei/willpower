/**
 * 动作素材统一解析：官方 key 精确映射优先，旧的人工/模糊映射只作为页面层兜底。
 */
import { OFFICIAL_MEDIA, type OfficialMediaItem } from '../constant/officialMedia'
import { assetSrc } from './xunjiAsset'

export type ExerciseMediaKind = 'official-webp' | 'official-gif' | 'video' | 'none'

export interface ExerciseMedia {
  /** 可直接给 <image> 的地址；视频-only 时为空 */
  image: string
  /** 官方演示视频地址 */
  video: string
  /** 需要走 Gitee/本地缓存的 xunji-assets 文件名 */
  asset: string
  kind: ExerciseMediaKind
  hasVisual: boolean
}

export const getOfficialMedia = (key?: string): OfficialMediaItem | undefined => (key ? OFFICIAL_MEDIA[key] : undefined)

export const getExerciseMedia = (key?: string): ExerciseMedia => {
  const official = getOfficialMedia(key)
  const video = official?.mp4 || ''

  // 卡片缩略图优先用训记官方公开 CDN gif（与训记 App 内卡片同源、无需 Gitee token）
  if (official?.gif) {
    return {
      image: official.gif,
      video,
      asset: '',
      kind: 'official-gif',
      hasVisual: true,
    }
  }

  if (official?.webp) {
    return {
      image: assetSrc(official.webp),
      video,
      asset: official.webp,
      kind: 'official-webp',
      hasVisual: true,
    }
  }

  if (video) {
    return { image: '', video, asset: '', kind: 'video', hasVisual: true }
  }

  return { image: '', video: '', asset: '', kind: 'none', hasVisual: false }
}
