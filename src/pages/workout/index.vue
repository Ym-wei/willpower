<template>
  <view class="page">
    <view :style="{ height: `${statusBarHeight}px` }" />

    <!-- ===== 头部：计时 + 完成/返回 + 标题统计 ===== -->
    <view class="head">
      <view class="head__timer-row">
        <text class="head__timer" :class="{ 'head__timer--run': running }">{{ clock }}</text>
        <view class="head__play" @click="togglePlay">
          <view v-if="!running" class="head__play-tri" />
          <view v-else class="head__play-pause">
            <view class="head__play-bar" />
            <view class="head__play-bar" />
          </view>
        </view>
        <view v-if="mode === 'work'" class="head__done" @click="finishOpen = true">完成</view>
        <view v-else class="head__done" @click="saveEditAndBack">返回</view>
      </view>

      <view class="head__title-row">
        <view class="head__pen" />
        <input
          v-model="title"
          class="head__title"
          :adjust-position="false"
          :cursor-spacing="20"
          confirm-type="done"
        />
        <view class="head__stats">
          <text class="head__stat">{{ doneSets }}/{{ allSets }}组 {{ doneMovements }}/{{ draft.length }}动作</text>
          <text class="head__stat">{{ hideVolume ? '--' : doneVolume }}/{{ hideVolume ? '--' : targetVolume }}容量</text>
        </view>
      </view>
    </view>

    <!-- ===== 动作卡列表 ===== -->
    <view class="sheet">
      <scroll-view class="body" scroll-y :show-scrollbar="false">
        <view
          v-for="(movement, mi) in draft"
          :key="movement.key + '-' + mi"
          class="card"
          :class="{ 'card--open': expanded === mi }"
        >
          <view class="card__head" @click="toggleExpand(mi)">
            <view class="card__thumb">
              <image
                v-if="thumbOf(movement.key)"
                class="card__img"
                :src="thumbOf(movement.key)"
                mode="aspectFit"
                lazy-load
              />
              <text v-else class="card__ph">{{ movement.name.slice(0, 1) }}</text>
            </view>
            <view class="card__main">
              <view class="card__line">
                <text class="card__name">{{ movement.name }}</text>
                <text class="card__volume">{{ cardVolumeText(movement) }}</text>
                <view class="card__divider" />
                <text class="iconfont icon-shezhi1 card__gear" @click.stop="openMoveMenu(mi)" />
              </view>
              <view class="card__tags">
                <text
                  v-for="(tag, ti) in tagsOf(movement)"
                  :key="ti"
                  class="card__tag"
                  :class="tag.tone ? `card__tag--${tag.tone}` : ''"
                >{{ tag.text }}</text>
              </view>
              <text class="card__sets">{{ movement.sets.length }}组</text>
              <view class="card__dots">
                <view
                  v-for="(set, si) in movement.sets"
                  :key="si"
                  class="card__dot"
                  :class="{ 'card__dot--on': set.done }"
                />
              </view>
            </view>
          </view>

          <view v-if="expanded === mi" class="panel">
            <input
              v-model="movement.note"
              class="panel__note"
              placeholder="点击输入备注"
              placeholder-class="panel__note-ph"
            />

            <view v-if="moveKind(movement) === 'weight'" class="clock-chip" :class="{ 'clock-chip--on': perSetTiming }" @click="perSetTiming = !perSetTiming">
              <view class="clock-chip__tick"><text>✓</text></view>
              <text class="clock-chip__text">每组计时</text>
            </view>

            <view v-for="(set, si) in movement.sets" :key="si" class="set-block">
              <view class="set-row">
              <view class="set-row__index" :class="{ 'set-row__index--warm': set.warm }">
                {{ set.warm ? '热' : si + 1 }}
              </view>

              <!-- 力量动作：重量 + 次数 -->
              <template v-if="moveKind(movement) === 'weight'">
                <view class="set-cell" :class="{ 'set-cell--done': set.done }">
                  <text class="set-cell__unit">{{ movement.unit || 'kg' }}</text>
                  <input
                    v-model="set.weight"
                    class="set-cell__input"
                    type="digit"
                    :disabled="false"
                  />
                </view>
                <view class="set-cell" :class="{ 'set-cell--done': set.done }">
                  <text class="set-cell__unit">次</text>
                  <input v-model="set.reps" class="set-cell__input" type="number" />
                </view>
              </template>

              <!-- 有氧动作：主指标（距离/次数/楼层）+ 用时 -->
              <template v-else-if="moveKind(movement) === 'cardio'">
                <view class="set-cell" :class="{ 'set-cell--done': set.done }">
                  <text class="set-cell__unit">{{ movement.unit || 'km' }}</text>
                  <input
                    v-model="set.weight"
                    class="set-cell__input"
                    :type="(movement.unit || 'km') === 'km' ? 'digit' : 'number'"
                    :disabled="false"
                  />
                </view>
                <view
                  class="set-cell set-cell--time"
                  :class="{ 'set-cell--done': set.done }"
                  @click="openManualTimer(mi, si)"
                >
                  <text class="set-cell__unit">用时</text>
                  <text class="set-cell__value set-cell__value--sm" :class="{ 'set-cell__value--ph': !set.duration }">
                    {{ set.duration || '--:--' }}
                  </text>
                </view>
              </template>

              <!-- 计时动作（record）：只记用时 -->
              <view
                v-else
                class="set-cell set-cell--wide set-cell--time"
                :class="{ 'set-cell--done': set.done }"
                @click="openManualTimer(mi, si)"
              >
                <text class="set-cell__unit">用时</text>
                <text class="set-cell__value" :class="{ 'set-cell__value--ph': !set.duration }">
                  {{ set.duration || '--:--' }}
                </text>
              </view>

              <view class="set-check" :class="{ 'set-check--done': set.done }" @click="toggleSet(mi, si)">
                <text class="set-check__tick">✓</text>
              </view>

              <view class="set-row__tail">
                <text v-if="set.timeText" class="set-row__time">{{ set.timeText }}</text>
                <view class="set-row__more" @click.stop="openSetMenu(mi, si)">
                  <text class="iconfont icon-gengduomore10 set-row__dots" />
                </view>
              </view>
              </view>

              <!-- 有氧 / 计时：官方同款开始计时、手动记录、重置 -->
              <view v-if="moveKind(movement) !== 'weight'" class="timer-actions">
                <view class="timer-actions__btn timer-actions__btn--primary" @click="startSetTimer(mi, si)">
                  <text>开始计时</text>
                </view>
                <view class="timer-actions__btn timer-actions__btn--secondary" @click="openManualTimer(mi, si)">
                  <text>手动记录</text>
                </view>
                <view
                  v-if="set.duration"
                  class="timer-actions__btn timer-actions__btn--reset"
                  @click="resetSetTimer(mi, si)"
                >
                  <text>重置</text>
                </view>
              </view>
            </view>

            <view class="set-actions">
              <view class="set-actions__btn" @click="addSet(mi)">
                <text class="set-actions__plus">＋</text>
                <text>添加一组</text>
              </view>
              <view class="set-actions__btn" @click="openMoveHistory(movement)">
                <text>动作历史</text>
              </view>
            </view>
          </view>
        </view>

        <view v-if="!draft.length" class="empty-tip">还没有动作，点底部「加动作」从动作库选一个</view>
        <view class="tail" />
      </scroll-view>
    </view>

    <!-- ===== 底部固定栏 ===== -->
    <view class="footer">
      <view class="footer__item" @click="minimize">
        <view class="footer__ico footer__ico--min" />
        <text class="footer__label">最小化</text>
      </view>
      <view class="footer__item" @click="addMovement">
        <view class="footer__plus"><text>＋</text></view>
        <text class="footer__label">加动作</text>
      </view>
      <view class="footer__item" @click="noteOpen = true">
        <view class="footer__ico footer__ico--note" />
        <text class="footer__label">写心得</text>
      </view>
      <view class="footer__item" @click="settingsOpen = true">
        <view class="footer__ico footer__ico--set" />
        <text class="footer__label">设置</text>
      </view>
    </view>

    <!-- ===== 休息计时悬浮球（最小化后） ===== -->
    <view v-if="restOpen && restMin" class="rest-ball" @click="restMin = false">
      <view class="rest-ball__ring" :style="ballRingStyle">
        <view class="rest-ball__inner">
          <text class="rest-ball__time">{{ restClock }}</text>
          <text class="rest-ball__total">{{ restTotal }}</text>
        </view>
      </view>
    </view>

    <!-- ===== 休息计时弹窗 ===== -->
    <view v-if="restOpen && !restMin" class="rest-mask">
      <view class="rest-card" @click.stop>
        <view class="rest-card__top">
          <view class="rest-card__pill" :class="{ 'rest-card__pill--off': !vibrateOn }" @click="vibrateOn = !vibrateOn">
            <text>手机震动</text>
          </view>
          <view class="rest-card__pill" @click="restMin = true"><text>最小化</text></view>
        </view>
        <text class="rest-card__title">休息计时</text>

        <view class="rest-ring" :style="ringStyle">
          <view class="rest-ring__inner">
            <text class="rest-ring__time">{{ restClock }}</text>
            <view class="rest-ring__dash" />
            <text class="rest-ring__total">{{ restTotal }}</text>
          </view>
        </view>

        <view class="rest-card__actions">
          <view class="rest-card__adj" @click="adjustRest(-10)"><text>-10s</text></view>
          <view class="rest-card__adj" @click="adjustRest(10)"><text>+10s</text></view>
          <view class="rest-card__ok" @click="finishRest"><text>完成</text></view>
        </view>

        <view class="rest-card__tip">
          <text>开启自启动、电池无限制等权限，防止APP被杀死或者收不到倒计时提醒。</text>
        </view>
      </view>
    </view>

    <!-- ===== 完成训练弹窗 ===== -->
    <view v-if="finishOpen" class="modal-mask" @click="finishOpen = false">
      <view class="finish-card" @click.stop>
        <text class="finish-card__emoji">😊</text>
        <text class="finish-card__title">完成训练</text>
        <text class="finish-card__sub">是否已经完成训练</text>
        <view class="finish-card__share" @click="finishWorkout(true)"><text>完成并生成分享图</text></view>
        <text class="finish-card__plain" @click="finishWorkout(false)">完成训练</text>
        <text class="finish-card__cancel" @click="finishOpen = false">取消</text>
      </view>
    </view>

    <!-- ===== 设置底部弹层 ===== -->
    <view v-if="settingsOpen" class="settings-mask" @click="settingsOpen = false">
      <view class="settings-sheet" @click.stop>
        <view class="settings-grid">
          <view class="settings-item" @click="toggleVoice">
            <view class="settings-item__box" :class="{ 'settings-item__box--on': voiceOn }">
              <text class="settings-item__emoji">🎙️</text>
            </view>
            <text class="settings-item__label">语音播报{{ voiceOn ? '·开' : '·关' }}</text>
          </view>
          <view class="settings-item" @click="hideVolume = !hideVolume">
            <view class="settings-item__box" :class="{ 'settings-item__box--on': hideVolume }">
              <text class="settings-item__emoji">📊</text>
            </view>
            <text class="settings-item__label">隐藏容量{{ hideVolume ? '·开' : '·关' }}</text>
          </view>
          <view class="settings-item" @click="deleteTraining">
            <view class="settings-item__box">
              <text class="settings-item__emoji">🗑️</text>
            </view>
            <text class="settings-item__label">删除训练</text>
          </view>
          <view class="settings-item" @click="saveAndBack">
            <view class="settings-item__box">
              <text class="settings-item__emoji">💾</text>
            </view>
            <text class="settings-item__label">保存返回</text>
          </view>
        </view>
        <view class="settings-cancel" @click="settingsOpen = false"><text>取消</text></view>
      </view>
    </view>

    <!-- ===== 写心得整页 ===== -->
    <view v-if="noteOpen" class="note-page">
      <view :style="{ height: `${statusBarHeight}px` }" />
      <view class="note-page__top">
        <view class="note-page__back" @click="noteOpen = false"><text>返回</text></view>
      </view>
      <textarea
        v-model="note"
        class="note-page__input"
        :placeholder="NOTE_PLACEHOLDER"
        placeholder-class="note-page__ph"
        :maxlength="-1"
        auto-height
      />
    </view>

    <!-- ===== 组操作菜单 ===== -->
    <view v-if="setMenu" class="menu-mask" @click="setMenu = null">
      <view class="menu-card" @click.stop>
        <view class="menu-item" @click="manualRest"><text>手动开始休息计时</text></view>
        <view class="menu-item" @click="copySet"><text>复制本组</text></view>
        <view class="menu-item" @click="toggleWarmSet"><text>{{ currentSet?.warm ? '取消热身组' : '热身组' }}</text></view>
        <view class="menu-item" @click="dropSet"><text>递减组</text></view>
        <view class="menu-item menu-item--danger" @click="deleteSet"><text>删除</text></view>
      </view>
    </view>

    <!-- ===== 动作操作菜单 ===== -->
    <view v-if="moveMenu !== null" class="menu-mask" @click="moveMenu = null">
      <view class="menu-card" @click.stop>
        <view class="menu-item" @click="openRestSet"><text class="menu-item__ico menu-item__ico--blue">☕</text><text>设置组间休息</text></view>
        <view class="menu-item" @click="openSort"><text class="menu-item__ico menu-item__ico--blue">⇅</text><text>动作排序</text></view>
        <view class="menu-item" @click="replaceMovement"><text class="menu-item__ico menu-item__ico--blue">⇄</text><text>替换动作</text></view>
        <view class="menu-item menu-item--danger" @click="deleteMovement"><text class="menu-item__ico menu-item__ico--red">✕</text><text>删除</text></view>
      </view>
    </view>

    <!-- ===== 开始计时：官方 5 秒准备倒数 + 计时弹窗 ===== -->
    <template v-if="timerSession">
      <view
        v-if="timerSession.minimized"
        class="set-timer-pill"
        :class="timerSession.phase === 'prepare' ? 'set-timer-pill--prep' : 'set-timer-pill--work'"
        :style="{ left: `${timerPill.x}px`, top: `${timerPill.y}px` }"
        @touchstart="onTimerPillTouchStart"
        @touchmove.stop.prevent="onTimerPillTouchMove"
        @touchend="onTimerPillTouchEnd"
        @click="onTimerPillClick"
      >
        <view class="set-timer-pill__dot" />
        <text class="set-timer-pill__text">{{ timerPillText }}</text>
      </view>

      <view v-else class="set-timer-mask" @click="onTimerMaskClick">
        <view class="set-timer-card" @click.stop>
          <view class="set-timer-card__head">
            <text class="set-timer-card__title">{{ timerSession.settingAlert ? '设置提醒时间' : '当前训练' }}</text>
            <view v-if="timerSession.settingAlert" class="set-timer-live">
              <view class="set-timer-live__dot" />
              <text class="set-timer-live__text">{{ timerClockText }}</text>
            </view>
            <view v-else class="set-timer-min" @click="minimizeTimerSession">
              <view class="set-timer-min__bar" />
            </view>
          </view>

          <!-- 设置正计时提醒 -->
          <view v-if="timerSession.settingAlert" class="set-timer-alert">
            <text class="set-timer-alert__desc">到达设定秒数后会响铃并震动提醒，计时会继续运行；设为 0 可关闭提醒。</text>
            <view class="set-timer-alert__input-box">
              <input
                class="set-timer-alert__input"
                type="number"
                :value="timerSession.alertInput"
                maxlength="4"
                placeholder="输入提醒秒数，例如 60"
                placeholder-class="set-timer-alert__ph"
                @input="onAlertInput"
              />
              <text class="set-timer-alert__unit">秒</text>
              <view class="set-timer-alert__badge">
                <text class="set-timer-alert__badge-text">{{ alertPreviewText }}</text>
              </view>
            </view>
            <view class="set-timer-alert__presets">
              <view
                v-for="item in [
                  { label: '不提醒', seconds: 0 },
                  { label: '30秒', seconds: 30 },
                  { label: '45秒', seconds: 45 },
                  { label: '1分钟', seconds: 60 },
                  { label: '1分30秒', seconds: 90 },
                  { label: '2分钟', seconds: 120 },
                ]"
                :key="item.seconds"
                class="set-timer-alert__preset"
                :class="{ 'set-timer-alert__preset--on': (parseInt(timerSession.alertInput || '', 10) || 0) === item.seconds }"
                @click="selectAlertPreset(item.seconds)"
              >
                <text>{{ item.label }}</text>
              </view>
            </view>
            <view class="set-timer-alert__actions">
              <view class="set-timer-alert__action set-timer-alert__action--cancel" @click="timerSession.settingAlert = false">
                <text>取消</text>
              </view>
              <view class="set-timer-alert__action set-timer-alert__action--save" @click="saveAlertSetting">
                <text>保存</text>
              </view>
            </view>
          </view>

          <!-- 准备倒数（5 秒） -->
          <view v-else-if="timerSession.phase === 'prepare'" class="set-timer-prepare">
            <view class="set-timer-ring" :style="prepareRingStyle">
              <view class="set-timer-ring__inner">
                <text class="set-timer-ring__label">准备</text>
                <text class="set-timer-ring__count">{{ timerSession.prepareLeft }}</text>
                <view class="set-timer-ring__pill">
                  <text>总共 {{ timerSession.prepareTotal }} 秒</text>
                </view>
              </view>
            </view>
            <view class="set-timer-btn set-timer-btn--skip" @click="skipTimerPrepare">
              <text>跳过准备</text>
            </view>
          </view>

          <!-- 正计时 -->
          <view v-else class="set-timer-clock">
            <view class="set-timer-badge">
              <view class="set-timer-badge__dot" />
              <text class="set-timer-badge__text">正计时进行中</text>
            </view>
            <text class="set-timer-clock__time">{{ timerClockText }}</text>
            <view class="set-timer-meta">
              <view class="set-timer-meta__item">
                <text class="set-timer-meta__label">状态</text>
                <text class="set-timer-meta__value">持续训练中</text>
              </view>
              <view class="set-timer-meta__divider" />
              <view class="set-timer-meta__item set-timer-meta__item--alert" @click="openCountUpAlertSetting">
                <text class="set-timer-meta__label">提醒 · 点击设置</text>
                <view class="set-timer-meta__value-row">
                  <text class="set-timer-meta__value set-timer-meta__value--alert">{{ timerAlertText }}</text>
                  <text class="set-timer-meta__chevron">›</text>
                </view>
              </view>
            </view>
            <view class="set-timer-btn set-timer-btn--done" @click="finishSetTimerSession">
              <text>完成</text>
            </view>
          </view>
        </view>
      </view>
    </template>

    <!-- ===== 手动设置计时（官方时/分/秒弹层） ===== -->
    <view v-if="manualOpen" class="timer-modal-mask" @click="closeManualTimer">
      <view class="timer-modal" @click.stop>
        <view class="timer-modal__head">
          <text class="timer-modal__btn" @click="closeManualTimer">取消</text>
          <text class="timer-modal__title">设置时间</text>
          <text class="timer-modal__btn timer-modal__btn--save" @click="saveManualTimer">保存</text>
        </view>
        <view class="timer-modal__body">
          <view class="timer-modal__row">
            <view class="timer-modal__group">
              <input
                class="timer-modal__input"
                type="number"
                :value="manualH"
                maxlength="2"
                placeholder="0"
                placeholder-class="timer-modal__ph"
                @input="onManualTimerInput('h', $event)"
              />
              <text class="timer-modal__label">时</text>
            </view>
            <view class="timer-modal__group">
              <input
                class="timer-modal__input"
                type="number"
                :value="manualM"
                maxlength="2"
                placeholder="0"
                placeholder-class="timer-modal__ph"
                @input="onManualTimerInput('m', $event)"
              />
              <text class="timer-modal__label">分</text>
            </view>
            <view class="timer-modal__group">
              <input
                class="timer-modal__input"
                type="number"
                :value="manualS"
                maxlength="2"
                placeholder="0"
                placeholder-class="timer-modal__ph"
                @input="onManualTimerInput('s', $event)"
              />
              <text class="timer-modal__label">秒</text>
            </view>
          </view>
          <text class="timer-modal__hint">手动设置计时器时间</text>
        </view>
      </view>
    </view>

    <!-- ===== 设置组间休息 ===== -->
    <view v-if="restSetIndex !== null" class="modal-mask">
      <view class="restset-card" @click.stop>
        <text class="restset-card__title">{{ draft[restSetIndex]?.name }}休息时间(单位 秒)</text>
        <text class="restset-card__label">热身组</text>
        <input v-model="restWarmInput" class="restset-card__input" type="number" />
        <text class="restset-card__label">正式组</text>
        <input v-model="restNormalInput" class="restset-card__input" type="number" />
        <view class="restset-card__actions">
          <view class="restset-card__cancel" @click="restSetIndex = null"><text>取消</text></view>
          <view class="restset-card__save" @click="confirmRestSet"><text>保存</text></view>
        </view>
      </view>
    </view>

    <!-- ===== 动作排序 ===== -->
    <view v-if="sortOpen" class="sort-page">
      <view :style="{ height: `${statusBarHeight}px` }" />
      <view class="sort-page__tip">
        <text class="sort-page__tip-icon">💡</text>
        <text class="sort-page__tip-text">提示：点击右侧按钮调整动作顺序</text>
      </view>
      <scroll-view class="sort-page__list" scroll-y :show-scrollbar="false">
        <view v-for="(movement, index) in sortList" :key="movement.key + '-' + index" class="sort-row">
          <view class="sort-row__thumb">
            <image
              v-if="thumbOf(movement.key)"
              class="sort-row__img"
              :src="thumbOf(movement.key)"
              mode="aspectFit"
            />
          </view>
          <text class="sort-row__name">{{ movement.name }}</text>
          <view class="sort-row__ops">
            <view class="sort-row__btn" :class="{ 'sort-row__btn--off': index === 0 }" @click="moveSort(index, -1)">↑</view>
            <view
              class="sort-row__btn"
              :class="{ 'sort-row__btn--off': index === sortList.length - 1 }"
              @click="moveSort(index, 1)"
            >
              ↓
            </view>
          </view>
        </view>
      </scroll-view>
      <view class="sort-page__bar">
        <view class="sort-page__save" @click="saveSort">保存当前排序</view>
        <view class="sort-page__cancel" @click="sortOpen = false">取消</view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onHide, onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import { getExerciseMedia } from '@/shared/utils/exerciseMedia'
