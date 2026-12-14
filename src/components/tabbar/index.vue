<template>
  <view class="tabbar" :style="{ 'padding-bottom': paddingBottomHeight + 'rpx' }">
    <view
      v-for="(item, index) in tabBarList"
      :key="index"
      class="tabbar-item"
      :class="{ 'tabbar-item--active': getActive(item) }"
      @click="tabBarChange(item.path, index)"
    >
      <view v-if="item.icon" class="iconfont" :class="item.icon" />
      <view v-if="item.text" class="item-name">{{ item.text }}</view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed, effect, onBeforeMount, ref } from 'vue'
import { getStore, routeReLaunch, S_LOGIN_BASE_INFO, TAB_BAR_ACTIVE_INDEX } from '@/shared'

// 按登录端切换底部菜单
const tabBarList = ref([
  {
    text: '打卡',
    icon: 'icon-riqi',
    path: '/pages/index/index',
  },
  {
    text: '统计',
    icon: 'icon-tongji',
    path: '/pages/stats/index',
  },
])

// 管理端暂未恢复 user store / 购物车 store，这里用本地数据替代
const pageStore = {
  activeTabIndex: 0,
  setTabBarActive: (_index: number) => {},
  setLoginParams: (_loginBaseInfo: any) => {},
}

//苹果X以上手机底部适配高度
const paddingBottomHeight = ref(0)

const activeTabBar = computed(() => {
  // 激活的tab
  const sessionActiveTabIndex = getStore(TAB_BAR_ACTIVE_INDEX)
  return pageStore.activeTabIndex || sessionActiveTabIndex || 0
})

const getActive = (item: any) => {
  // eslint-disable-next-line no-undef
  const pages = getCurrentPages() // 获取栈实例
  let currentRoute = pages[pages.length - 1]?.route || ''
  if (!currentRoute) return false
  const find = item.path.indexOf(currentRoute)
  return find > -1
}

effect(() => {
  uni.getSystemInfo({
    success: function (res) {
      let model = ['X', 'XR', 'XS', '11', '12', '13', '14', '15']
      model.forEach((item) => {
        //适配iphoneX以上的底部，给tabbar一定高度的padding-bottom
        if (res.model.indexOf(item) != -1 && res.model.indexOf('iPhone') != -1) {
          // paddingBottomHeight.value = 40;
        }
      })
    },
  })
})

onBeforeMount(() => {
  const len = tabBarList.value.length
  if (len !== 1) return
  const loginBaseInfo = getStore(S_LOGIN_BASE_INFO)

  if (loginBaseInfo) {
    pageStore.setLoginParams(loginBaseInfo)
  }
})

const tabBarChange = (path: string, index: number) => {
  pageStore.setTabBarActive(index)
  routeReLaunch({
    url: path,
  })
}
</script>

<style lang="scss" scoped>
.tabbar {
  position: fixed;
  z-index: 90;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: center;
  width: 100%;
  height: $tabBarHeight;
  background-color: #ffffff;
  border-top: 1px solid #f1f5f9;
  box-shadow: 0 -6rpx 24rpx rgba(17, 24, 39, 0.04);

  .tabbar-item {
    position: relative;
    padding: 0 $commonPadding;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: $tabBarHeight;
    flex: 1;
    color: #9aa0a6;

    &--active {
      color: $theme-color;

      .item-name {
        font-weight: 700;
      }
    }

    .item-name {
      position: relative;
      font-size: 28rpx;
      text-align: center;
    }

    .iconfont {
      font-size: 44rpx;
      margin-bottom: 4rpx;
      text-align: center;
    }

    .shop-cart {
      font-size: 80rpx;
      margin-bottom: 0px;
      position: relative;
      bottom: -2rpx;
    }
  }
}

@keyframes rotate {
  0% {
    transform: rotate(0);
  }

  20% {
    transform: rotate(-2deg);
  }

  60% {
    transform: rotate(0);
  }

  80% {
    transform: rotate(2deg);
  }

  100% {
    transform: rotate(0);
  }
}

:deep(.uni-badge--x) {
  display: flex;
  flex-direction: column;
  align-items: center;
}
</style>
