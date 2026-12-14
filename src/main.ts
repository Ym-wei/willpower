import { createSSRApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

// 判断更新小程序
// #ifdef  MP-WEIXIN
// import './utils/mtj-wx-sdk.js'
const updateManager = uni.getUpdateManager()
updateManager.onCheckForUpdate(function (res) {
  // 请求完新版本信息的回调
})
updateManager.onUpdateReady(function (res) {
  uni.showModal({
    title: '更新提示',
    content: '新版本已经准备好，是否重启应用？',
    success(res) {
      if (res.confirm) {
        // 新的版本已经下载好，调用 applyUpdate 应用新版本并重启
        updateManager.applyUpdate()
      }
    },
  })
})
updateManager.onUpdateFailed(function (res) {
  // 新的版本下载失败
})
// #endif

export function createApp() {
  const pinia = createPinia()
  const app = createSSRApp(App).use(pinia)
  return {
    app,
  }
}