import { getCatalogTagsOf } from '@/shared/utils/catalogView'
import { estimateTrainCalories } from '@/shared/utils/calorie'
import { scanCachedAssets } from '@/shared/utils/xunjiAsset'
import { openExercisePicker, takePickerResult } from '@/shared/utils/exercisePicker'
import { getTemplate, type WorkoutTemplate } from '@/shared/utils/templateStore'
import { resolveMovementKind, type MovementKind } from '@/shared/constant/officialMovementType'
import {
  applyDraftToTrain,
  applyMovementMeta,
  buildTrainFromDraft,
  clearActiveSession,
  countAllSets,
  countDoneMovements,
  countDoneSets,
  createDraft,
  createDraftMovement,
  draftDoneVolume,
  draftFromTrain,
  draftTargetVolume,
  formatCardioDuration,
  formatDuration,
  formatVolume,
  getActiveSession,
  getActiveSessionElapsed,
  movementDoneVolume,
  movementTargetVolume,
  parseDuration,
  saveActiveSession,
  trainToTemplate,
  type DraftMovement,
  type DraftSet,
} from '@/shared/utils/workoutSession'
import {
  deleteLocalTrain,
  getCachedHistory,
  upsertLocalTrain,
  type HistoryTrain,
} from '@/shared/utils/historySource'

