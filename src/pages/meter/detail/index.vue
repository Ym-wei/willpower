<template>
  <common-nav-bar :title="record ? `${formatRecordMonth(record.date)} 抄表明细` : '抄表明细'">
    <template #right>
      <view v-if="record" class="nav-bar-actions">
        <text class="nav-bar-actions__item" @click="onEdit">修改</text>
        <text class="nav-bar-actions__item" @click="onDelete">删除</text>
      </view>
    </template>
  </common-nav-bar>
  <view class="page" :style="[themeVarsRef]">
    <template v-if="record">
      <view class="detail">
        <view class="detail__meta">
          <view class="detail__date-dot" />
          <text class="detail__time">{{ formatRecordTime(record.date) }}</text>
        </view>
        <swiper
          v-if="record.items.length"
          class="detail__swiper"
          :current="activeIndex"
          :duration="260"
          @change="onSwiperChange"
        >
          <swiper-item v-for="item in record.items" :key="item.room" class="detail__swiper-item">
            <scroll-view scroll-y class="detail__scroll" :show-scrollbar="false">
              <view class="room-card">
                <view class="room-card__head">
                  <view class="room-cell" :style="roomStyle(item.room)" @click="goRoomDetail(item.room)">
                    {{ item.room }}
                  </view>
                  <text class="room-card__sub">房号</text>
                </view>

                <view class="room-card__readings">
                  <view class="reading">
                    <text class="reading__label">{{ currentMonthLabel }}</text>
                    <text class="reading__value" :class="{ 'reading__value--muted': !feesOf(item).electricCopied }">{{
                      electricReadingText(item)
                    }}</text>
                  </view>
                  <view class="reading">
                    <text class="reading__label">{{ prevElectricLabel(item) }}</text>
                    <text class="reading__value" :class="{ 'reading__value--muted': !feesOf(item).prevElectric }">{{
                      prevElectricText(item)
                    }}</text>
                  </view>
                  <view class="reading reading--diff">
                    <text class="reading__label">差额</text>
                    <text class="reading__value" :class="diffClass(item)">{{ diffText(item) }}</text>
                  </view>
                </view>

                <view class="water-info" :class="{ 'water-info--none': !feesOf(item).waterCopied }">
                  <text class="water-info__text">{{ waterInfoText(item) }}</text>
                </view>

                <view class="fee-list">
                  <view v-for="fee in feeRows(item)" :key="fee.label" class="fee-row">
                    <text class="fee-row__label">{{ fee.label }}</text>
                    <text class="fee-row__value" :class="fee.className">{{ fee.text }}</text>
                  </view>
                </view>

                <view class="fee-total">
                  <text class="fee-total__label">合计</text>
                  <text class="fee-total__value">¥{{ formatAmount(feesOf(item).total) }}</text>
                </view>
              </view>
            </scroll-view>
          </swiper-item>
        </swiper>
      </view>
    </template>

    <view v-else-if="!loading" class="empty-wrap">
      <common-empty title="找不到这条抄表记录" small />
    </view>

    <!-- #ifdef APP-PLUS -->
    <view v-if="record" class="share-bar" @click="onShare">
      <text class="share-bar__text">发送到微信</text>
    </view>
    <!-- #endif -->

    <!-- 生成分享图片用的离屏画布 -->
    <canvas canvas-id="meter-share" class="share-canvas" :style="{ width: canvasW + 'px', height: canvasH + 'px' }" />
  </view>
</template>

