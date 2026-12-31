<template>
  <view class="popup-warp" :class="{ active: wrapperShow }">
    <view v-if="isMask" class="mask" :class="{ active: transShow }" @click="clickMark"></view>
    <view
      class="cont-warp"
      :style="computedStyle"
      :class="{
        'no-padding': noPadding,
        'has-bottom': showBottom,
        'auto-height': isAutoHeight,
        'roomy-bottom': roomyBottom,
        dialog: dialog,
      }"
    >
      <!--   自定义标题栏   -->
      <slot name="customTitle">
        <!--    默认样式    -->
        <view class="title">
          <view class="title-slot"> <slot name="title"></slot></view>
          <view class="tit">
            <view class="dot">{{ title }}</view>
          </view>
          <text v-if="hasCloseBtn" class="close" @click="close">×</text>
        </view>
      </slot>

      <view class="popup-content">
        <slot></slot>
      </view>
      <view v-if="showBottom" class="btn-box">
        <slot name="bottom">
          <common-btn full :text="btnName" @click="handleClick" />
        </slot>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { computed, getCurrentInstance, nextTick, onBeforeUnmount, ref } from 'vue'

const emits = defineEmits(['submit', 'close'])
const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  dialog: {
    type: Boolean,
    default: false,
  },
  bgc: {
    type: String,
    default: '',
  },
  isMask: {
    type: Boolean,
    default: true,
  },
  // 内容高度：支持 vh / rpx / px 固定高度，或 auto 根据内容自适应（配合 maxHeight 限高滚动）
  height: {
    type: String,
    default: '80vh',
  },
  /** 仅 height 为 auto 时生效：弹层高度随内容变化，超过该高度后内部滚动 */
  maxHeight: {
    type: String,
    default: '85vh',
  },
  width: {
    type: String,
    default: '',
  },
  isTransparent: {
    type: Boolean,
    default: false,
  },
  btnName: {
    type: String,
    default: '确认',
  },
  showBottom: {
    type: Boolean,
    default: false,
  },
  noPadding: {
    type: Boolean,
    default: false,
  },
  hasCloseBtn: {
    type: Boolean,
    default: true,
  },
  isMaskClick: {
    type: Boolean,
    default: true,
  },
  overflowY: {
    type: String,
    default: 'auto',
  },
})
const transShow = ref(false)
const wrapperShow = ref(false)
/** 自适应高度弹窗：内容较短时底部留 200rpx 空白；高度超过 80vh 时取消 */
const roomyBottom = ref(false)
const instance = getCurrentInstance()
let measureSeq = 0
// 与样式里的 transition 时长保持一致
const DURATION = 300
let closeTimer: ReturnType<typeof setTimeout> | null = null

const getWindowHeight = (): number => {
  try {
    const uniApi: any = uni
    const info: any = uniApi.getWindowInfo ? uniApi.getWindowInfo() : uni.getSystemInfoSync()
    return Number(info?.windowHeight) || 0
  } catch {
    return 0
  }
}

/** 重新判断底部留白：先按无留白状态测一次真实内容高度，避免受到 max-height 限制影响 */
const refreshAutoHeight = async () => {
  if (!isAutoHeight.value) return
  const seq = ++measureSeq
  const wasRoomy = roomyBottom.value
  roomyBottom.value = false
  await nextTick()
  if (seq !== measureSeq || !wrapperShow.value) return
  try {
    const query = uni.createSelectorQuery().in(instance?.proxy as any)
    query.select('.cont-warp').boundingClientRect()
    query.exec((res: any[]) => {
      if (seq !== measureSeq || !wrapperShow.value) return
      const rect = res && res[0]
      const winH = getWindowHeight()
      if (!rect || !rect.height || !winH) {
        roomyBottom.value = wasRoomy
        return
      }
      // 判断加上 200rpx 留白后的最终高度是否仍在 80vh 内（当前测量值已含 16rpx 默认底部内边距，只补差额 184rpx）
      const extraBottom = uni.upx2px(184)
      roomyBottom.value = rect.height <= winH * 0.8 - extraBottom
    })
  } catch {
    roomyBottom.value = wasRoomy
  }
}

const open = () => {
  if (closeTimer) {
    clearTimeout(closeTimer)
    closeTimer = null
  }
  roomyBottom.value = false
  wrapperShow.value = true
  transShow.value = true
  void refreshAutoHeight()
}

const close = () => {
  if (closeTimer) return
  transShow.value = false
  closeTimer = setTimeout(() => {
    wrapperShow.value = false
    closeTimer = null
    emits('close')
  }, DURATION)
}

onBeforeUnmount(() => {
  if (closeTimer) {
    clearTimeout(closeTimer)
    closeTimer = null
  }
})