const NOTE_PLACEHOLDER = '1、您可以输入一些今天的感悟\n2、还可以输入一些训练的注意事项'

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0

const mode = ref<'work' | 'edit'>('work')
const template = ref<WorkoutTemplate | null>(null)
const baseTrain = ref<HistoryTrain | null>(null)
const draft = ref<DraftMovement[]>([])
const title = ref('')
const note = ref('')
const color = ref('#4c8bf5')
const startedAt = ref(Date.now())
const elapsed = ref(0)
const running = ref(false)
const expanded = ref(-1)
const tick = ref(0)

const voiceOn = ref(true)
const hideVolume = ref(false)
const vibrateOn = ref(true)
const perSetTiming = ref(true)

/** 结束/丢弃后置 true，onUnload 不再写回最小化现场 */
let closed = false

/** ===== 计时器 ===== */
let clockTimer: ReturnType<typeof setInterval> | null = null

const clock = computed(() => formatDuration(elapsed.value))

/** 以时间戳为准计时：最小化、切到其他页面或应用进后台后，回来自动补上经过的时间 */
let runStartedAt = 0
let runBaseElapsed = 0
const syncElapsed = () => {
  if (!running.value || !runStartedAt) return
  const next = runBaseElapsed + Math.floor((Date.now() - runStartedAt) / 1000)
  if (next !== elapsed.value) elapsed.value = next
}
const startElapsedClock = () => {
  if (runStartedAt) return
  runBaseElapsed = elapsed.value
  runStartedAt = Date.now()
}
const stopElapsedClock = () => {
  syncElapsed()
  runStartedAt = 0
}

const togglePlay = () => {
  if (running.value) {
    stopElapsedClock()
    running.value = false
    return
  }
  running.value = true
  startElapsedClock()
}

/** ===== 有氧 / 计时动作：开始计时（官方准备倒数 + 弹窗）、手动记录、重置 ===== */
const TIMER_PREPARE_SECONDS = 5
const COUNT_UP_ALERT_KEY = 'wp_count_up_alert_seconds'

interface SetTimerSession {
  mi: number
  si: number
  phase: 'prepare' | 'clock'
  phaseStartedAt: number
  prepareTotal: number
  prepareLeft: number
  clockStartedAt: number
  elapsed: number
  minimized: boolean
  alertSeconds: number
  alertTriggered: boolean
  settingAlert: boolean
  alertInput: string
}

const timerSession = ref<SetTimerSession | null>(null)
let timerSessionTick: ReturnType<typeof setInterval> | null = null

