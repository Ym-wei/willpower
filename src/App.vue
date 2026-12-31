<script setup lang="ts">
import { onLaunch, onShow } from '@dcloudio/uni-app'
import { watch } from 'vue'
import { initAddToHome } from '@/shared/utils/addToHome'
import { checkAppUpdate } from '@/shared/utils/wgtUpdate'
import { initTheme, checkAutoThemeSwitch } from '@/shared/theme'
import { initPermission, roleRef } from '@/shared/permission'
import { autoSyncMeterData } from '@/shared/utils/meterSync'
import { syncAssetVersion } from '@/shared/utils/xunjiAsset'

onLaunch(() => {
  // 应用用户保存的主题配置（写入 CSS 变量，全局换肤）
  initTheme()
  // 初始化会话级访问权限并安装路由拦截
  initPermission()
  // H5：提前捕获浏览器的安装事件，供「我的」页面的添加到主屏幕提示使用
  initAddToHome()
  // App：启动时检查 wgt 资源更新（APK 整包更新在设置页手动检查）
  checkAppUpdate()
  // App：核对云端动作动图版本，版本变了就清掉旧缓存，重新按需下载
  syncAssetVersion()
  // 清理已下线的旧版「动作配图」人工绑定数据
  uni.removeStorageSync('wp_fit_map')
})

// 受限权限（仅抄电表）进入应用时自动同步云端数据
onShow(() => {
  // 应用回到前台时检查一次自动切换主题
  checkAutoThemeSwitch()
  autoSyncMeterData()
})

watch(roleRef, (role) => {
  if (role === 'meter') autoSyncMeterData()
})
</script>
<style lang="scss">
@import '@/static/font/iconfont.css';

.dot {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.full-size {
  width: 100%;
  height: 100%;
}

.full-w {
  width: 100% !important;
}

.bold {
  font-weight: bold;
}

.mr-10 {
  margin-right: 10rpx;
}

.ml-10 {
  margin-left: 10rpx;
}

.sfixed {
  position: sticky;
  top: 0;
  z-index: 999;
  flex: 1;
  background-color: $color-surface;
}

.flex-root {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

/* common-nav-bar 通用 slot 样式（渐变导航栏，白色文字 + 半透明白胶囊） */
.nav-bar-actions {
  display: flex;
  align-items: center;
  gap: 12rpx;

  &__item {
    height: 52rpx;
    line-height: 52rpx;
    padding: 0 $commonPadding;
    font-size: 24rpx;
    font-weight: 500;
    color: #ffffff;
    background: rgba(255, 255, 255, 0.2);
    border: 1rpx solid rgba(255, 255, 255, 0.35);
    border-radius: 26rpx;
  }
}

.nav-bar-del {
  height: 52rpx;
  line-height: 52rpx;
  padding: 0 $commonPadding;
  font-size: 24rpx;
  font-weight: 500;
  color: #ffffff;
  background: rgba(255, 255, 255, 0.2);
  border: 1rpx solid rgba(255, 255, 255, 0.35);
  border-radius: 26rpx;
}

.nav-bar-title-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1.3;

  &__title {
    font-size: 32rpx;
    font-weight: bold;
    color: #ffffff;
  }

  &__sub {
    font-size: 22rpx;
    color: rgba(255, 255, 255, 0.8);
    margin-top: 2rpx;
  }
}

view {
  box-sizing: border-box;
}
</style>
