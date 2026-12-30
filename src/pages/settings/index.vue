<template>
  <common-nav-bar title="设置" />
  <view class="page" :style="[themeVarsRef]">

    <view class="content">
      <!-- 当前权限状态 -->
      <view class="status">
        <view class="status__icon">
          <text class="iconfont icon-suo" />
        </view>
        <view class="status__info">
          <text class="status__label">当前权限</text>
          <text class="status__value">{{ roleText }}</text>
        </view>
      </view>

      <!-- 权限口令 -->
      <view class="card">
        <view class="card__head">
          <text class="card__title">权限口令</text>
          <text class="card__sub">输入口令切换可用功能</text>
        </view>

        <view class="field">
          <input
            v-model="code"
            class="field__input"
            placeholder="请输入权限口令"
            placeholder-class="field__ph"
            maxlength="16"
            confirm-type="done"
            @confirm="onSave"
          />
          <view v-if="code" class="field__clear" @click="code = ''">
            <text class="iconfont icon-guanbi" />
          </view>
        </view>

        <view class="tips">口令用于切换当前可使用的功能范围，请向管理员获取。</view>

        <common-btn type="primary" full height="88rpx" @click="onSave">保存权限</common-btn>
      </view>

      <!-- 彩云天气 token -->
      <view class="card">
        <view class="card__head">
          <text class="card__title">彩云天气</text>
          <text class="card__sub">分钟级降雨</text>
        </view>

        <view class="field">
          <input
            v-model="caiyunToken"
            class="field__input"
            placeholder="粘贴彩云 API token"
            placeholder-class="field__ph"
            maxlength="64"
            confirm-type="done"
            @confirm="onSaveToken"
          />
          <view v-if="caiyunToken" class="field__clear" @click="caiyunToken = ''">
            <text class="iconfont icon-guanbi" />
          </view>
        </view>

        <view class="tips">
          用于天气页「未来两小时」分钟级降雨。不填则隐藏该模块；token 仅保存在本机，不写入备份。
        </view>

        <common-btn type="primary" full height="88rpx" @click="onSaveToken">保存 token</common-btn>
      </view>

      <view v-if="roleRef !== 'none'" class="card logout-card">
        <common-btn type="danger" plain full height="88rpx" @click="onLogout">退出登录（清除本机权限）</common-btn>
      </view>

      <view class="hint">权限保存在本设备，重启应用后无需重新输入；仅存本机、不写入备份。如需撤销，请点上方「退出登录」。</view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { themeVarsRef } from '@/shared'
import { resetRole, roleRef, setAccessByCode } from '@/shared/permission'
import { getCaiyunToken, saveCaiyunToken } from '@/shared/utils/weather'

const code = ref('')
const caiyunToken = ref(getCaiyunToken())

const roleText = computed(() => {
  if (roleRef.value === 'all') return '全部功能'
  if (roleRef.value === 'meter') return '仅抄电表功能'
  return '未开放功能'
})

const goBack = () => {
  uni.navigateBack()
}

const onSave = () => {
  if (!code.value.trim()) {
    uni.showToast({ title: '请输入权限口令', icon: 'none' })
    return
  }
  const result = setAccessByCode(code.value)
  if (!result.ok) {
    uni.showToast({ title: result.message, icon: 'none' })
    return
  }
  code.value = ''
  uni.showToast({ title: result.message, icon: 'success' })
}

const onSaveToken = () => {
  const token = caiyunToken.value.trim()
  saveCaiyunToken(token)
  uni.showToast({ title: token ? '已保存' : '已清空', icon: 'none' })
}

const onLogout = () => {
  uni.showModal({
    title: '退出登录',
    content: '清除本机保存的权限后，需要重新输入口令才能使用功能。确定退出吗？',
    success: (res) => {
      if (!res.confirm) return
      resetRole()
      uni.showToast({ title: '已退出', icon: 'none' })
    },
  })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: calc(100vh - 140rpx);
  background: $color-bg;
  box-sizing: border-box;
  padding-top: $commonPadding;
  padding-bottom: calc($commonPadding * 5);
}

.content {
  padding: $smallPadding $commonPadding 0;
}

.status {
  display: flex;
  align-items: center;
  padding: $commonPadding;
  border-radius: $smallRadius;
  background: $theme-soft;
  border: 1rpx solid $theme-line;
  margin-bottom: 24rpx;

  &__icon {
    width: 76rpx;
    height: 76rpx;
    border-radius: $smallRadius;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 18rpx;
    flex-shrink: 0;
    background: $color-surface;
    border: 1rpx solid $theme-line;

    .iconfont {
      font-size: 36rpx;
      color: $theme-color;
    }
  }

  &__info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 6rpx;
  }

  &__label {
    font-size: 22rpx;
    color: $text-muted;
  }

  &__value {
    font-size: 32rpx;
    font-weight: 600;
    color: $text-title;
  }
}

.card {
  background: $color-surface;
  border-radius: $smallRadius;
  padding: $commonPadding;
  margin-bottom: 24rpx;
  box-shadow: $card-shadow;

  &__head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: 22rpx;
  }

  &__title {
    font-size: 30rpx;
    font-weight: 600;
    color: $text-title;
  }

  &__sub {
    font-size: 20rpx;
    color: $text-muted;
  }
}

.field {
  position: relative;
  display: flex;
  align-items: center;
  height: 88rpx;
  padding: 0 $smallPadding;
  box-sizing: border-box;
  background: $color-bg;
  border: 1rpx solid $color-border;
  border-radius: $smallRadius;

  &__input {
    flex: 1;
    height: 100%;
    font-size: 28rpx;
    color: $text-title;
  }

  &__ph {
    color: $text-weak;
  }

  &__clear {
    width: 40rpx;
    height: 40rpx;
    line-height: 40rpx;
    text-align: center;
    flex-shrink: 0;
    margin-left: 10rpx;
    border-radius: 50%;
    background: $color-border;

    .iconfont {
      font-size: 24rpx;
      color: $text-muted;
    }
  }
}

.tips {
  margin: 20rpx 0 26rpx;
  padding: $smallPadding;
  border-radius: $smallRadius;
  background: $color-surface-soft;
  font-size: 23rpx;
  color: $text-secondary;
  line-height: 1.6;
}

.logout-card {
  margin-top: 8rpx;
}

.hint {
  font-size: 22rpx;
  color: $text-muted;
  line-height: 1.6;
  padding: 0 $smallPadding;
}
</style>