const formatStopwatchTime = (seconds: number) => {
  const total = Math.max(0, Math.floor(seconds || 0))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

const loadSavedAlertSeconds = () => {
  try {
    const raw = uni.getStorageSync(COUNT_UP_ALERT_KEY)
    if (raw !== '' && raw !== null && raw !== undefined) {
      const parsed = parseInt(String(raw), 10)
      if (Number.isFinite(parsed) && parsed >= 0) return parsed
    }
  } catch {
    /* 读取不到用默认 60 秒 */
  }
  return 60
}

const saveAlertSeconds = (seconds: number) => {
  try {
    uni.setStorageSync(COUNT_UP_ALERT_KEY, String(seconds))
  } catch {
    /* 存不下不影响计时 */
  }
}

const buzzShort = () => {
  if (!vibrateOn.value) return
  try {
    const api = uni as any
    if (api.vibrateShort) {
      const ret = api.vibrateShort({})
      if (ret && typeof ret.catch === 'function') ret.catch(() => {})
    }
  } catch {
    /* 部分端不支持短震动 */
  }
}

const stopTimerSessionTick = () => {
  if (timerSessionTick) {
    clearInterval(timerSessionTick)
    timerSessionTick = null
  }
}

const tickTimerSession = () => {
  const session = timerSession.value
  if (!session) return
  const now = Date.now()
  if (session.phase === 'prepare') {
    const passed = Math.floor((now - session.phaseStartedAt) / 1000)
    const left = Math.max(0, session.prepareTotal - passed)
    if (left > 0) {
      if (left !== session.prepareLeft) {
        session.prepareLeft = left
        buzzShort()
      }
      return
    }
    session.phase = 'clock'
    session.prepareLeft = 0
    session.clockStartedAt = session.phaseStartedAt + session.prepareTotal * 1000
    session.elapsed = 0
    session.alertTriggered = false
    doVibrate()
    speak('开始计时')
    return
  }
  const seconds = Math.max(0, Math.floor((now - session.clockStartedAt) / 1000))
  if (seconds !== session.elapsed) session.elapsed = seconds
  if (!session.alertTriggered && session.alertSeconds > 0 && seconds >= session.alertSeconds) {
    session.alertTriggered = true
    doVibrate()
    speak('计时提醒')
  }
}

const cancelSetTimerSession = () => {
  stopTimerSessionTick()
  timerSession.value = null
}

const finishSetTimerSession = () => {
  const session = timerSession.value
  if (!session) return
  if (session.phase === 'clock') {
    const seconds = Math.max(0, Math.floor((Date.now() - session.clockStartedAt) / 1000))
    const set = draft.value[session.mi]?.sets[session.si]
    if (set) {
      set.duration = seconds > 0 ? formatDuration(seconds) : ''
      // 计时结束（有实际用时）即视为完成该组，否则顶部会显示 0/1 组并判定「未完成任何组」
      set.done = seconds > 0
    }
  }
  cancelSetTimerSession()
}

/** 离开页面/切换动作前的收尾：倒数阶段取消，计时阶段按当前秒数保存 */
const settleSetTimerSession = () => {
  const session = timerSession.value
  if (!session) return
  if (session.phase === 'clock') finishSetTimerSession()
  else cancelSetTimerSession()
}

const winInfo = uni.getSystemInfoSync()
const timerPill = ref({
  x: Math.max(16, (winInfo.windowWidth || 375) - 220),
  y: Math.max(80, (winInfo.windowHeight || 700) - 170),
})

const startSetTimer = (mi: number, si: number) => {
  const movement = draft.value[mi]
  const set = movement?.sets[si]
  if (!movement || !set) return
  const existing = timerSession.value
  if (existing) {
    if (existing.mi === mi && existing.si === si) {
      existing.minimized = false
      return
    }
    settleSetTimerSession()
  }
  if (mode.value === 'work' && !running.value) {
    running.value = true
    startElapsedClock()
  }
  timerSession.value = {
    mi,
    si,
    phase: 'prepare',
    phaseStartedAt: Date.now(),
    prepareTotal: TIMER_PREPARE_SECONDS,
    prepareLeft: TIMER_PREPARE_SECONDS,
    clockStartedAt: 0,
    elapsed: 0,
    minimized: false,
    alertSeconds: loadSavedAlertSeconds(),
    alertTriggered: false,
    settingAlert: false,
    alertInput: '',
  }
  buzzShort()
  stopTimerSessionTick()
  timerSessionTick = setInterval(tickTimerSession, 200)
}

const skipTimerPrepare = () => {
  const session = timerSession.value
  if (!session) return
  if (session.phase === 'prepare') {
    session.phase = 'clock'
    session.prepareLeft = 0
    session.clockStartedAt = Date.now()
    session.elapsed = 0
    session.alertTriggered = false
    doVibrate()
    speak('开始计时')
    return
  }
  finishSetTimerSession()
}

const minimizeTimerSession = () => {
  const session = timerSession.value
  if (!session) return
  session.settingAlert = false
  session.minimized = true
}

const restoreTimerSession = () => {
  const session = timerSession.value
  if (session) session.minimized = false
}

const onTimerMaskClick = () => {
  const session = timerSession.value
  if (!session) return
  if (session.settingAlert) {
    session.settingAlert = false
    return
  }
  minimizeTimerSession()
}

const openCountUpAlertSetting = () => {
  const session = timerSession.value
  if (!session || session.phase !== 'clock') return
  session.alertInput = session.alertSeconds > 0 ? String(session.alertSeconds) : '0'
  session.settingAlert = true
}

const onAlertInput = (event: any) => {
  const session = timerSession.value
  if (!session) return
  const raw = String(event?.detail?.value ?? event?.target?.value ?? '')
  const digits = raw.replace(/[^0-9]/g, '').slice(0, 4)
  session.alertInput = digits
  const el = event?.target as any
  const nativeInput = el?.tagName === 'INPUT' ? el : el?.querySelector?.('input')
  if (nativeInput && nativeInput.value !== digits) nativeInput.value = digits
}

const selectAlertPreset = (seconds: number) => {
  const session = timerSession.value
  if (session) session.alertInput = String(seconds)
}

const saveAlertSetting = () => {
  const session = timerSession.value
  if (!session) return
  const parsed = parseInt(session.alertInput || '', 10)
  const value = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0
  session.alertSeconds = value
  session.alertInput = String(value)
  session.alertTriggered = false
  session.settingAlert = false
  saveAlertSeconds(value)
}

const prepareRingStyle = computed(() => {
  const session = timerSession.value
  const percent = session && session.prepareTotal > 0 ? (session.prepareLeft / session.prepareTotal) * 100 : 0
  return { background: `conic-gradient(#fc6060 0% ${percent}%, #000000 ${percent}% 100%)` }
})

const timerClockText = computed(() => {
  const session = timerSession.value
  if (!session) return '0:00'
  return formatStopwatchTime(session.phase === 'prepare' ? session.prepareLeft : session.elapsed)
})

const timerAlertText = computed(() => {
  const session = timerSession.value
  if (!session || session.alertSeconds <= 0) return '未设置'
  return formatStopwatchTime(session.alertSeconds)
})

const timerPillText = computed(() => {
  const session = timerSession.value
  if (!session) return ''
  const label = session.phase === 'prepare' ? '准备' : '训练'
  return `${label}: ${timerClockText.value}`
})

const alertPreviewText = computed(() => {
  const session = timerSession.value
  if (!session) return '未设置'
  const value = parseInt(session.alertInput || '', 10)
  return Number.isFinite(value) && value > 0 ? formatStopwatchTime(value) : '未设置'
})

let pillDrag: { x: number; y: number; left: number; top: number; moved: boolean } | null = null
let lastPillDragAt = 0

const onTimerPillTouchStart = (event: any) => {
  const touch = event?.touches?.[0] || event?.changedTouches?.[0]
  if (!touch) return
  pillDrag = {
    x: touch.clientX,
    y: touch.clientY,
    left: timerPill.value.x,
    top: timerPill.value.y,
    moved: false,
  }
}

const onTimerPillTouchMove = (event: any) => {
  const touch = event?.touches?.[0] || event?.changedTouches?.[0]
  if (!touch || !pillDrag) return
  const dx = touch.clientX - pillDrag.x
  const dy = touch.clientY - pillDrag.y
  if (Math.abs(dx) > 4 || Math.abs(dy) > 4) pillDrag.moved = true
  const info = uni.getSystemInfoSync()
  const maxX = Math.max(16, (info.windowWidth || 375) - 170)
  const maxY = Math.max(80, (info.windowHeight || 700) - 64)
  timerPill.value = {
    x: Math.min(maxX, Math.max(12, pillDrag.left + dx)),
    y: Math.min(maxY, Math.max(60, pillDrag.top + dy)),
  }
}

const onTimerPillTouchEnd = () => {
  if (!pillDrag) return
  if (pillDrag.moved) lastPillDragAt = Date.now()
  pillDrag = null
}

const onTimerPillClick = () => {
  if (Date.now() - lastPillDragAt < 300) return
  restoreTimerSession()
}

const resetSetTimer = (mi: number, si: number) => {
  const session = timerSession.value
  if (session && session.mi === mi && session.si === si) cancelSetTimerSession()
  const set = draft.value[mi]?.sets[si]
  if (!set) return
  set.duration = ''
  set.done = false
  set.timeText = ''
}

const manualOpen = ref(false)
const manualH = ref('')
const manualM = ref('')
const manualS = ref('')
const manualTarget = ref<{ mi: number; si: number } | null>(null)

const openManualTimer = (mi: number, si: number) => {
  const session = timerSession.value
  if (session && session.mi === mi && session.si === si) settleSetTimerSession()
  const set = draft.value[mi]?.sets[si]
  if (!set) return
  const seconds = parseDuration(set.duration || '')
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  manualH.value = seconds && h ? String(h) : ''
  manualM.value = seconds ? String(m) : ''
  manualS.value = seconds ? String(s) : ''
  manualTarget.value = { mi, si }
  manualOpen.value = true
}

const closeManualTimer = () => {
  manualOpen.value = false
  manualTarget.value = null
}

const onManualTimerInput = (part: 'h' | 'm' | 's', event: any) => {
  const raw = String(event?.detail?.value ?? event?.target?.value ?? '')
  const digits = raw.replace(/[^0-9]/g, '').slice(0, 2)
  if (part === 'h') manualH.value = digits
  else if (part === 'm') manualM.value = digits
  else manualS.value = digits
  const el = event?.target as any
  const nativeInput = el?.tagName === 'INPUT' ? el : el?.querySelector?.('input')
  if (nativeInput && nativeInput.value !== digits) nativeInput.value = digits
}

const saveManualTimer = () => {
  const target = manualTarget.value
  if (target) {
    const set = draft.value[target.mi]?.sets[target.si]
    if (set) {
      const seconds =
        (parseInt(manualH.value, 10) || 0) * 3600 +
        (parseInt(manualM.value, 10) || 0) * 60 +
        (parseInt(manualS.value, 10) || 0)
      set.duration = seconds > 0 ? formatDuration(seconds) : ''
      // 手动补录用时 > 0 也视为完成该组
      set.done = seconds > 0
    }
  }
  closeManualTimer()
}

/** ===== 统计 ===== */
const doneSets = computed(() => countDoneSets(draft.value))
const allSets = computed(() => countAllSets(draft.value))
const doneMovements = computed(() => countDoneMovements(draft.value))
const doneVolume = computed(() => formatVolume(draftDoneVolume(draft.value)))
const targetVolume = computed(() => formatVolume(draftTargetVolume(draft.value)))

const thumbOf = (key: string) => {
  void tick.value
  return getExerciseMedia(key).image
}

const moveKind = (movement: DraftMovement): MovementKind => resolveMovementKind(movement)

/** 动作名称下方的部位 / 细分 / 器械 / 类型标签（与编辑模板一致） */
const tagsOf = (movement: DraftMovement): { text: string; tone?: string }[] => {
  const info = getCatalogTagsOf(movement.key)
  const kind = moveKind(movement)
  const tags: { text: string; tone?: string }[] = []
  if (info.part) tags.push({ text: info.part, tone: 'part' })
  else if (kind === 'cardio') tags.push({ text: '全身', tone: 'part' })
  if (info.sub && info.sub !== info.part) tags.push({ text: info.sub })
  if (info.equip) tags.push({ text: info.equip })
  tags.push(
    kind === 'cardio'
      ? { text: '有氧', tone: 'cardio' }
      : kind === 'record'
        ? { text: '计时', tone: 'record' }
        : { text: '力量' }
  )
  if (movement.singleSide) tags.push({ text: '单边', tone: 'soft' })
  return tags
}

const cardioSeconds = (movement: DraftMovement) =>
  movement.sets.reduce((sum, set) => sum + parseDuration(set.duration || ''), 0)

const cardVolumeText = (movement: DraftMovement) => {
  const kind = moveKind(movement)
  if (kind === 'cardio' || kind === 'record') {
    const text = formatCardioDuration(cardioSeconds(movement))
    return text || (kind === 'record' ? '仅计时' : '有氧')
  }
  if (hideVolume.value) return '--'
  return `${formatVolume(movementDoneVolume(movement), true)}/${formatVolume(movementTargetVolume(movement), true)}`
}

/** ===== 动作历史：跳转独立页面 ===== */
const openMoveHistory = (movement: DraftMovement) => {
  const kind = resolveMovementKind(movement)
  const params = [
    `key=${encodeURIComponent(movement.key || '')}`,
    `name=${encodeURIComponent(movement.name || '')}`,
    `unit=${encodeURIComponent(movement.unit || '')}`,
    `kind=${encodeURIComponent(kind)}`,
  ].join('&')
  uni.navigateTo({ url: `/pages/workout/move-history/index?${params}` })
}

const toggleExpand = (index: number) => {
  expanded.value = expanded.value === index ? -1 : index
}

/** ===== 休息计时 ===== */
const restOpen = ref(false)
const restMin = ref(false)
const restTotal = ref(60)
const restLeft = ref(60)
let restTimer: ReturnType<typeof setInterval> | null = null

const restClock = computed(() => formatDuration(restLeft.value))

const restPercent = computed(() => {
  if (!restTotal.value) return 0
  return Math.max(0, Math.min(100, (restLeft.value / restTotal.value) * 100))
})

const ringStyle = computed(() => {
  const p = restPercent.value
  return { background: `conic-gradient(#007aff 0% ${p}%, #3a3a3c ${p}% 100%)` }
})

const ballRingStyle = computed(() => {
  const p = restPercent.value
  return { background: `conic-gradient(#007aff 0% ${p}%, #2c2c2e ${p}% 100%)` }
})

const stopRestClock = () => {
  if (restTimer) {
    clearInterval(restTimer)
    restTimer = null
  }
}

const speak = (text: string) => {
  if (!voiceOn.value) return
  try {
    const g = globalThis as any
    const w = g.window || g
    if (w?.speechSynthesis && w?.SpeechSynthesisUtterance) {
      const utter = new w.SpeechSynthesisUtterance(text)
      utter.lang = 'zh-CN'
      w.speechSynthesis.speak(utter)
    }
  } catch {
    /* 播报失败不影响计时 */
  }
}

const doVibrate = () => {
  if (!vibrateOn.value) return
  try {
    const ret = uni.vibrateLong({} as any) as any
    if (ret && typeof ret.catch === 'function') ret.catch(() => {})
  } catch {
    /* 部分端不支持震动 */
  }
}

const startRest = (seconds: number) => {
  const total = Math.max(5, Math.round(seconds || 60))
  stopRestClock()
  restTotal.value = total
  restLeft.value = total
  restOpen.value = true
  restMin.value = false
  restTimer = setInterval(() => {
    if (restLeft.value <= 0) {
      stopRestClock()
      return
    }
    restLeft.value -= 1
    if (restLeft.value <= 0) {
      stopRestClock()
      doVibrate()
      speak('休息结束')
    }
  }, 1000)
}

const adjustRest = (delta: number) => {
  if (delta > 0) {
    restLeft.value += delta
    if (restLeft.value > restTotal.value) restTotal.value = restLeft.value
  } else {
    restLeft.value = Math.max(0, restLeft.value + delta)
  }
}

const finishRest = () => {
  stopRestClock()
  restOpen.value = false
  restMin.value = false
}

/** ===== 组操作 ===== */
const toggleSet = (mi: number, si: number) => {
  const movement = draft.value[mi]
  const set = movement?.sets[si]
  if (!set) return
  const session = timerSession.value
  if (session && session.mi === mi && session.si === si) settleSetTimerSession()
  set.done = !set.done
  if (set.done) {
    if (mode.value === 'work' && !running.value) {
      running.value = true
      startElapsedClock()
    }
    // 官方有氧 / 计时动作不启动组间休息计时
    if (moveKind(movement) !== 'weight') {
      set.timeText = ''
      return
    }
    const seconds = movement.restTime || 60
    set.timeText = formatDuration(seconds)
    startRest(seconds)
    speak(`${movement.name}完成一组，开始休息`)
  } else {
    set.timeText = ''
  }
}

const addSet = (mi: number) => {
  draft.value[mi]?.sets.push({ weight: '', reps: '', done: false })
}

const setMenu = ref<{ mi: number; si: number } | null>(null)
const moveMenu = ref<number | null>(null)

const currentSet = computed(() => {
  if (!setMenu.value) return null
  return draft.value[setMenu.value.mi]?.sets[setMenu.value.si] || null
})

const openSetMenu = (mi: number, si: number) => {
  setMenu.value = { mi, si }
}

const manualRest = () => {
  const menu = setMenu.value
  setMenu.value = null
  if (!menu) return
  startRest(draft.value[menu.mi]?.restTime || 60)
}

const copySet = () => {
  const menu = setMenu.value
  setMenu.value = null
  if (!menu) return
  const movement = draft.value[menu.mi]
  const set = movement?.sets[menu.si]
  if (!movement || !set) return
  const copy: DraftSet = { weight: set.weight, reps: set.reps, done: false, warm: set.warm, duration: set.duration }
  movement.sets.splice(menu.si + 1, 0, copy)
}

const toggleWarmSet = () => {
  const menu = setMenu.value
  setMenu.value = null
  if (!menu) return
  const set = draft.value[menu.mi]?.sets[menu.si]
  if (set) set.warm = !set.warm
}

const dropSet = () => {
  const menu = setMenu.value
  setMenu.value = null
  if (!menu) return
  const movement = draft.value[menu.mi]
  const set = movement?.sets[menu.si]
  if (!movement || !set) return
  const weight = parseFloat(set.weight) || 0
  const nextWeight = weight > 0 ? String(Math.max(0, Math.round(weight * 0.8 * 2) / 2)) : ''
  movement.sets.splice(menu.si + 1, 0, { weight: nextWeight, reps: set.reps, done: false, duration: set.duration })
}

const deleteSet = () => {
  const menu = setMenu.value
  setMenu.value = null
  if (!menu) return
  const session = timerSession.value
  if (session && session.mi === menu.mi) {
    if (session.si === menu.si) cancelSetTimerSession()
    else settleSetTimerSession()
  }
  draft.value[menu.mi]?.sets.splice(menu.si, 1)
}

/** ===== 动作菜单 ===== */
const openMoveMenu = (mi: number) => {
  moveMenu.value = mi
}

const restSetIndex = ref<number | null>(null)
const restWarmInput = ref('60')
const restNormalInput = ref('60')

const openRestSet = () => {
  const index = moveMenu.value
  moveMenu.value = null
  if (index === null) return
  restSetIndex.value = index
  restWarmInput.value = '60'
  restNormalInput.value = String(draft.value[index]?.restTime || 60)
}

const confirmRestSet = () => {
  if (restSetIndex.value === null) return
  const movement = draft.value[restSetIndex.value]
  if (movement) movement.restTime = parseInt(restNormalInput.value, 10) || 0
  restSetIndex.value = null
}

const sortOpen = ref(false)
const sortList = ref<DraftMovement[]>([])

const openSort = () => {
  sortList.value = draft.value.map((movement) => ({ ...movement, sets: movement.sets.map((set) => ({ ...set })) }))
  sortOpen.value = true
  moveMenu.value = null
}

const moveSort = (index: number, delta: number) => {
  const target = index + delta
  if (target < 0 || target >= sortList.value.length) return
  const list = sortList.value.slice()
  const [item] = list.splice(index, 1)
  list.splice(target, 0, item)
  sortList.value = list
}

const saveSort = () => {
  if (timerSession.value) settleSetTimerSession()
  draft.value = sortList.value
  sortOpen.value = false
  expanded.value = -1
}

const pickPurpose = ref<'add' | 'replace'>('add')
const replaceIndex = ref(-1)

const replaceMovement = () => {
  const index = moveMenu.value
  moveMenu.value = null
  if (index === null) return
  replaceIndex.value = index
  pickPurpose.value = 'replace'
  openExercisePicker(false)
}

const deleteMovement = () => {
  const index = moveMenu.value
  moveMenu.value = null
  if (index === null) return
  uni.showModal({
    title: '删除动作',
    content: `确定删除「${draft.value[index]?.name || ''}」吗？该动作已完成的组也会一起移除`,
    success: (res) => {
      if (!res.confirm) return
      if (timerSession.value) {
        if (timerSession.value.mi === index) cancelSetTimerSession()
        else settleSetTimerSession()
      }
      draft.value.splice(index, 1)
      expanded.value = -1
    },
  })
}

const addMovement = () => {
  pickPurpose.value = 'add'
  openExercisePicker(true)
}

/** ===== 设置 / 最小化 / 完成 ===== */
const finishOpen = ref(false)
const settingsOpen = ref(false)
const noteOpen = ref(false)

const toggleVoice = () => {
  voiceOn.value = !voiceOn.value
  uni.showToast({ title: voiceOn.value ? '语音播报已开启' : '语音播报已关闭', icon: 'none' })
}

const persistActive = () => {
  if (mode.value !== 'work' || !template.value) return
  syncElapsed()
  saveActiveSession({
    startedAt: startedAt.value,
    elapsed: elapsed.value,
    running: running.value,
    savedAt: Date.now(),
    title: title.value,
    color: color.value,
    note: note.value,
    template: template.value,
    draft: JSON.parse(JSON.stringify(draft.value)) as DraftMovement[],
  })
}

const backToPrev = () => {
  if (getCurrentPages().length > 1) uni.navigateBack()
  else uni.reLaunch({ url: '/pages/template/index' })
}

const minimize = () => {
  if (mode.value === 'edit') {
    saveEditAndBack()
    return
  }
  if (timerSession.value) settleSetTimerSession()
  persistActive()
  closed = true
  backToPrev()
}

const deleteTraining = () => {
  settingsOpen.value = false
  uni.showModal({
    title: '删除训练',
    content:
      mode.value === 'edit'
        ? '删除后不可恢复，确定删除这条训练记录吗？'
        : '删除后本次训练进度将丢失，确定删除吗？',
    confirmText: '删除',
    confirmColor: '#ff3b30',
    success: (res) => {
      if (!res.confirm) return
      if (timerSession.value) cancelSetTimerSession()
      if (mode.value === 'edit' && baseTrain.value) deleteLocalTrain(baseTrain.value.id)
      clearActiveSession()
      closed = true
      backToPrev()
    },
  })
}

const saveAndBack = () => {
  settingsOpen.value = false
  if (timerSession.value) settleSetTimerSession()
  if (mode.value === 'edit') {
    saveEditAndBack()
    return
  }
  persistActive()
  closed = true
  uni.showToast({ title: '训练已保存，可继续', icon: 'none' })
  setTimeout(backToPrev, 250)
}

const finishWorkout = (share = false) => {
  finishOpen.value = false
  if (timerSession.value) settleSetTimerSession()
  if (mode.value === 'edit') {
    saveEditAndBack()
    return
  }
  const tpl = template.value
  if (!tpl) return
  const endedAt = startedAt.value + elapsed.value * 1000
  const named: WorkoutTemplate = { ...tpl, name: title.value.trim() || tpl.name, color: color.value || tpl.color }
  const train = buildTrainFromDraft(named, draft.value, startedAt.value, endedAt)
  if (!train) {
    clearActiveSession()
    closed = true
    uni.showToast({ title: '未完成任何组，本次训练已丢弃', icon: 'none' })
    setTimeout(backToPrev, 700)
    return
  }
  train.note = note.value || ''
  train.duration = Math.max(1, elapsed.value)
  upsertLocalTrain(train)
  clearActiveSession()
  closed = true
  uni.showToast({ title: share ? '训练已保存，可到历史查看' : '训练已保存', icon: 'none' })
  setTimeout(backToPrev, 600)
}

const saveEditAndBack = () => {
  if (timerSession.value) settleSetTimerSession()
  const base = baseTrain.value
  if (!base) {
    backToPrev()
    return
  }
  if (!countDoneSets(draft.value)) {
    uni.showModal({
      title: '没有已完成的组',
      content: '是否删除这条训练记录？',
      confirmText: '删除',
      confirmColor: '#ff3b30',
      success: (res) => {
        if (!res.confirm) return
        deleteLocalTrain(base.id)
        closed = true
        backToPrev()
      },
    })
    return
  }
  const updated = applyDraftToTrain(base, draft.value, title.value, note.value)
  updated.duration = Math.max(1, elapsed.value)
  if (updated.start) updated.end = updated.start + updated.duration * 1000
  updated.calorie = estimateTrainCalories(updated)
  upsertLocalTrain(updated)
  closed = true
  uni.showToast({ title: '已保存', icon: 'none' })
  setTimeout(backToPrev, 300)
}

/** ===== 初始化 ===== */
const initNew = (tpl: WorkoutTemplate, factor: number) => {
  mode.value = 'work'
  cancelSetTimerSession()
  template.value = { ...tpl, name: tpl.name }
  title.value = tpl.name
  color.value = tpl.color || '#4c8bf5'
  note.value = ''
  draft.value = createDraft(tpl, factor)
  startedAt.value = Date.now()
  elapsed.value = 0
  running.value = false
  runStartedAt = 0
  runBaseElapsed = 0
  expanded.value = -1
}

const restoreActive = (active: ReturnType<typeof getActiveSession>) => {
  if (!active) return
  mode.value = 'work'
  cancelSetTimerSession()
  template.value = active.template
  title.value = active.title
  color.value = active.color || active.template.color || '#4c8bf5'
  note.value = active.note || ''
  startedAt.value = active.startedAt || Date.now()
  // 运行中：把最小化/后台期间经过的时间也补回来
  const restoredElapsed = getActiveSessionElapsed(active)
  elapsed.value = restoredElapsed
  running.value = !!active.running
  runStartedAt = 0
  runBaseElapsed = restoredElapsed
  if (running.value) startElapsedClock()
  draft.value = active.draft
  expanded.value = -1
}

const initEdit = (train: HistoryTrain) => {
  mode.value = 'edit'
  cancelSetTimerSession()
  baseTrain.value = train
  template.value = trainToTemplate(train, 'edit', train.title)
  title.value = train.title
  color.value = train.color || '#4c8bf5'
  note.value = train.note || ''
  draft.value = draftFromTrain(train)
  startedAt.value = train.start || Date.now()
  elapsed.value = train.duration || 0
  running.value = false
  runStartedAt = 0
  runBaseElapsed = elapsed.value
  expanded.value = -1
}

onLoad((options) => {
  clockTimer = setInterval(syncElapsed, 1000)

  scanCachedAssets().then(() => {
    tick.value++
  })

  const editId = String(options?.editTrainId || '')
  if (editId) {
    const trains = getCachedHistory()?.trains || []
    const found = trains.find((item) => item.id === editId)
    if (found) {
      initEdit(found)
      return
    }
    uni.showToast({ title: '训练记录不存在', icon: 'none' })
    setTimeout(backToPrev, 600)
    return
  }

  const active = getActiveSession()

  if (options?.resume) {
    if (active) {
      restoreActive(active)
      return
    }
    uni.showToast({ title: '没有进行中的训练', icon: 'none' })
    setTimeout(backToPrev, 600)
    return
  }

  const tpl = getTemplate(String(options?.templateId || ''))
  if (!tpl) {
    uni.showToast({ title: '模板不存在', icon: 'none' })
    setTimeout(backToPrev, 600)
    return
  }

  const parsedFactor = parseFloat(String(options?.factor || '1'))
  const factor = Number.isFinite(parsedFactor) ? Math.min(2, Math.max(0.1, parsedFactor)) : 1

  if (active && active.template?.id === tpl.id && active.draft?.length) {
    uni.showModal({
      title: '继续上次训练？',
      content: `「${active.title || tpl.name}」还没有结束，已完成 ${countDoneSets(active.draft)} 组`,
      confirmText: '继续训练',
      cancelText: '重新开始',
      success: (res) => {
        if (res.confirm) restoreActive(active)
        else {
          clearActiveSession()
          initNew(tpl, factor)
        }
      },
    })
    return
  }

  clearActiveSession()
  initNew(tpl, factor)
})

onShow(async () => {
  syncElapsed()
  await scanCachedAssets()
  tick.value++
  const picked = takePickerResult()
  if (!picked?.length) return
  if (pickPurpose.value === 'replace' && replaceIndex.value >= 0) {
    const target = draft.value[replaceIndex.value]
    if (target) {
      if (timerSession.value && timerSession.value.mi === replaceIndex.value) cancelSetTimerSession()
      applyMovementMeta(target, picked[0])
      tick.value++
    }
    return
  }
  picked.forEach((item) => draft.value.push(createDraftMovement(item, 4)))
  expanded.value = draft.value.length - 1
  uni.showToast({ title: `已添加 ${picked.length} 个动作`, icon: 'none' })
})

/** 应用退到后台时保存现场，避免进程被系统回收后进度丢失；运行中时长会在回来时按时间戳续上 */
onHide(() => {
  if (closed || mode.value !== 'work') return
  persistActive()
})

onUnload(() => {
  if (timerSession.value) settleSetTimerSession()
  else stopTimerSessionTick()
  if (clockTimer) {
    clearInterval(clockTimer)
    clockTimer = null
  }
  stopRestClock()
  if (!closed) persistActive()
})
</script>

<style lang="scss" scoped>
$blue: #007aff;
$text-main: #111111;
$text-gray: #8e8e93;
$text-soft: #9a9a9e;
$cell-bg: #ebebf0;

.page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background:
    radial-gradient(120% 52% at 50% 0%, #e5effc 0%, rgba(229, 239, 252, 0) 64%),
    linear-gradient(180deg, #f1f5fa 0%, #f4f5f7 46%, #f5f6f8 100%);
}

/* ===== 头部 ===== */
.head {
  flex-shrink: 0;
  padding: 28rpx 28rpx 24rpx;

  &__timer-row {
    display: flex;
    align-items: center;
  }

  &__timer {
    font-size: 84rpx;
    font-weight: 600;
    line-height: 1.08;
    letter-spacing: -2rpx;
    color: #1c1c1e;
    font-variant-numeric: tabular-nums;

    &--run {
      color: $blue;
    }
  }

  &__play {
    width: 56rpx;
    height: 56rpx;
    margin-left: 20rpx;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.78);
    border: 1rpx solid rgba(15, 23, 42, 0.04);
    box-shadow: 0 4rpx 12rpx rgba(15, 23, 42, 0.06);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: transform 0.15s ease, opacity 0.15s ease;

    &:active {
      transform: scale(0.94);
      opacity: 0.86;
    }
  }

  &__play-tri {
    width: 0;
    height: 0;
    margin-left: 5rpx;
    border-top: 13rpx solid transparent;
    border-bottom: 13rpx solid transparent;
    border-left: 18rpx solid #5f6670;
  }

  &__play-pause {
    display: flex;
    align-items: center;
  }

  &__play-bar {
    width: 6rpx;
    height: 20rpx;
    margin: 0 2rpx;
    border-radius: 3rpx;
    background: $blue;
  }

  &__done {
    margin-left: auto;
    min-width: 120rpx;
    height: 68rpx;
    padding: 0 28rpx;
    box-sizing: border-box;
    border-radius: 999rpx;
    background: linear-gradient(180deg, #2f97ff 0%, #007aff 100%);
    box-shadow: 0 8rpx 20rpx rgba(0, 122, 255, 0.22);
    color: #ffffff;
    font-size: 28rpx;
    font-weight: 500;
    letter-spacing: 1rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.15s ease, opacity 0.15s ease;

    &:active {
      transform: scale(0.96);
      opacity: 0.86;
    }
  }

  &__title-row {
    display: flex;
    align-items: center;
    margin-top: 26rpx;
  }

  &__pen {
    width: 30rpx;
    height: 30rpx;
    margin-right: 12rpx;
    flex-shrink: 0;
    opacity: 0.72;
    background-repeat: no-repeat;
    background-position: center;
    background-size: contain;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23111111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 20h9'/%3E%3Cpath d='M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z'/%3E%3C/svg%3E");
  }

  &__title {
    flex: 1;
    min-width: 0;
    height: 54rpx;
    padding: 0;
    font-size: 34rpx;
    font-weight: 500;
    color: #1c1c1e;
    letter-spacing: 0.2rpx;
  }

  &__stats {
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    margin-left: 16rpx;
  }

  &__stat {
    font-size: 22rpx;
    line-height: 1.55;
    color: #8a8a90;
    letter-spacing: 0.2rpx;
  }
}

/* ===== 列表容器 ===== */
.sheet {
  flex: 1;
  min-height: 0;
  border-radius: 36rpx 36rpx 0 0;
  background: #f4f6f9;
  box-shadow: inset 0 1rpx 0 rgba(255, 255, 255, 0.9);
  overflow: hidden;
}

.body {
  height: 100%;
  padding: 20rpx $commonPadding 0;
  box-sizing: border-box;
}

.card {
  margin-bottom: 16rpx;
  padding: 22rpx;
  border-radius: 28rpx;
  background: rgba(255, 255, 255, 0.97);
  border: 1rpx solid rgba(15, 23, 42, 0.035);
  box-shadow:
    0 2rpx 4rpx rgba(15, 23, 42, 0.02),
    0 12rpx 28rpx rgba(15, 23, 42, 0.045);

  &__head {
    display: flex;
    align-items: center;
  }

  &__thumb {
    width: 132rpx;
    height: 132rpx;
    flex-shrink: 0;
    margin-right: 18rpx;
    border-radius: 22rpx;
    background: linear-gradient(145deg, #fafbfd 0%, #f1f4f8 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  &__img {
    width: 124rpx;
    height: 124rpx;
  }

  &__ph {
    font-size: 46rpx;
    color: $text-gray;
  }

  &__main {
    flex: 1;
    min-width: 0;
  }

  &__line {
    display: flex;
    align-items: center;
  }

  &__name {
    flex: 1;
    min-width: 0;
    font-size: 36rpx;
    font-weight: 500;
    color: #1c1c1e;
    letter-spacing: 0.2rpx;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__volume {
    flex-shrink: 0;
    margin-left: 10rpx;
    font-size: 24rpx;
    color: #9a9aa0;
    font-variant-numeric: tabular-nums;
  }

  &__divider {
    width: 2rpx;
    height: 26rpx;
    margin: 0 14rpx;
    background: #e7e8ec;
  }

  &__gear {
    flex-shrink: 0;
    font-size: 40rpx;
    line-height: 1;
    color: #4d9dff;
  }

  &__tags {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    margin-top: 8rpx;
    margin-bottom: -4rpx;
  }

  &__tag {
    height: 30rpx;
    padding: 0 10rpx;
    margin-right: 6rpx;
    margin-bottom: 4rpx;
    border-radius: 999rpx;
    background: #f3f5f8;
    color: #7c8798;
    font-size: 19rpx;
    font-weight: 500;
    letter-spacing: 0.2rpx;
    line-height: 30rpx;

    &:last-child {
      margin-right: 0;
    }

    &--part {
      background: #ffffff;
      border: 1rpx solid #e3e9f1;
      box-sizing: border-box;
      color: #566477;
    }

    &--cardio {
      background: #eaf3ff;
      color: #4c7fe8;
    }

    &--record {
      background: #edf7f2;
      color: #3d896f;
    }

    &--soft {
      background: #f1f4f9;
      color: #8791a3;
    }
  }

  &__sets {
    display: block;
    margin-top: 10rpx;
    font-size: 24rpx;
    color: #8e8e93;
  }

  &__dots {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    margin-top: 12rpx;
  }

  &__dot {
    width: 12rpx;
    height: 12rpx;
    margin: 0 10rpx 4rpx 0;
    border-radius: 50%;
    background: #d8dbe1;

    &--on {
      background: linear-gradient(180deg, #2f97ff 0%, #007aff 100%);
    }
  }
}

.card--open {
  padding-bottom: 22rpx;
}

.panel {
  margin-top: 18rpx;

  &__note {
    height: 66rpx;
    padding: 0 $smallPadding;
    font-size: 32rpx;
    color: $text-main;
  }

  &__note-ph {
    color: #a8a8ad;
    font-size: 32rpx;
  }
}

.clock-chip {
  display: inline-flex;
  align-items: center;
  height: 70rpx;
  padding: 0 $commonPadding 0 $smallPadding;
  margin: 6rpx 0 20rpx;
  border-radius: 35rpx;
  background: #e9e9ee;

  &__tick {
    width: 40rpx;
    height: 40rpx;
    line-height: 40rpx;
    text-align: center;
    border-radius: 50%;
    background: #c9c9cf;
    color: #ffffff;
    font-size: 24rpx;
    margin-right: 10rpx;
  }

  &__text {
    font-size: 30rpx;
    color: #3a3a3c;
  }

  &--on .clock-chip__tick {
    background: $blue;
  }
}

.set-block {
  margin-bottom: 14rpx;
}

.set-row {
  display: flex;
  align-items: center;
  margin-bottom: 0;

  &__index {
    width: 92rpx;
    height: 96rpx;
    line-height: 96rpx;
    flex-shrink: 0;
    margin-right: 10rpx;
    text-align: center;
    border-radius: 20rpx;
    background: $cell-bg;
    font-size: 38rpx;
    font-weight: 600;
    color: $text-main;

    &--warm {
      color: #f29a1f;
      font-size: 30rpx;
    }
  }

  &__tail {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
    padding-left: $smallPadding;
  }

  &__time {
    font-size: 22rpx;
    color: #3a3a3c;
    line-height: 1.2;
    margin-bottom: 6rpx;
    font-variant-numeric: tabular-nums;
  }

  &__more {
    height: 44rpx;
    padding: 0 $smallPadding;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__dots {
    color: $blue;
    font-size: 36rpx;
    line-height: 1;
  }
}

.set-cell {
  position: relative;
  width: 112rpx;
  height: 96rpx;
  margin-right: 10rpx;
  flex-shrink: 0;
  border-radius: 20rpx;
  background: $cell-bg;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  &--wide {
    flex: 1;
    width: auto;
    min-width: 0;
  }

  &__unit {
    position: absolute;
    left: 12rpx;
    top: 10rpx;
    font-size: 20rpx;
    line-height: 1;
    color: $text-gray;
  }

  &__input {
    width: 100%;
    height: 100%;
    padding-top: $commonPadding;
    box-sizing: border-box;
    text-align: center;
    font-size: 36rpx;
    font-weight: 500;
    color: $text-main;

    &--sm {
      font-size: 26rpx;
      padding-top: $commonPadding;
    }
  }

  &__ph {
    color: #b0b0b5;
    font-size: 22rpx;
  }

  &__value {
    padding-top: $commonPadding;
    font-size: 34rpx;
    font-weight: 500;
    line-height: 1;
    color: $text-main;
    font-variant-numeric: tabular-nums;

    &--sm {
      padding-top: $commonPadding;
      font-size: 26rpx;
    }

    &--ph {
      color: #b0b0b5;
      font-size: 22rpx;
      font-weight: 400;
    }
  }

  &--done {
    background: $blue;

    .set-cell__unit {
      color: rgba(255, 255, 255, 0.75);
    }

    .set-cell__input,
    .set-cell__value {
      color: #ffffff;
    }
  }
}

/* 有氧 / 计时动作操作按钮 */
.timer-actions {
  display: flex;
  align-items: center;
  margin-top: 10rpx;
  margin-left: 102rpx;

  &__btn {
    flex: 1;
    height: 66rpx;
    margin-right: 10rpx;
    border-radius: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 26rpx;
    font-weight: 600;
    box-sizing: border-box;

    &:last-child {
      margin-right: 0;
    }

    &--primary {
      background: $blue;
      color: #ffffff;

      &:active {
        opacity: 0.85;
      }
    }

    &--secondary {
      background: #f2f2f7;
      color: #1c1c1e;
      border: 2rpx solid rgba(0, 0, 0, 0.06);

      &:active {
        background: #e5e5ea;
      }
    }

    &--reset {
      flex: 0 0 116rpx;
      background: #f2f2f7;
      color: #8e8e93;
      border: 2rpx solid rgba(0, 0, 0, 0.06);

      &:active {
        background: #e5e5ea;
      }
    }
  }
}

/* ===== 开始计时弹窗（官方准备倒数 + 正计时） ===== */
.set-timer-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 999;
  padding: 0 $commonPadding;
  box-sizing: border-box;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
}

.set-timer-card {
  width: 90%;
  max-width: 680rpx;
  padding: $commonPadding;
  box-sizing: border-box;
  border-radius: 44rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.1);
  background: #1c1c1e;
  box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.5);

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    margin-bottom: 36rpx;
  }

  &__title {
    font-size: 34rpx;
    font-weight: 600;
    color: #f1f1f1;
    letter-spacing: 1rpx;
  }
}

.set-timer-min {
  width: 64rpx;
  height: 56rpx;
  border-radius: 20rpx;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;

  &__bar {
    width: 28rpx;
    height: 4rpx;
    border-radius: 2rpx;
    background: #ffffff;
  }
}

.set-timer-prepare {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: $smallPadding 0;
}

.set-timer-ring {
  width: 440rpx;
  height: 440rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;

  &__inner {
    width: 392rpx;
    height: 392rpx;
    border-radius: 50%;
    background: #1c1c1e;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  &__label {
    font-size: 28rpx;
    font-weight: 600;
    color: #f1f1f1;
    margin-bottom: 10rpx;
  }

  &__count {
    font-size: 92rpx;
    font-weight: 700;
    line-height: 1.1;
    color: #ffffff;
    font-variant-numeric: tabular-nums;
  }

  &__pill {
    margin-top: 18rpx;
    padding: $smallPadding $commonPadding;
    border-radius: 40rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.2);
    background: rgba(255, 255, 255, 0.15);
    font-size: 24rpx;
    font-weight: 600;
    color: #ffffff;
    letter-spacing: 1rpx;
  }
}

.set-timer-clock {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: $smallPadding 0;

  &__time {
    margin: 38rpx 0 34rpx;
    font-size: 124rpx;
    font-weight: 700;
    line-height: 1.05;
    color: #f7fff9;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0;
  }
}

.set-timer-badge {
  display: flex;
  align-items: center;
  padding: $smallPadding $commonPadding;
  border-radius: 32rpx;
  border: 2rpx solid rgba(52, 199, 89, 0.35);
  background: rgba(52, 199, 89, 0.14);

  &__dot {
    width: 14rpx;
    height: 14rpx;
    border-radius: 50%;
    background: #34c759;
    margin-right: 12rpx;
  }

  &__text {
    font-size: 26rpx;
    font-weight: 700;
    color: #b7f4c7;
  }
}

.set-timer-meta {
  display: flex;
  align-items: stretch;
  width: 100%;
  padding: $smallPadding;
  box-sizing: border-box;
  border-radius: 20rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.08);

  &__item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: $smallPadding;
    border-radius: 16rpx;

    &--alert {
      background: rgba(52, 199, 89, 0.09);
    }
  }

  &__label {
    font-size: 22rpx;
    color: rgba(255, 255, 255, 0.58);
    margin-bottom: 6rpx;
  }

  &__value {
    font-size: 26rpx;
    font-weight: 700;
    color: #ffffff;

    &--alert {
      color: #b7f4c7;
    }
  }

  &__value-row {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__chevron {
    font-size: 30rpx;
    font-weight: 700;
    line-height: 1;
    color: rgba(183, 244, 199, 0.75);
    margin-left: 6rpx;
  }

  &__divider {
    width: 2rpx;
    align-self: center;
    height: 68rpx;
    background: rgba(255, 255, 255, 0.14);
    margin: 0 8rpx;
  }
}