// 屏幕高度, dialog 居中使用（getSystemInfo 已废弃，优先使用 getWindowInfo）
const screenHeight = ref(0)
const getScreenInfo = () => {
  if (!props.dialog) return
  const uniApi: any = uni
  const info: any = uniApi.getWindowInfo ? uniApi.getWindowInfo() : uni.getSystemInfoSync()
  screenHeight.value = info.windowHeight
}
getScreenInfo()
const dialogCenterBottom = computed(() => {
  let type = ''
  let bottom = 0
  const screenH = screenHeight.value
  let h = props.height
  if (/(vh|%)/.test(h)) {
    type = 'percentage'
    h = h.replace(/(vh|%)/g, '')
  }
  if (/(rpx)/.test(h)) {
    type = 'rpx'
    h = h.replace(/(rpx)/g, '')
  }
  if (/(px)/.test(h)) {
    type = 'px'
    h = h.replace(/(px)/g, '')
  }
  if (type === 'percentage') {
    bottom = (screenH - (screenH * +h) / 100) / 2
  }

  if (type === 'rpx') {
    // rpx 需要按屏幕宽度换算成 px
    bottom = (screenH - uni.upx2px(+h)) / 2
  }
  if (type === 'px') {
    bottom = (screenH - +h) / 2
  }
  return bottom + 'px'
})
const isAutoHeight = computed(() => props.height === 'auto')
const computedStyle = computed(() => {
  const defBottom = props.dialog ? dialogCenterBottom.value : 0
  // 用 transform 位移做动画（走合成层，比动 bottom 触发布局更流畅）
  const visibleTransform = props.dialog ? 'translate(-50%, 0)' : 'translateY(0)'
  const hiddenTransform = props.dialog ? 'translate(-50%, 100vh)' : 'translateY(100%)'
  return {
    height: isAutoHeight.value ? 'auto' : props.height,
    ...(isAutoHeight.value ? { maxHeight: props.maxHeight } : {}),
    width: props.width,
    background: props.isTransparent ? 'transparent' : props.bgc ? props.bgc : '',
    bottom: defBottom,
    transform: transShow.value ? visibleTransform : hiddenTransform,
    'overflow-y': isAutoHeight.value ? 'hidden' : props.overflowY,
  }
})

const handleClick = () => {
  emits('submit')
}

// 获取弹出框的状态
const getPopupStatus = () => {
  return wrapperShow.value
}

const clickMark = () => {
  if (props.isMaskClick) {
    close()
  }
}
// 暴露属性
defineExpose({ open, close, getPopupStatus, refreshAutoHeight })
</script>

<style lang="scss" scoped>
.popup-warp {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: -1000;
  // 关闭时整层不接收点击, 避免遮罩吞掉页面点击
  visibility: hidden;
  pointer-events: none;

  &.active {
    z-index: 999;
    visibility: visible;
    pointer-events: auto;
  }
}

.mask {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(7, 17, 27, 0.3);
  opacity: 0;
  transition: opacity 0.3s;

  &.active {
    opacity: 1;
  }
}

.cont-warp {
  position: absolute;
  width: 100%;
  left: 0;
  transition: transform 0.3s;
  background: $color-surface;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  border-radius: $smallRadius $smallRadius 0 0;

  &.no-padding {
    .popup-content {
      padding: 0;
    }
    .title {
      margin-bottom: 0;
    }
  }

  &.auto-height {
    .title,
    .btn-box {
      flex-shrink: 0;
    }

    .popup-content {
      flex: 0 1 auto;
      min-height: 0;
    }

    // 底部留白加在内容区，按钮始终贴在弹层底部
    &.roomy-bottom .popup-content {
      padding-bottom: calc(200rpx + env(safe-area-inset-bottom));
    }
  }

  &.has-bottom .popup-content {
    padding-bottom: $smallPadding;
  }

  &.dialog {
    width: 80%;
    margin: 0 auto;
    left: 50%;
    transform: translateX(-50%);
    border-radius: $smallRadius;
  }
  &.bottom {
    bottom: 0;
    border-radius: $smallRadius $smallRadius 0 0;
  }
  &.top {
    top: 0;
    border-radius: 0 0 $smallRadius $smallRadius;
  }
}

.title {
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 80rpx;
  font-size: 32rpx;
  border-bottom: 1px solid $border-color;
  margin-bottom: 25rpx;
  padding: $commonPadding;

  .tit {
    flex: 1;
    overflow: hidden;
    display: flex;
    justify-content: center;
  }
}

.popup-content {
  flex: 1;
  overflow-y: auto;
  padding: 0 $commonPadding $smallPadding;
  // 适配 iPhone 全面屏底部安全区
  padding-bottom: calc($smallPadding + env(safe-area-inset-bottom));
}

.btn-box {
  padding: 0 $commonPadding calc($smallPadding + env(safe-area-inset-bottom));
  background: $color-surface;
}

.close {
  font-size: 45rpx;
  color: map-get($map: $font-colors, $key: gray);
}

.title-slot {
  height: 100%;
  display: flex;
  align-items: center;
}
</style>
