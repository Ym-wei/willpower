<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'
import { initAddToHome } from '@/shared/utils/addToHome'
import { checkAppUpdate } from '@/shared/utils/wgtUpdate'
import { initTheme } from '@/shared/theme'

onLaunch(() => {
  // 应用用户保存的主题配置（写入 CSS 变量，全局换肤）
  initTheme()
  // H5：提前捕获浏览器的安装事件，供「我的」页面的添加到主屏幕提示使用
  initAddToHome()
  // App：启动时检查整包 / wgt 资源更新
  checkAppUpdate()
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

view {
  box-sizing: border-box;
}
</style>