.set-timer-btn {
  margin-top: 44rpx;
  min-width: 220rpx;
  height: 84rpx;
  padding: 0 $commonPadding;
  box-sizing: border-box;
  border-radius: 42rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;

  &:active {
    opacity: 0.85;
  }

  &--skip {
    background: #ff6b6b;
  }

  &--done {
    background: #00c851;
  }
}

.set-timer-live {
  display: flex;
  align-items: center;
  padding: $smallPadding;
  border-radius: 26rpx;
  border: 2rpx solid rgba(52, 199, 89, 0.35);
  background: rgba(52, 199, 89, 0.14);

  &__dot {
    width: 10rpx;
    height: 10rpx;
    border-radius: 50%;
    background: #34c759;
    margin-right: 10rpx;
  }

  &__text {
    font-size: 24rpx;
    font-weight: 700;
    color: #b7f4c7;
    font-variant-numeric: tabular-nums;
  }
}

.set-timer-alert {
  &__desc {
    display: block;
    font-size: 24rpx;
    line-height: 1.45;
    color: rgba(255, 255, 255, 0.68);
    margin-bottom: 28rpx;
  }

  &__input-box {
    display: flex;
    align-items: center;
    height: 88rpx;
    padding: 0 $smallPadding;
    border-radius: 20rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.16);
    background: rgba(255, 255, 255, 0.08);
    margin-bottom: 24rpx;
  }

  &__input {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0;
    font-size: 36rpx;
    font-weight: 700;
    color: #ffffff;
  }

  &__ph {
    color: rgba(255, 255, 255, 0.38);
    font-size: 26rpx;
  }

  &__unit {
    font-size: 26rpx;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.65);
    margin-left: 12rpx;
  }

  &__badge {
    margin-left: 16rpx;
    padding: $smallPadding;
    border-radius: 14rpx;
    background: rgba(52, 199, 89, 0.16);
  }

  &__badge-text {
    font-size: 24rpx;
    font-weight: 700;
    color: #b7f4c7;
  }

  &__presets {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    margin-bottom: 18rpx;
  }

  &__preset {
    width: 31%;
    height: 72rpx;
    margin-bottom: 14rpx;
    box-sizing: border-box;
    border-radius: 18rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.12);
    background: rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24rpx;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.82);

    &--on {
      border-color: #00c851;
      background: rgba(0, 200, 81, 0.2);
      color: #b7f4c7;
      font-weight: 700;
    }
  }

  &__actions {
    display: flex;
    align-items: center;
    margin-top: 8rpx;
  }

  &__action {
    flex: 1;
    height: 76rpx;
    border-radius: 38rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28rpx;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.85);

    &--cancel {
      background: rgba(255, 255, 255, 0.12);
      margin-right: 16rpx;
    }

    &--save {
      background: #00c851;
      color: #ffffff;
      font-weight: 700;
    }
  }
}