<script setup lang="ts">
import { themeVarsRef } from '@/shared'
import { computed, nextTick, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { roomStyle } from '@/shared/utils/roomColors'
import {
  deleteMeterRecord,
  getMeterRecords,
  getMeterTemplate,
  type MeterItem,
  type MeterRecord,
  type MeterTemplateItem,
} from '@/shared/db'
import { autoBackupMeter } from '@/shared/utils/meterSync'
import {
  electricReadingOf,
  findPreviousElectricDesc,
  findPreviousWaterDesc,
  waterReadingOf,
  type PreviousElectricReading,
  type PreviousWaterReading,
} from '@/shared/utils/meterWater'

const recordId = ref(0)
const record = ref<MeterRecord | null>(null)
const records = ref<MeterRecord[]>([])
const template = ref<MeterTemplateItem[]>([])
const loading = ref(true)
const activeIndex = ref(0)

onLoad((query: any) => {
  recordId.value = Number(query?.id || 0)
})

const load = async () => {
  loading.value = true
  try {
    const [list, tpl] = await Promise.all([getMeterRecords(), getMeterTemplate()])
    records.value = list
    template.value = tpl
    const index = list.findIndex((item) => Number(item.id) === recordId.value)
    record.value = index > -1 ? list[index] : null
    if (record.value?.items.length) {
      activeIndex.value = Math.min(Math.max(activeIndex.value, 0), record.value.items.length - 1)
    } else {
      activeIndex.value = 0
    }
  } finally {
    loading.value = false
  }
}

// 从修改页返回后重新加载，展示最新读数
onShow(load)

const onSwiperChange = (event: any) => {
  const current = Number(event?.detail?.current)
  if (Number.isFinite(current)) activeIndex.value = current
}

/** 点击房号进入该房间的历史记录 */
const goRoomDetail = (room: string) => {
  if (!room) return
  uni.navigateTo({ url: `/pages/meter/room/index?room=${encodeURIComponent(room)}` })
}

const round2 = (value: number) => Math.round((Number(value) || 0) * 100) / 100

const formatAmount = (value: number) => round2(value).toFixed(2)

/** 记录日期的 YYYY-MM 部分，转成 YY-MM 缩写 */
const toShortMonth = (value: string) => {
  const datePart = String(value || '').split(' ')[0]
  const [year, month] = datePart.split('-')
  return year && month ? `${year.slice(-2)}-${month}` : ''
}

const currentMonthLabel = computed(() => (record.value ? toShortMonth(record.value.date) : '本月'))

/** 当前记录中每个房间最近一次非空电表读数（跳过中间没抄电表的月份） */
const prevElectricMap = computed<Record<string, PreviousElectricReading>>(() => {
  const list = records.value
  const index = list.findIndex((item) => Number(item.id) === recordId.value)
  const map: Record<string, PreviousElectricReading> = {}
  if (index < 0) return map
  ;(list[index]?.items || []).forEach((item) => {
    const prev = findPreviousElectricDesc(list, index + 1, item.room)
    if (prev) map[item.room] = prev
  })
  return map
})

const prevElectricOf = (item: MeterItem) => prevElectricMap.value[item.room] || null

/** 本次电表读数，未抄时显示 — */
const electricReadingText = (item: MeterItem) => {
  const value = electricReadingOf(item)
  return value === null ? '—' : String(value)
}

/** 上次电表读数所在的月份标签，没有上次读数时显示“上次” */
const prevElectricLabel = (item: MeterItem) => {
  const prev = prevElectricOf(item)
  return prev ? toShortMonth(prev.date) : '上次'
}

/** 上次电表读数，没有则返回 — */
const prevElectricText = (item: MeterItem) => {
  const prev = prevElectricOf(item)
  return prev ? String(prev.reading) : '—'
}

/** 差额：本次电表读数 - 最近一次非空电表读数；电表为空时暂不计算 */
const diffValue = (item: MeterItem): number | null => {
  const current = electricReadingOf(item)
  const prev = prevElectricOf(item)
  if (current === null || !prev) return null
  const diff = round2(current - prev.reading)
  return Number.isFinite(diff) ? diff : null
}

const diffText = (item: MeterItem) => {
  const diff = diffValue(item)
  if (diff === null) return '—'
  return diff > 0 ? `+${diff}` : String(diff)
}

const diffClass = (item: MeterItem) => {
  const diff = diffValue(item)
  if (diff === null) return 'diff--none'
  if (diff > 0) return 'diff--up'
  if (diff < 0) return 'diff--down'
  return 'diff--flat'
}

/** 房间对应模板配置：优先使用本条记录保存时的模板快照，旧记录不受后续改模板影响 */
const roomTemplate = (room: string) => {
  const list = record.value?.template?.length ? record.value.template : template.value
  return list.find((item) => item.room === room)
}

/** 当前记录中每个房间最近一次非空水表读数（跳过中间没抄水表的月份） */
const prevWaterMap = computed<Record<string, PreviousWaterReading>>(() => {
  const list = records.value
  const index = list.findIndex((item) => Number(item.id) === recordId.value)
  const map: Record<string, PreviousWaterReading> = {}
  if (index < 0) return map
  ;(list[index]?.items || []).forEach((item) => {
    const prev = findPreviousWaterDesc(list, index + 1, item.room)
    if (prev) map[item.room] = prev
  })
  return map
})

/** 水表读数说明 */
const waterInfoText = (item: MeterItem) => {
  const water = waterReadingOf(item)
  if (water === null) return '本次未抄水表，不计水费'
  const prev = prevWaterMap.value[item.room]
  if (!prev) return `水表 ${water}吨 · 首次抄表，暂不计费`
  const usage = Math.max(0, round2(water - prev.reading))
  return `水表 ${water}吨 · 上次(${toShortMonth(prev.date)}) ${prev.reading}吨 · 用水 ${usage}吨`
}

/** 各房间费用明细：合计 = 基础费用（房租+垃圾费+楼梯灯费+网费+管理费）+ 水费 + 电费 */
const feesOf = (item: MeterItem) => {
  const tpl = roomTemplate(item.room)
  const rent = round2(tpl?.rent || 0)
  const price = Number(tpl?.price || 0)
  const waterPrice = round2(tpl?.water || 0)
  const garbage = round2(tpl?.garbage || 0)
  const stairLight = round2(tpl?.stairLight || 0)
  const network = round2(tpl?.network || 0)
  const manage = round2(tpl?.manage || 0)
  const base = round2(rent + garbage + stairLight + network + manage)
  const electricReading = electricReadingOf(item)
  const electricCopied = electricReading !== null
  const prevElectric = electricCopied ? prevElectricOf(item) : null
  const electricPending = electricCopied && !prevElectric
  const diff = diffValue(item)
  const usage = diff !== null && diff > 0 ? diff : 0
  const electric = electricCopied && prevElectric ? round2(usage * price) : 0
  const waterReading = waterReadingOf(item)
  const waterCopied = waterReading !== null
  const waterPrev = prevWaterMap.value[item.room] || null
  const waterPending = waterReading !== null && !waterPrev
  const waterUsage = waterReading !== null && waterPrev ? Math.max(0, round2(waterReading - waterPrev.reading)) : 0
  const water = waterReading !== null ? round2(waterUsage * waterPrice) : 0
  const total = round2(base + water + electric)
  return {
    rent,
    price,
    usage,
    electric,
    electricCopied,
    electricPending,
    prevElectric,
    waterPrice,
    waterUsage,
    water,
    waterCopied,
    waterPending,
    garbage,
    stairLight,
    network,
    manage,
    base,
    total,
  }
}

const feeRows = (item: MeterItem) => {
  const fee = feesOf(item)
  const baseItems = [
    { label: '房租', value: fee.rent },
    { label: '垃圾费', value: fee.garbage },
    { label: '楼梯灯费', value: fee.stairLight },
    { label: '网费', value: fee.network },
    { label: '管理费', value: fee.manage },
  ]
  const rows = baseItems
    .filter((entry) => entry.value > 0)
    .map((entry) => ({ label: entry.label, text: `¥${formatAmount(entry.value)}`, className: '' }))
  // 基础费用均未配置时也保留一行展示
  if (!rows.length) rows.push({ label: '基础费用', text: `¥${formatAmount(0)}`, className: '' })
  rows.push(
    {
      label: '水费',
      text: !fee.waterCopied
        ? '未抄水表，不计费'
        : fee.waterPending
          ? '首次抄表，暂不计费'
          : fee.waterPrice > 0
            ? `¥${formatAmount(fee.water)}`
            : '未设置水费单价',
      className: !fee.waterCopied || fee.waterPending || fee.waterPrice <= 0 ? 'fee-row__value--muted' : '',
    },
    {
      label: '电费',
      text: !fee.electricCopied
        ? '未抄电表，不计费'
        : fee.electricPending
          ? '首次抄表，暂不计费'
          : fee.price > 0
            ? `¥${formatAmount(fee.electric)}`
            : '未设置电费单价',
      className: !fee.electricCopied || fee.electricPending || fee.price <= 0 ? 'fee-row__value--muted' : '',
    }
  )
  return rows
}
/** 当前滑动到的房间 */
const currentItem = computed(() => record.value?.items[activeIndex.value] || null)

/** 分享图片画布尺寸与状态 */
const canvasW = ref(700)
const canvasH = ref(900)
const sharing = ref(false)

/** 生成当前房间的抄表单据图片，调起系统分享 */
const onShare = () => {
  const current = record.value
  const item = currentItem.value
  if (!current || !item || sharing.value) return
  sharing.value = true
  uni.showLoading({ title: '生成图片…', mask: true })
  const rows = feeRows(item)
  const fee = feesOf(item)
  canvasW.value = 700
  // 420 为明细区起始 y，54 为每行高度，150 为合计区高度与底部留白
  canvasH.value = 420 + rows.length * 54 + 150
  nextTick(() => {
    drawShareCanvas(current, item, rows, fee)
  })
}

const drawShareCanvas = (
  current: MeterRecord,
  item: MeterItem,
  rows: { label: string; text: string; className: string }[],
  fee: ReturnType<typeof feesOf>
) => {
  const width = canvasW.value
  const height = canvasH.value
  const pad = 40
  const ctx: any = uni.createCanvasContext('meter-share')

  // 背景
  ctx.setFillStyle('#ffffff')
  ctx.fillRect(0, 0, width, height)

  // 顶部标题
  ctx.setFillStyle('#eef4ff')
  ctx.fillRect(0, 0, width, 140)
  ctx.setFillStyle('#1f2d3d')
  ctx.setFontSize(36)
  ctx.fillText('抄表明细', pad, 62)
  ctx.setFillStyle('#7b8794')
  ctx.setFontSize(22)
  ctx.fillText(formatRecordTime(current.date), pad, 104)

  // 房号（与明细页同字号：60rpx 按画布宽度换算）
  const roomText = String(item.room || '')
  const roomFont = Math.round((60 * width) / 750)
  const roomH = Math.round(roomFont * 1.7)
  const roomPadX = Math.round(roomFont * 0.6)
  ctx.setFontSize(roomFont)
  let roomTextW = 0
  try {
    const metrics = ctx.measureText(roomText)
    roomTextW = Number(metrics?.width) || 0
  } catch (e) {
    // 个别环境不支持 measureText，走下方估算
  }
  if (!roomTextW) {
    roomTextW = Array.from(roomText).reduce(
      (total, char) => total + (char.charCodeAt(0) > 255 ? roomFont : roomFont * 0.6),
      0
    )
  }
  const roomW = Math.max(Math.round(roomFont * 2.6), Math.ceil(roomTextW + roomPadX * 2))
  const roomTop = Math.round((140 - roomH) / 2)
  const roomLeft = width - pad - roomW
  ctx.setFillStyle('#2f6bff')
  ctx.fillRect(roomLeft, roomTop, roomW, roomH)
  ctx.setFillStyle('#ffffff')
  ctx.setTextAlign('center')
  ctx.fillText(roomText, roomLeft + roomW / 2, roomTop + roomH / 2 + roomFont * 0.36)
  ctx.setTextAlign('left')

  // 本月 / 上月 / 差额
  const cols = [
    { label: currentMonthLabel.value, value: electricReadingText(item) },
    { label: prevElectricLabel(item), value: prevElectricText(item) },
    { label: '差额', value: diffText(item) },
  ]
  const colW = (width - pad * 2) / 3
  cols.forEach((col, index) => {
    const cx = pad + colW * index + colW / 2
    ctx.setTextAlign('center')
    ctx.setFillStyle('#8a97a6')
    ctx.setFontSize(22)
    ctx.fillText(col.label, cx, 198)
    ctx.setFillStyle(index === 2 ? '#2f6bff' : '#1f2d3d')
    ctx.setFontSize(34)
    ctx.fillText(col.value, cx, 244)
  })
  ctx.setTextAlign('left')

  // 水表说明
  ctx.setFillStyle('#f5f7fa')
  ctx.fillRect(pad, 282, width - pad * 2, 58)
  ctx.setFillStyle('#5b6774')
  ctx.setFontSize(22)
  ctx.fillText(waterInfoText(item), pad + 18, 318)

  // 分隔线
  ctx.setStrokeStyle('#e8ecf1')
  ctx.setLineWidth(1)
  ctx.beginPath()
  ctx.moveTo(pad, 368)
  ctx.lineTo(width - pad, 368)
  ctx.stroke()

  // 费用明细
  let y = 412
  rows.forEach((row) => {
    ctx.setFillStyle('#4a5568')
    ctx.setFontSize(24)
    ctx.fillText(row.label, pad, y)
    ctx.setTextAlign('right')
    ctx.setFillStyle(row.className ? '#9aa5b1' : '#1f2d3d')
    ctx.setFontSize(26)
    ctx.fillText(row.text, width - pad, y)
    ctx.setTextAlign('left')
    y += 54
  })

  // 合计
  const totalTop = y + 10
  ctx.setFillStyle('#eef4ff')
  ctx.fillRect(pad, totalTop, width - pad * 2, 96)
  ctx.setFillStyle('#2f6bff')
  ctx.setFontSize(28)
  ctx.fillText('合计', pad + 24, totalTop + 60)
  ctx.setTextAlign('right')
  ctx.setFontSize(36)
  ctx.fillText(`¥${formatAmount(fee.total)}`, width - pad - 24, totalTop + 62)
  ctx.setTextAlign('left')

  ctx.draw(false, () => {
    setTimeout(() => exportShareImage(), 120)
  })
}

const exportShareImage = () => {
  uni.canvasToTempFilePath({
    canvasId: 'meter-share',
    width: canvasW.value,
    height: canvasH.value,
    destWidth: canvasW.value * 2,
    destHeight: canvasH.value * 2,
    success: (res) => shareImage(res.tempFilePath),
    fail: () => {
      uni.hideLoading()
      sharing.value = false
      uni.showToast({ title: '生成图片失败', icon: 'none' })
    },
  })
}

/** 微信包名 */
const WECHAT_PACKAGE = 'com.tencent.mm'

/** 生成分享用的 content:// URI，文件不存在或为空时返回 null */
const createImageUri = (absolutePath: string): any => {
  try {
    const main = plus.android.runtimeMainActivity()
    const File = plus.android.importClass('java.io.File')
    const file = new File(absolutePath)
    if (!file.exists() || file.length() <= 0) return null
    const FileProvider = plus.android.importClass('io.dcloud.common.util.DCloud_FileProvider')
    const authority = `${main.getPackageName()}.dc.fileprovider`
    return FileProvider.getUriForFile(main, authority, file)
  } catch (e) {
    console.error('create image uri error:', e)
    return null
  }
}

/** 组装带读取授权的 ACTION_SEND 图片 Intent（ClipData 供分享面板读取缩略图） */
const createImageIntent = (uri: any): any => {
  const main = plus.android.runtimeMainActivity()
  const Intent = plus.android.importClass('android.content.Intent')
  const ClipData = plus.android.importClass('android.content.ClipData')
  const intent = new Intent(Intent.ACTION_SEND)
  intent.setType('image/png')
  intent.putExtra(Intent.EXTRA_STREAM, uri)
  intent.setClipData(ClipData.newUri(main.getContentResolver(), 'meter-share', uri))
  intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
  return intent
}

/** 逐个目标应用授予读权限，部分 ROM 不会自动传递导致缩略图变占位图 */
const grantImageUri = (intent: any, uri: any) => {
  try {
    const main = plus.android.runtimeMainActivity()
    const Intent = plus.android.importClass('android.content.Intent')
    const targets = main.getPackageManager().queryIntentActivities(intent, 0)
    const count = targets.size()
    for (let i = 0; i < count; i++) {
      const info = targets.get(i)
      main.grantUriPermission(info.activityInfo.packageName, uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
    }
  } catch (e) {
    console.warn('grant uri permission failed:', e)
  }
}

/**
 * 用系统 Intent 分享图片：优先直达微信（跳过系统选择面板），
 * 微信未安装或不可用时回退到系统分享面板。
 */
const shareViaIntent = (absolutePath: string): boolean => {
  try {
    const uri = createImageUri(absolutePath)
    if (!uri) return false
    const main = plus.android.runtimeMainActivity()
    const Intent = plus.android.importClass('android.content.Intent')

    const wechatIntent = createImageIntent(uri)
    wechatIntent.setPackage(WECHAT_PACKAGE)
    grantImageUri(wechatIntent, uri)
    if (wechatIntent.resolveActivity(main.getPackageManager())) {
      main.startActivity(wechatIntent)
      return true
    }

    const chooserIntent = createImageIntent(uri)
    grantImageUri(chooserIntent, uri)
    main.startActivity(Intent.createChooser(chooserIntent, '分享到'))
    return true
  } catch (e) {
    console.error('share via intent error:', e)
    return false
  }
}

const shareImage = (path: string) => {
  // #ifdef APP-PLUS
  uni.hideLoading()
  sharing.value = false
  const absolute = plus.io.convertLocalFileSystemURL(path)
  // 先直达微信，微信不可用时自动回到系统分享面板
  if (shareViaIntent(absolute)) return
  // 其次用 plus.share（需打包 Share 模块）
  if (plus.share) {
    try {
      plus.share.sendWithSystem(
        { type: 'image', pictures: [absolute] },
        () => {},
        () => {
          uni.showToast({ title: '已取消分享', icon: 'none' })
        },
      )
      return
    } catch (e) {
      console.error('plus.share error:', e)
    }
  }
  // 兜底：保存到相册，由用户手动在微信发送
  plus.gallery.save(
    absolute,
    () => {
      uni.showToast({ title: '已保存到相册，请在微信中发送', icon: 'none', duration: 2500 })
    },
    () => {
      uni.showToast({ title: '保存图片失败', icon: 'none' })
    },
  )
  // #endif
  // #ifndef APP-PLUS
  uni.hideLoading()
  sharing.value = false
  uni.showToast({ title: '请在 App 内使用分享', icon: 'none' })
  // #endif
}

const formatRecordTime = (value: string) => {
  const [datePart, timePart = ''] = String(value || '').split(' ')
  const [year, month, day] = datePart.split('-')
  const hm = timePart.slice(0, 5)
  return `${year}/${month}/${day}${hm ? ` ${hm}` : ''}`
}

/** 记录所属月份，如 2026-11 */
const formatRecordMonth = (value: string) => {
  const datePart = String(value || '').split(' ')[0]
  const [year, month] = datePart.split('-')
  return year && month ? `${year}-${month}` : datePart
}

const goBack = () => {
  uni.navigateBack()
}

const onEdit = () => {
  const current = record.value
  if (!current) return
  uni.navigateTo({ url: `/pages/meter/add/index?id=${current.id}` })
}

const onDelete = () => {
  const current = record.value
  if (!current) return
  uni.showModal({
    title: '删除记录',
    content: `确定删除 ${formatRecordTime(current.date)} 的抄表记录吗？`,
    success: async (res) => {
      if (!res.confirm) return
      try {
        await deleteMeterRecord(current.id)
        // 删除抄表记录后自动备份 meter.json
        autoBackupMeter()
        uni.showToast({ title: '已删除', icon: 'none' })
        setTimeout(() => {
          uni.navigateBack()
        }, 400)
      } catch (e) {
        console.error('delete meter record error:', e)
        uni.showToast({ title: '删除失败，请重试', icon: 'none' })
      }
    },
  })
}
</script>

<style lang="scss" scoped>
.page {
  height: calc(100vh - 140rpx);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: $commonPadding $commonPadding $smallPadding;
  background: $color-bg;
  box-sizing: border-box;
  /* #ifdef APP-PLUS */
  padding-bottom: calc($commonPadding * 5 + $smallPadding);
  /* #endif */
}

.detail {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: $color-surface;
  border-radius: $smallRadius;
  padding: $commonPadding;
  box-shadow: $card-shadow;

  &__meta {
    display: flex;
    align-items: center;
    margin-bottom: 16rpx;
  }

  &__date-dot {
    width: 12rpx;
    height: 12rpx;
    border-radius: 50%;
    background: $accent-orange;
    margin-right: 12rpx;
    box-shadow: 0 0 0 6rpx rgba(var(--theme-color-rgb), 0.15);
  }

  &__time {
    font-size: 26rpx;
    color: $text-secondary;
  }

  &__swiper {
    flex: 1;
    height: 0;
    min-height: 0;
  }

  &__swiper-item {
    height: 100%;
  }

  &__scroll {
    width: 100%;
    height: 100%;
  }
}

.room-card {
  box-sizing: border-box;
  padding: $commonPadding;
  border-radius: $smallRadius;
  background: $color-surface-soft;
  border: 1rpx solid $color-border;
  display: flex;
  flex-direction: column;
  gap: 18rpx;

  &__head {
    display: flex;
    align-items: center;
    gap: 18rpx;
  }

  &__sub {
    font-size: 24rpx;
    color: $text-muted;
  }

  &__readings {
    display: flex;
    gap: 12rpx;
  }
}

.room-cell {
  min-width: 180rpx;
  height: 96rpx;
  line-height: 96rpx;
  padding: 0 $commonPadding;
  box-sizing: border-box;
  text-align: center;
  border-radius: $smallRadius;
  font-size: 60rpx;
  font-weight: 700;
  flex-shrink: 0;
}

.reading {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
  padding: $smallPadding;
  border-radius: $smallRadius;
  background: $color-surface;

  &--diff {
    background: $theme-soft;
  }

  &__label {
    font-size: 24rpx;
    color: $text-muted;
  }

  &__value {
    font-size: 36rpx;
    font-weight: 700;
    color: $text-title;

    &--muted {
      color: $text-weak;
      font-weight: 500;
    }
  }
}

.diff {
  &--up {
    color: $theme-color;
  }

  &--down {
    color: $success-color;
  }

  &--flat {
    color: $text-muted;
  }

  &--none {
    color: $text-weak;
    font-weight: 500;
  }
}

.water-info {
  padding: $smallPadding;
  border-radius: $smallRadius;
  background: rgba(var(--theme-color-rgb), 0.08);

  &--none {
    background: $color-surface;
  }

  &__text {
    font-size: 26rpx;
    color: $text-secondary;
  }

  &--none &__text {
    color: $text-muted;
  }
}

.fee-list {
  display: flex;
  flex-direction: column;
  border-radius: $smallRadius;
  background: $color-surface;
  padding: $smallPadding;
}

.fee-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 74rpx;
  border-bottom: 1rpx solid $color-border;

  &:last-child {
    border-bottom: none;
  }

  &__label {
    font-size: 30rpx;
    color: $text-body;
  }

  &__value {
    font-size: 32rpx;
    font-weight: 600;
    color: $text-title;

    &--muted {
      font-size: 26rpx;
      font-weight: 500;
      color: $text-muted;
    }
  }
}

.fee-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $smallPadding;
  border-radius: $smallRadius;
  background: $theme-soft;

  &__label {
    font-size: 32rpx;
    font-weight: 600;
    color: $theme-color;
  }

  &__value {
    font-size: 40rpx;
    font-weight: 700;
    color: $theme-color;
  }
}

.empty-wrap {
  padding-top: $commonPadding;
}

.share-bar {
  position: fixed;
  left: $commonPadding;
  right: $commonPadding;
  bottom: calc(20rpx + env(safe-area-inset-bottom));
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: $smallRadius;
  background: $theme-color;
  z-index: 20;

  &__text {
    font-size: 30rpx;
    font-weight: 600;
    color: #ffffff;
  }
}

.share-canvas {
  position: fixed;
  left: -9999px;
  top: 0;
  pointer-events: none;
}
</style>
