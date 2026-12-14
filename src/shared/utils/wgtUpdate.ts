import manifest from '@/manifest.json'
import { downloadVersion, toast } from './function'

/**
 * 版本检查接口。上线时把 SIT 地址换成正式环境地址。
 * appId 需要与后端登记的 App 标识保持一致，未登记时接口返回空数据，会静默跳过。
 */
const VERSION_API = 'https://v3.izhongpei.com/ierp/api/sysVersionNotice/getLastVersionNotice'
const APP_ID = 'will'

interface VersionInfo {
  versionName?: string
  versionUrl?: string
  versionDesc?: string
  wgtName?: string | number
  wgtUrl?: string
  wgtDesc?: string
}

const localVersionName = (manifest as any).versionName || ''
const localWgtVersion = Number((manifest as any).wgtVersion || 0)

const isIos = () => (globalThis as any).plus?.os?.name === 'iOS'

/** 整包更新：服务端 versionName 与本地不一致时，下载 APK 安装 */
const installApk = (info: VersionInfo) => {
  if (!info.versionUrl) return
  uni.showModal({
    title: `发现新版本 ${info.versionName || ''}`,
    content: info.versionDesc || '是否下载安装最新版本？',
    confirmText: '下载',
    success: (res) => {
      if (res.confirm) downloadVersion(info.versionUrl as string)
    },
  })
}

/** wgt 资源更新：下载 wgt 后静默安装并重启 */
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

const handleWgt = (info: VersionInfo) => {
  const serverWgtVersion = Number(info.wgtName || 0)
  if (!info.wgtUrl || !serverWgtVersion || serverWgtVersion <= localWgtVersion) return
  uni.showModal({
    title: '发现新版本内容',
    content: info.wgtDesc ? `${info.wgtDesc}\n\n是否立即更新？` : '检测到新的版本内容，是否立即更新？',
    showCancel: true,
    confirmText: '立即更新',
    cancelText: '稍后',
    success: (res) => {
      if (res.confirm) installWgt(info.wgtUrl as string)
    },
  })
}

/** App 启动时检查更新：版本号不同走整包更新，相同则比较 wgt 版本 */
export const checkAppUpdate = () => {
  // #ifdef APP-PLUS
  uni.request({
    url: `${VERSION_API}?appId=${APP_ID}`,
    method: 'GET',
    timeout: 8000,
    success: (res) => {
      let body: any = res.data
      if (typeof body === 'string') {
        try {
          body = JSON.parse(body)
        } catch (e) {
          return
        }
      }
      if (res.statusCode !== 200 || body?.code !== 200 || !body?.data) return
      const info: VersionInfo = body.data
      if (info.versionName && info.versionName !== localVersionName) {
        if (!isIos()) installApk(info)
        return
      }
      handleWgt(info)
    },
    fail: (e) => {
      console.warn('检查更新失败', e)
    },
  })
  // #endif
}