.set-timer-pill {
  position: fixed;
  z-index: 1000;
  display: flex;
  align-items: center;
  height: 84rpx;
  padding: 0 $commonPadding;
  box-sizing: border-box;
  border-radius: 44rpx;
  border: 2rpx solid #00c851;
  background: #1c1c1e;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.3);

  &--prep {
    border-color: #fc6060;

    .set-timer-pill__dot {
      background: #fc6060;
    }
  }

  &--work {
    border-color: #00c851;

    .set-timer-pill__dot {
      background: #00c851;
    }
  }

  &__dot {
    width: 16rpx;
    height: 16rpx;
    border-radius: 50%;
    margin-right: 16rpx;
    flex-shrink: 0;
  }

  &__text {
    font-size: 30rpx;
    font-weight: 600;
    color: #ffffff;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
}

.set-check {
  width: 116rpx;
  height: 96rpx;
  margin-right: 8rpx;
  flex-shrink: 0;
  border-radius: 20rpx;
  background: $cell-bg;
  display: flex;
  align-items: center;
  justify-content: center;

  &__tick {
    font-size: 52rpx;
    font-weight: 300;
    line-height: 1;
    color: #b9b9bf;
  }

  &--done {
    background: $blue;

    .set-check__tick {
      color: #ffffff;
    }
  }
}

.set-actions {
  display: flex;
  align-items: center;
  margin-top: 8rpx;

  &__btn {
    flex: 1;
    height: 68rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 16rpx;
    background: #f2f4f8;
    border: 1rpx solid rgba(15, 23, 42, 0.03);
    color: #3a3d45;
    font-size: 26rpx;
    font-weight: 500;
    box-sizing: border-box;
    transition: background 0.15s ease, opacity 0.15s ease;

    &:first-child {
      margin-right: 14rpx;
    }

    &:active {
      background: #e8ebf0;
      opacity: 0.86;
    }
  }

  &__plus {
    margin-right: 6rpx;
    font-size: 30rpx;
    font-weight: 400;
    line-height: 1;
  }
}

.empty-tip {
  padding: $commonPadding 0;
  text-align: center;
  font-size: 26rpx;
  color: $text-gray;
}

.tail {
  height: 40rpx;
}


/* ===== 底部栏 ===== */
.footer {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  padding: 14rpx 20rpx calc(14rpx + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.96);
  border-top: 1rpx solid rgba(15, 23, 42, 0.05);
  box-shadow: 0 -8rpx 24rpx rgba(15, 23, 42, 0.04);

  &__item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 4rpx 0;
    transition: opacity 0.15s ease;

    &:active {
      opacity: 0.66;
    }
  }

  &__ico {
    width: 44rpx;
    height: 44rpx;
    opacity: 0.78;
    background-repeat: no-repeat;
    background-position: center;
    background-size: contain;

    &--min {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%232c2c2e' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='3' width='18' height='18' rx='4'/%3E%3Cpath d='M20 4l-5 5M15 5v4h4M4 20l5-5M9 19v-4H5'/%3E%3C/svg%3E");
    }

    &--note {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%232c2c2e' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6'/%3E%3Cpath d='M8 8h6M8 13h4'/%3E%3Cpath d='M17.5 12.5l3.5 3.5-4.5 4.5H13v-3.5z'/%3E%3C/svg%3E");
    }

    &--set {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%232c2c2e'%3E%3Crect x='3' y='3' width='7.5' height='7.5' rx='2'/%3E%3Crect x='13.5' y='3' width='7.5' height='7.5' rx='2'/%3E%3Crect x='3' y='13.5' width='7.5' height='7.5' rx='2'/%3E%3Crect x='13.5' y='13.5' width='7.5' height='7.5' rx='2'/%3E%3C/svg%3E");
    }
  }

  &__plus {
    width: 50rpx;
    height: 50rpx;
    line-height: 46rpx;
    text-align: center;
    border-radius: 50%;
    background: linear-gradient(180deg, #2f97ff 0%, #007aff 100%);
    box-shadow: 0 6rpx 14rpx rgba(0, 122, 255, 0.22);
    color: #ffffff;
    font-size: 38rpx;
    font-weight: 500;
  }

  &__label {
    margin-top: 5rpx;
    font-size: 22rpx;
    color: #6b6b70;
    letter-spacing: 0.2rpx;
  }
}

/* ===== 休息计时 ===== */
.rest-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 60;
  background: rgba(0, 0, 0, 0.62);
  display: flex;
  align-items: center;
  justify-content: center;
}

.rest-card {
  width: 576rpx;
  padding: $commonPadding;
  box-sizing: border-box;
  border-radius: 40rpx;
  background: #2c2c2e;

  &__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__pill {
    height: 64rpx;
    padding: 0 $commonPadding;
    border-radius: 18rpx;
    background: $blue;
    color: #ffffff;
    font-size: 28rpx;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;

    &--off {
      background: #48484a;
      color: #b0b0b5;
    }
  }

  &__title {
    display: block;
    margin-top: 30rpx;
    text-align: center;
    font-size: 36rpx;
    font-weight: 700;
    color: #ffffff;
  }

  &__actions {
    display: flex;
    align-items: center;
    margin-top: 44rpx;
  }

  &__adj {
    width: 130rpx;
    height: 88rpx;
    margin-right: 20rpx;
    border-radius: 18rpx;
    background: #000000;
    color: #ffffff;
    font-size: 32rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__ok {
    flex: 1;
    height: 88rpx;
    border-radius: 18rpx;
    background: $blue;
    color: #ffffff;
    font-size: 34rpx;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__tip {
    margin-top: 30rpx;
    padding: $commonPadding;
    border-radius: 22rpx;
    background: #ff9500;
    color: #ffffff;
    font-size: 27rpx;
    line-height: 1.5;
    font-weight: 500;
  }
}

.rest-ring {
  width: 380rpx;
  height: 380rpx;
  margin: 34rpx auto 0;
  border-radius: 50%;
  padding: $smallPadding;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;

  &__inner {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: #2c2c2e;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  &__time {
    font-size: 88rpx;
    font-weight: 500;
    color: #ffffff;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }

  &__dash {
    width: 56rpx;
    height: 4rpx;
    margin-top: 20rpx;
    border-radius: 2rpx;
    background: #6b6b70;
  }

  &__total {
    margin-top: 12rpx;
    font-size: 30rpx;
    color: #9a9a9e;
  }
}

.rest-ball {
  position: fixed;
  right: 14rpx;
  bottom: 160rpx;
  z-index: 55;
  width: 148rpx;
  height: 148rpx;
  border-radius: 50%;
  padding: $smallPadding;
  box-sizing: border-box;

  &__ring {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    padding: $smallPadding;
    box-sizing: border-box;
  }

  &__inner {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: #0d0d0f;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  &__time {
    font-size: 32rpx;
    font-weight: 600;
    color: #ffffff;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }

  &__total {
    margin-top: 2rpx;
    font-size: 22rpx;
    color: #b0b0b5;
  }
}

/* ===== 手动设置计时弹层（官方时/分/秒） ===== */
.timer-modal-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 95;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-start;
  justify-content: center;
}

.timer-modal {
  width: 100%;
  box-sizing: border-box;
  padding-top: env(safe-area-inset-top);
  border-radius: 0 0 40rpx 40rpx;
  background: #ffffff;
  overflow: hidden;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 104rpx;
    padding: 0 $commonPadding;
    border-bottom: 1rpx solid rgba(0, 0, 0, 0.08);
  }

  &__btn {
    min-width: 96rpx;
    font-size: 32rpx;
    color: $blue;

    &--save {
      text-align: right;
      font-weight: 600;
    }
  }

  &__title {
    font-size: 34rpx;
    font-weight: 600;
    color: #1c1c1e;
  }

  &__body {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: $commonPadding;
  }

  &__row {
    display: flex;
    align-items: flex-start;
    justify-content: center;
    width: 100%;
  }

  &__group {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin: 0 28rpx;
  }

  &__input {
    width: 144rpx;
    height: 104rpx;
    padding: 0;
    box-sizing: border-box;
    border-radius: 24rpx;
    border: 2rpx solid rgba(0, 0, 0, 0.14);
    background: #f2f2f7;
    text-align: center;
    font-size: 52rpx;
    font-weight: 600;
    color: #1c1c1e;
  }

  &__ph {
    color: #c7c7cc;
  }

  &__label {
    margin-top: 16rpx;
    font-size: 30rpx;
    font-weight: 500;
    color: rgba(0, 0, 0, 0.6);
  }

  &__hint {
    margin-top: 40rpx;
    font-size: 26rpx;
    color: #8e8e93;
  }
}

/* ===== 弹层通用 ===== */
.modal-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 70;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
}

/* ===== 完成弹窗 ===== */
.finish-card {
  width: 640rpx;
  padding: $commonPadding;
  box-sizing: border-box;
  border-radius: 44rpx;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;

  &__emoji {
    font-size: 140rpx;
    line-height: 1.1;
  }

  &__title {
    margin-top: 22rpx;
    font-size: 44rpx;
    font-weight: 700;
    color: #1c1c1e;
  }

  &__sub {
    margin-top: 22rpx;
    font-size: 34rpx;
    color: #8e8e93;
  }

  &__share {
    margin-top: 56rpx;
    min-width: 420rpx;
    height: 104rpx;
    padding: 0 $commonPadding;
    box-sizing: border-box;
    border-radius: 52rpx;
    background: $blue;
    color: #ffffff;
    font-size: 36rpx;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;

    &:active {
      opacity: 0.88;
    }
  }

  &__plain {
    margin-top: 44rpx;
    font-size: 36rpx;
    font-weight: 600;
    color: #8e8e93;
  }

  &__cancel {
    margin-top: 42rpx;
    font-size: 34rpx;
    color: #8e8e93;
  }
}

/* ===== 设置底部弹层 ===== */
.settings-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 75;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.settings-sheet {
  border-radius: 40rpx 40rpx 0 0;
  background: #f2f2f4;
  overflow: hidden;
  padding-bottom: env(safe-area-inset-bottom);
}

.settings-grid {
  display: flex;
  padding: $commonPadding $smallPadding;
}

.settings-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;

  &__box {
    width: 112rpx;
    height: 112rpx;
    border-radius: 26rpx;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;

    &--on {
      background: #e3efff;
      box-shadow: inset 0 0 0 3rpx $blue;
    }
  }

  &__emoji {
    font-size: 50rpx;
    line-height: 1;
  }

  &__label {
    margin-top: 16rpx;
    font-size: 25rpx;
    color: #333333;
  }
}

.settings-cancel {
  height: 120rpx;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  color: #111111;
}

/* ===== 写心得 ===== */
.note-page {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 85;
  display: flex;
  flex-direction: column;
  background: #f0f0f0;

  &__top {
    flex-shrink: 0;
    padding: $smallPadding $commonPadding 0;
  }

  &__back {
    width: 110rpx;
    height: 110rpx;
    border-radius: 50%;
    background: #d4d4d6;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32rpx;
    color: #111111;
  }

  &__input {
    flex: 1;
    width: 100%;
    padding: $commonPadding;
    box-sizing: border-box;
    font-size: 34rpx;
    line-height: 1.7;
    color: #111111;
  }

  &__ph {
    color: #a8a8ad;
    font-size: 34rpx;
    line-height: 1.7;
  }
}

/* ===== 菜单 ===== */
.menu-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 80;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.menu-card {
  width: 430rpx;
  margin-right: 30rpx;
  padding: $smallPadding 0;
  border-radius: 28rpx;
  background: #ffffff;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  height: 100rpx;
  padding: 0 $commonPadding;
  font-size: 32rpx;
  color: $text-main;

  &:active {
    background: #f5f5f5;
  }

  &--danger {
    border-top: 1rpx solid #ededed;
    color: #ff3b30;
  }

  &__ico {
    width: 44rpx;
    margin-right: 6rpx;
    font-size: 32rpx;

    &--blue {
      color: $blue;
    }

    &--red {
      color: #ff3b30;
    }
  }
}

/* ===== 组间休息设置 ===== */
.restset-card {
  width: 600rpx;
  padding: $commonPadding;
  box-sizing: border-box;
  border-radius: 36rpx;
  background: #ffffff;

  &__title {
    display: block;
    font-size: 34rpx;
    font-weight: 700;
    color: $text-main;
    text-align: center;
    line-height: 1.4;
  }

  &__label {
    display: block;
    margin-top: 30rpx;
    font-size: 28rpx;
    color: #6b6b70;
  }

  &__input {
    margin-top: 14rpx;
    height: 88rpx;
    padding: 0 $commonPadding;
    border-radius: 18rpx;
    background: #f0f0f3;
    font-size: 34rpx;
    color: $text-main;
  }

  &__actions {
    display: flex;
    margin-top: 44rpx;
  }

  &__cancel,
  &__save {
    flex: 1;
    height: 88rpx;
    border-radius: 22rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32rpx;
  }

  &__cancel {
    margin-right: 20rpx;
    background: #f0f0f3;
    color: #3a3a3c;
  }

  &__save {
    background: $blue;
    color: #ffffff;
    font-weight: 600;
  }
}

/* ===== 动作排序 ===== */
.sort-page {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 90;
  display: flex;
  flex-direction: column;
  background: #dcdcdc;

  &__tip {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: $smallPadding $commonPadding;
    background: #f3f3f3;
  }

  &__tip-icon {
    margin-right: 10rpx;
    font-size: 30rpx;
  }

  &__tip-text {
    font-size: 27rpx;
    color: #4a4a4e;
  }

  &__list {
    flex: 1;
    min-height: 0;
  }

  &__bar {
    flex-shrink: 0;
    display: flex;
    height: 110rpx;
  }

  &__save,
  &__cancel {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 34rpx;
  }

  &__save {
    background: $blue;
    color: #ffffff;
    font-weight: 600;
  }

  &__cancel {
    background: #ffffff;
    color: #4a4a4e;
  }
}

.sort-row {
  display: flex;
  align-items: center;
  height: 154rpx;
  padding: 0 $commonPadding;
  background: #ffffff;
  border-bottom: 1rpx solid #dcdcdc;

  &__thumb {
    width: 96rpx;
    height: 96rpx;
    margin-right: 24rpx;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 14rpx;
    background: #f6f6f6;
    overflow: hidden;
  }

  &__img {
    width: 92rpx;
    height: 92rpx;
  }

  &__name {
    flex: 1;
    min-width: 0;
    font-size: 34rpx;
    color: $text-main;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__ops {
    display: flex;
    align-items: center;
  }

  &__btn {
    width: 62rpx;
    height: 62rpx;
    line-height: 58rpx;
    margin-left: 12rpx;
    text-align: center;
    border-radius: 50%;
    border: 2rpx solid #cfcfcf;
    font-size: 30rpx;
    color: #4a4a4e;

    &--off {
      opacity: 0.28;
    }
  }
}
</style>