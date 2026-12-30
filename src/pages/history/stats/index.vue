<template>
  <view class="stats-page" :style="[themeVarsRef, accentVars]">
    <!-- 顶部固定区：力量/自重 Tab + 周/月/年 -->
    <view class="stats-top" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="stats-top__row">
        <view class="scope-tabs">
          <view class="scope-tab" :class="{ 'scope-tab--on': scope === 'strength' }" @click="setScope('strength')">
            <text class="scope-tab__text" :class="{ 'scope-tab__text--on': scope === 'strength' }">力量训练</text>
            <view class="scope-tab__line" />
          </view>
          <view class="scope-tab" :class="{ 'scope-tab--on': scope === 'bodyweight' }" @click="setScope('bodyweight')">
            <text class="scope-tab__text" :class="{ 'scope-tab__text--on': scope === 'bodyweight' }">自重训练</text>
            <view class="scope-tab__line" />
          </view>
        </view>
        <view class="segmented">
          <view
            v-for="p in calendarPeriods"
            :key="p"
            class="segmented__item"
            :class="{ 'segmented__item--on': selection.period === p }"
            @click="selectPeriod(p)"
          >
            <text>{{ periodShortNames[p] }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 时间筛选条：只保留周 / 月 / 年 -->
    <view class="filter-wrap">
      <!-- 周期导航 -->
      <view class="period-nav">
        <view class="nav-arrow" @click="shiftOffset(-1)">
          <text>‹</text>
        </view>
        <view class="nav-center" @click="onPeriodTitleClick">
          <text class="nav-title">{{ currentTitle }}</text>
          <text class="nav-range">{{ range.start }} — {{ range.end }}</text>
          <text v-if="selection.offset > 0" class="nav-offset">已向前 {{ selection.offset }} 期</text>
        </view>
        <view class="nav-arrow" :class="{ 'nav-arrow--disabled': selection.offset <= 0 }" @click="shiftOffset(1)">
          <text>›</text>
        </view>
      </view>
    </view>

    <!-- 全局下拉遮罩 -->
    <view v-if="dropdown" class="menu-mask" @click="dropdown = ''" />

    <!-- 滚动内容 -->
    <scroll-view scroll-y class="stats-scroll">
      <view class="stats-content">
        <!-- 加载 / 错误 -->
        <view v-if="loading && !trains.length" class="state-box">
          <text class="state-text">正在加载训练记录…</text>
        </view>
        <view v-else-if="loadError && !trains.length" class="state-box">
          <text class="state-text">{{ loadError }}</text>
          <view class="state-btn" @click="refreshTrains(true)">
            <text>重新加载</text>
          </view>
        </view>

        <!-- ================= 力量训练 ================= -->
        <template v-else-if="scope === 'strength'">
          <template v-for="section in sections" :key="section.key">
            <!-- 1. 当期训练评价 -->
            <view v-if="section.type === 'overview'" class="card overview-card" :class="{ 'card--collapsed': isCollapsed('overview') }">
              <view class="overview-head">
                <text class="eyebrow">当期训练评价</text>
                <view class="overview-head__right">
                  <text class="overview-view-tag">{{ viewBadge }}</text>
                  <view class="collapse-btn" @click.stop="toggleCollapse('overview')">
                    <text>{{ isCollapsed('overview') ? '展开' : '收起' }}</text>
                    <text class="collapse-btn__caret" :class="{ 'collapse-btn__caret--up': !isCollapsed('overview') }">⌄</text>
                  </view>
                </view>
              </view>
              <template v-if="!isCollapsed('overview')">
              <text class="review-title">{{ reviewTitle }}</text>
              <text v-if="report.current.sessions > 0" class="review-sub">本期完成 {{ report.current.sessions }} 次训练 · {{ report.current.trainingDays }} 个训练日</text>
              <view v-if="report.current.sessions === 0" class="go-train" @click="goTrain">
                <text>去训练</text>
              </view>

              <view class="compare-box">
                <view class="compare-toolbar">
                  <view class="dropdown-wrap">
                    <view class="dropdown-trigger" @click.stop="toggleDropdown('overviewMetric')">
                      <text class="dropdown-trigger__label">{{ overviewMetricMeta.label }}</text>
                      <text class="caret">▾</text>
                    </view>
                    <view v-if="dropdown === 'overviewMetric'" class="menu-panel compare-menu compare-menu--left" @click.stop>
                      <view
                        v-for="item in metricMenuItems"
                        :key="item.key"
                        class="menu-item menu-item--compact"
                        :class="{ 'menu-item--on': compareMetric === item.key }"
                        @click="setCompareMetric(item.key)"
                      >
                        <text>{{ item.label }}</text>
                        <text class="menu-item__meta">{{ item.unit }}</text>
                      </view>
                    </view>
                  </view>
                  <view class="dropdown-wrap">
                    <view class="dropdown-trigger dropdown-trigger--baseline" @click.stop="toggleDropdown('baseline')">
                      <text class="bt-prefix">对比</text>
                      <text class="bt-tag">{{ baselineInfo ? baselineInfo.tag : '' }}</text>
                      <text class="caret">▾</text>
                    </view>
                    <view v-if="dropdown === 'baseline'" class="menu-panel compare-menu compare-menu--right" @click.stop>
                      <view
                        v-for="opt in baselineOptions"
                        :key="opt.key"
                        class="menu-item menu-item--compact"
                        :class="{ 'menu-item--on': baselineInfo && baselineInfo.key === opt.key }"
                        @click="setBaseline(opt.key)"
                      >
                        <view class="baseline-opt">
                          <text class="baseline-opt__label">对比{{ opt.tag }}</text>
                          <text class="baseline-opt__range">{{ opt.start }} — {{ opt.end }}</text>
                        </view>
                      </view>
                    </view>
                  </view>
                </view>

                <view class="overview-body">
                  <view class="avg-block">
                    <!-- 当前周期日均：全页唯一大数字 -->
                    <view class="avg-row avg-row--main">
                      <view class="avg-main">
                        <text class="avg-value">{{ overviewCurText }}</text>
                        <text class="avg-unit">{{ overviewMetricMeta.unit }}/天</text>
                      </view>
                    </view>
                    <view class="avg-bar">
                      <view class="avg-bar__fill" :style="{ width: overviewCurBar + '%' }" />
                    </view>
                    <!-- 对比基准与日均变化：收敛成一行小字 -->
                    <view class="compare-foot hero-foot">
                      <text class="hero-base">{{ baselineInfo ? baselineInfo.tag : '基准' }} {{ overviewBaseText }} {{ overviewMetricMeta.unit }}/天</text>
                      <view class="hero-delta">
                        <template v-if="!overviewComp.missing">
                          <text class="compare-foot__label">日均变化</text>
                          <text class="compare-foot__verdict" :class="'tone--' + overviewComp.tone">{{ overviewComp.value }}</text>
                        </template>
                        <text v-else class="compare-foot__muted">{{ overviewComp.text }}</text>
                      </view>
                    </view>
                  </view>
                </view>
              </view>
              </template>
            </view>

            <!-- 连续摘要指标（2 列） -->
            <view v-else-if="section.type === 'summary'" class="summary-grid">
              <view
                v-for="m in section.metrics || []"
                :key="m"
                class="summary-card"
                :class="[summaryTone(m), { 'summary-card--on': compareMetric === m }]"
                @click="selectSummaryMetric(m)"
              >
                <view class="summary-head">
                  <text class="summary-label">{{ summaryViews[m] ? summaryViews[m].label : '' }}</text>
                  <view class="summary-icon-wrap">
                    <text class="iconfont summary-icon" :class="summaryViews[m] ? summaryViews[m].icon : 'icon-tongji'" />
                  </view>
                </view>
                <view class="summary-value-row">
                  <text class="summary-value">{{ summaryViews[m] ? summaryViews[m].value : '0' }}</text>
                  <text class="summary-unit">{{ summaryViews[m] ? summaryViews[m].unit : '' }}</text>
                </view>
                <view class="comparison-line" :class="summaryViews[m] ? 'tone--' + summaryViews[m].comp.tone : ''">
                  <template v-if="summaryViews[m] && !summaryViews[m].comp.missing">
                    <text class="cmp-cap">{{ summaryViews[m].comp.caption }}</text>
                    <text class="cmp-val" :class="'tone--' + summaryViews[m].comp.tone">{{ summaryViews[m].comp.value }}</text>
                  </template>
                  <text v-else class="cmp-muted">{{ summaryViews[m] ? summaryViews[m].comp.text : '' }}</text>
                </view>
                <text v-if="compareMetric === m" class="summary-card__trend-tag">当前趋势指标</text>
              </view>
            </view>

            <!-- 4. 趋势 -->
            <view v-else-if="section.type === 'trend'" class="card trend-card" :class="{ 'trend-card--brush': brushMode, 'card--collapsed': isCollapsed('trend') }">
              <view class="card-head trend-head">
                <view class="card-head__col">
                  <text class="card-title">{{ overviewMetricMeta.label }}趋势</text>
                  <text class="card-sub">{{ trendSubtitle }}</text>
                </view>
                <view class="collapse-btn" @click.stop="toggleCollapse('trend')">
                  <text>{{ isCollapsed('trend') ? '展开' : '收起' }}</text>
                  <text class="collapse-btn__caret" :class="{ 'collapse-btn__caret--up': !isCollapsed('trend') }">⌄</text>
                </view>
              </view>

              <template v-if="!isCollapsed('trend')">
                <view v-if="brushMode" class="trend-brush-tip">
                  <text>按住图表拖动选择至少 2 天，松手即可放大查看</text>
                </view>
                <view class="trend-reads" :class="{ 'trend-reads--single': !showBaseline }">
                  <view class="trend-read">
                    <view class="trend-read__label-row">
                      <view class="dot dot--cur" />
                      <text class="trend-read__label">{{ currentPeriodTag }}</text>
                    </view>
                    <view class="trend-read__value-row">
                      <text class="trend-read__value">{{ trendReadCur }}</text>
                      <text class="trend-read__unit">{{ overviewMetricMeta.unit }}</text>
                    </view>
                  </view>
                  <view v-if="showBaseline" class="trend-read trend-read--toggle" @click.stop="toggleBaseline">
                    <view class="trend-read__label-row">
                      <view class="dot dot--avg" />
                      <text class="trend-read__label">{{ trendAvgLabel }}</text>
                      <text class="trend-eye">隐藏</text>
                    </view>
                    <view class="trend-read__value-row">
                      <text class="trend-read__value trend-read__value--avg">{{ trendReadAvg }}</text>
                      <text class="trend-read__unit">{{ overviewMetricMeta.unit }}</text>
                    </view>
                  </view>
                  <view v-else class="trend-read trend-read--off" @click.stop="toggleBaseline">
                    <text class="trend-read__off-text">已隐藏 {{ trendAvgLabel }} · 点击显示</text>
                  </view>
                </view>

                <view
                  class="trend-chart"
                  :class="{ 'trend-chart--brush': brushMode }"
                  @touchstart="onChartTouch('trend', $event)"
                  @touchmove.stop.prevent="onChartTouch('trend', $event)"
                  @touchend="onChartTouchEnd('trend')"
                  @mousedown.prevent="onChartMouseDown('trend', $event)"
                  @click="onChartClick('trend', $event)"
                >
                  <svg class="trend-svg" viewBox="0 0 320 186" preserveAspectRatio="xMidYMid meet">
                    <defs>
                      <linearGradient id="statsTrendAreaFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" :stop-color="accentHex" stop-opacity="0.08" />
                        <stop offset="1" :stop-color="accentHex" stop-opacity="0" />
                      </linearGradient>
                    </defs>
                    <line x1="8" y1="64" x2="312" y2="64" stroke="rgba(15,39,72,0.065)" stroke-width="1" />
                    <line x1="8" y1="121" x2="312" y2="121" stroke="rgba(15,39,72,0.065)" stroke-width="1" />
                    <line x1="8" y1="178" x2="312" y2="178" stroke="rgba(15,39,72,0.08)" stroke-width="1" />
                    <path v-if="trendAreaPath" :d="trendAreaPath" fill="url(#statsTrendAreaFill)" stroke="none" />
                    <path v-if="showBaseline && trendGeo.averageFuturePath" :d="trendGeo.averageFuturePath" class="svg-line svg-line--avg-future" />
                    <path v-if="showBaseline && trendGeo.averagePastPath" :d="trendGeo.averagePastPath" class="svg-line svg-line--avg" />
                    <path v-if="trendGeo.currentPath" :d="trendGeo.currentPath" class="svg-line svg-line--cur" />
                    <line :x1="trendPointCoords.lineX" y1="6" :x2="trendPointCoords.lineX" y2="181" :stroke="accentHex" stroke-opacity="0.28" stroke-width="1" stroke-dasharray="4 4" />
                    <circle v-if="showBaseline && trendPointCoords.avg" :cx="trendPointCoords.avg.x" :cy="trendPointCoords.avg.y" r="4.5" fill="#ffffff" stroke="#aeaeb2" stroke-width="2" />
                    <circle v-if="trendPointCoords.cur" :cx="trendPointCoords.cur.x" :cy="trendPointCoords.cur.y" r="4.5" fill="#ffffff" :stroke="accentHex" stroke-width="2.5" />
                    <rect
                      v-if="brushRect"
                      :x="brushRect.x"
                      y="6"
                      :width="brushRect.width"
                      height="175"
                      rx="4"
                      :fill="accentHex"
                      fill-opacity="0.13"
                      :stroke="accentHex"
                      stroke-width="1.2"
                      stroke-dasharray="4 3"
                    />
                  </svg>
                  <view v-if="!brushMode && trendSelectedDate" class="trend-tooltip" :style="{ left: trendTooltipLeft + '%' }" @click.stop>
                    <text class="trend-tooltip__date">{{ formatMonthDay(trendSelectedDate) }}</text>
                    <view class="trend-tooltip__row">
                      <text class="trend-tooltip__label">{{ overviewMetricMeta.label }}</text>
                      <text class="trend-tooltip__value">{{ trendReadCur }} {{ overviewMetricMeta.unit }}</text>
                    </view>
                    <view v-if="showBaseline" class="trend-tooltip__row trend-tooltip__row--muted">
                      <text class="trend-tooltip__label">{{ trendAvgLabel }}</text>
                      <text class="trend-tooltip__value">{{ trendReadAvg }} {{ overviewMetricMeta.unit }}</text>
                    </view>
                    <view v-if="trendDayWorkout" class="trend-tooltip__link" @click.stop="goTrendWorkout">
                      <text>当日训练 · 查看记录 ›</text>
                    </view>
                  </view>
                </view>
                <view class="trend-axis">
                  <text>{{ trendAxis.left }}</text>
                  <text>{{ trendAxis.mid }}</text>
                  <text>{{ trendAxis.right }}</text>
                </view>

                <view class="trend-foot">
                  <view class="trend-compare" :class="trendCmp.tone ? 'tone--' + trendCmp.tone : ''">
                    <template v-if="!trendCmp.missing">
                      <text class="trend-compare__cap">{{ trendCmp.caption }}</text>
                      <text class="trend-compare__body">{{ trendCmp.value }}</text>
                    </template>
                    <text v-else class="trend-compare__muted">{{ trendCmp.text }}</text>
                  </view>
                  <view class="trend-foot__links">
                    <view v-if="hasZoomRange" class="trend-mini-btn trend-mini-btn--on" @click.stop="resetTrendZoom">
                      <text>重置区间</text>
                    </view>
                    <view v-else class="trend-mini-btn" :class="{ 'trend-mini-btn--on': brushMode }" @click.stop="toggleBrushMode">
                      <text>{{ brushMode ? '拖选日期' : '框选放大' }}</text>
                    </view>
                    <view class="trend-foot__sep" />
                    <view class="dropdown-wrap">
                      <view class="dropdown-trigger" @click.stop="toggleDropdown('trendMetric')">
                        <text class="dropdown-trigger__label">{{ overviewMetricMeta.label }}</text>
                        <text class="caret">▾</text>
                      </view>
                      <view v-if="dropdown === 'trendMetric'" class="menu-panel compare-menu compare-menu--right" @click.stop>
                        <view
                          v-for="item in metricMenuItems"
                          :key="item.key"
                          class="menu-item menu-item--compact"
                          :class="{ 'menu-item--on': compareMetric === item.key }"
                          @click="setCompareMetric(item.key)"
                        >
                          <text>{{ item.label }}</text>
                          <text class="menu-item__meta">{{ item.unit }}</text>
                        </view>
                      </view>
                    </view>
                  </view>
                </view>
              </template>
            </view>

            <!-- 5. 肌群训练分布 -->
            <view v-else-if="section.type === 'body'" class="card body-card" :class="{ 'card--collapsed': isCollapsed('body') }">
              <view class="card-head body-head">
                <text class="card-title">肌群训练分布</text>
                <view class="collapse-btn" @click.stop="toggleCollapse('body')">
                  <text>{{ isCollapsed('body') ? '展开' : '收起' }}</text>
                  <text class="collapse-btn__caret" :class="{ 'collapse-btn__caret--up': !isCollapsed('body') }">⌄</text>
                </view>
              </view>
              <view class="body-toolbar">
                <text class="card-sub">点按人体或肌群可互相定位</text>
                <view class="role-seg">
                  <view
                    v-for="r in bodyRoles"
                    :key="r.key"
                    class="role-seg__item"
                    :class="{ 'role-seg__item--on': bodyRole === r.key }"
                    @click="setBodyRole(r.key)"
                  >
                    <text>{{ r.label }}</text>
                  </view>
                </view>
              </view>

              <template v-if="!isCollapsed('body')">
              <view class="body-panel">
                <view class="body-labels">
                  <text class="body-labels__item">正面</text>
                  <text class="body-labels__item">背面</text>
                </view>
                <!-- #ifdef APP-PLUS -->
                <!-- App 端模板内联 svg 不渲染，改为 v-html 注入；点击坐标由页面按肌群路径命中 -->
                <view
                  class="body-figure"
                  v-html="bodySvgMarkup"
                  @click="onBodyFigureClick"
                ></view>
                <!-- #endif -->
                <!-- #ifndef APP-PLUS -->
                <view class="body-figure">
                  <svg
                    v-for="viewBox in BODY_VIEWBOXES"
                    :key="viewBox"
                    class="body-svg"
                    :viewBox="viewBox"
                  >
                    <path
                      v-for="(path, idx) in malePaths"
                      :key="idx"
                      :class="{ 'body-path--active': isRegionHighlighted(path[0]) }"
                      :data-region="path[0]"
                      :d="path[1]"
                      :fill="regionFill(path[0])"
                      :stroke="isGluteRegion(path[0]) || isRegionHighlighted(path[0]) ? '#ffffff' : 'none'"
                      :stroke-width="isGluteRegion(path[0]) || isRegionHighlighted(path[0]) ? 2 : 0"
                      stroke-linejoin="round"
                      @click="onBodyRegionClick(path[0])"
                    />
                  </svg>
                </view>
                <!-- #endif -->
              </view>

              <view class="legend">
                <view class="legend__box legend__box--neutral" />
                <text class="legend__text legend__text--first">未训练</text>
                <text class="legend__text">少</text>
                <view v-for="a in HEATMAP_ALPHAS" :key="a" class="legend__box" :style="{ backgroundColor: heatColor(a) }" />
                <text class="legend__text legend__text--last">多</text>
              </view>

              <view v-if="muscleMap.missing > 0" class="body-missing" @click="openUnmappedMoves">
                <text>{{ muscleMap.missing }} 个动作缺少肌群标注</text>
                <text class="body-missing__link">查看并补全 ›</text>
              </view>

              <!-- 肌群分类 -->
              <view v-if="!familyDetail" class="breakdown">
                <view v-for="sec in muscleMap.sections" :key="sec.key" class="breakdown__section">
                  <text class="breakdown__title">{{ sec.label }}</text>
                  <view class="family-grid">
                    <view
                      v-for="fam in sec.families"
                      :key="fam.key"
                      class="family-card"
                      :class="{ 'family-card--three': sec.families.length === 3, 'family-card--active': isFamilyHighlighted(fam), 'family-card--open': familyDetailKey === fam.key }"
                      @click="openFamily(fam)"
                    >
                      <view class="family-card__top">
                        <text class="family-card__name">{{ fam.label }}</text>
                        <text class="family-card__state">{{ familyState(fam) }}</text>
                      </view>
                      <view v-if="fam.sets && fam.sets > 0" class="family-card__track">
                        <view class="family-card__fill" :style="{ width: familyWidth(fam) }" />
                      </view>
                    </view>
                  </view>
                </view>
              </view>

              <!-- 肌群家族明细 -->
              <view v-else class="family-detail">
                <view class="family-detail__head">
                  <text class="family-detail__back" @click="familyDetailKey = ''">‹ 返回</text>
                  <text class="family-detail__title">{{ familyDetail.label }}</text>
                </view>
                <view
                  v-for="child in familyDetail.children"
                  :key="child.key"
                  class="family-detail__row"
                  :class="{ 'family-detail__row--active': isChildHighlighted(child) }"
                  @click="openMuscleMoves(child.key, child.detailLabel)"
                >
                  <view class="family-detail__row-top">
                    <text class="family-detail__name">{{ child.detailLabel }}</text>
                    <text class="family-detail__state">{{ child.sets > 0 ? formatStatisticsNumber(child.sets, 0) + ' 组' : '未训练' }}</text>
                    <text class="family-detail__arrow">›</text>
                  </view>
                  <view class="family-detail__track">
                    <view class="family-detail__fill" :style="{ width: childWidth(child) }" />
                  </view>
                </view>
              </view>
              </template>
            </view>

            <!-- 5.1 训练热力图 -->
            <view v-else-if="section.type === 'heatmap'" class="card heat-card" :class="{ 'card--collapsed': isCollapsed('heatmap') }">
              <view class="card-head heat-head">
                <view class="card-head__col">
                  <text class="card-title">训练热力图</text>
                  <text class="card-sub">近 16 周 · 已训练 {{ heatActiveDays }} 天 · 连续 {{ heatStreak }} 天</text>
                </view>
                <view class="collapse-btn" @click.stop="toggleCollapse('heatmap')">
                  <text>{{ isCollapsed('heatmap') ? '展开' : '收起' }}</text>
                  <text class="collapse-btn__caret" :class="{ 'collapse-btn__caret--up': !isCollapsed('heatmap') }">⌄</text>
                </view>
              </view>
              <template v-if="!isCollapsed('heatmap')">
                <view class="heat-months">
                  <text v-for="(label, idx) in heatWeekLabels" :key="idx" class="heat-month">{{ label }}</text>
                </view>
                <view class="heat-body">
                  <view class="heat-weekdays">
                    <text v-for="label in heatWeekdayLabels" :key="label" class="heat-weekday">{{ label }}</text>
                  </view>
                  <view class="heat-grid">
                    <view v-for="(col, ci) in heatmapColumns" :key="ci" class="heat-col">
                      <view
                        v-for="cell in col"
                        :key="cell.date"
                        class="heat-cell"
                        :class="{
                          'heat-cell--selected': heatSelectedCell && heatSelectedCell.date === cell.date,
                          'heat-cell--future': cell.future || cell.afterRange,
                        }"
                        :style="heatCellStyle(cell)"
                        @click="selectHeatCell(cell)"
                      />
                    </view>
                  </view>
                </view>
                <view class="heat-legend">
                  <text class="heat-legend__text">少</text>
                  <view class="heat-legend__boxes">
                    <view v-for="a in HEATMAP_ALPHAS" :key="a" class="heat-legend__box" :style="{ backgroundColor: heatColor(a) }" />
                  </view>
                  <text class="heat-legend__text">多</text>
                  <text class="heat-legend__hint">点击格子查看训练日</text>
                </view>
                <view v-if="heatSelectedCell" class="heat-detail">
                  <view class="heat-detail__main">
                    <text class="heat-detail__date">{{ formatMonthDay(heatSelectedCell.date) }} · {{ weekdayLabelFor(heatSelectedCell.date) }}</text>
                    <text v-if="heatSelectedCell.workout" class="heat-detail__title">
                      {{ heatSelectedCell.workout.title || '已完成训练' }} · {{ formatStatisticsNumber(heatSelectedCell.workout.sets, 0) }} 组 · {{ formatStatisticsNumber(heatSelectedCell.workout.volume, 1) }} kg
                    </text>
                    <text v-else class="heat-detail__empty">这一天没有训练记录</text>
                  </view>
                  <text v-if="heatSelectedCell.workout" class="heat-detail__link" @click="goTrendWorkoutForDate(heatSelectedCell.date)">查看记录 ›</text>
                </view>
              </template>
            </view>

            <!-- 5.2 肌群平衡 -->
            <view v-else-if="section.type === 'balance'" class="card balance-card" :class="{ 'card--collapsed': isCollapsed('balance') }">
              <view class="card-head balance-head">
                <view class="card-head__col">
                  <text class="card-title">肌群平衡</text>
                  <text class="card-sub">已覆盖 {{ balanceFamilies.trainedGroups }}/{{ balanceFamilies.totalGroups }} 个肌群</text>
                </view>
                <view class="collapse-btn" @click.stop="toggleCollapse('balance')">
                  <text>{{ isCollapsed('balance') ? '展开' : '收起' }}</text>
                  <text class="collapse-btn__caret" :class="{ 'collapse-btn__caret--up': !isCollapsed('balance') }">⌄</text>
                </view>
              </view>
              <template v-if="!isCollapsed('balance')">
                <view class="balance-summary">
                  <view
                    class="balance-summary__score"
                    :style="{ background: 'conic-gradient(#3478f6 0 ' + balanceFamilies.coverage + '%, #e3e6eb ' + balanceFamilies.coverage + '% 100%)' }"
                  >
                    <text class="balance-summary__pct">{{ balanceFamilies.coverage }}%</text>
                    <text class="balance-summary__cap">肌群覆盖</text>
                  </view>
                  <view class="balance-summary__col">
                    <text class="balance-summary__line">
                      最强部位：<text class="balance-summary__strong">{{ balanceFamilies.top && balanceFamilies.top.sets > 0 ? balanceFamilies.top.label : '暂无' }}</text>
                      <text v-if="balanceFamilies.top && balanceFamilies.top.sets > 0"> · {{ balanceFamilies.top.pct }}%</text>
                    </text>
                    <text class="balance-summary__line">
                      待加强：<text class="balance-summary__weak">{{ balanceFamilies.weakFamilies.length ? balanceFamilies.weakFamilies.join('、') : '各部位较均衡' }}</text>
                    </text>
                  </view>
                </view>
                <view class="balance-stack">
                  <view
                    v-for="(item, idx) in balanceFamilies.activeItems"
                    :key="item.key"
                    class="balance-stack__seg"
                    :style="{ width: Math.max(3, item.pct) + '%', opacity: 1 - Math.min(idx, 4) * 0.14 }"
                  />
                  <view v-if="!balanceFamilies.activeItems.length" class="balance-stack__empty" />
                </view>
                <view class="balance-list">
                  <view
                    v-for="item in balanceFamilies.sorted"
                    :key="item.key"
                    class="balance-row"
                    :class="{ 'balance-row--open': balanceFocusKey === item.key, 'balance-row--zero': !item.sets }"
                    @click="toggleBalanceFamily(item.key)"
                  >
                    <view class="balance-row__head">
                      <text class="balance-row__name">{{ item.label }}</text>
                      <text class="balance-row__meta">{{ item.sets > 0 ? item.sets + ' 组 · ' + item.pct + '%' : '未训练' }}</text>
                      <text class="balance-row__chev">{{ balanceFocusKey === item.key ? '⌃' : '⌄' }}</text>
                    </view>
                    <view class="balance-row__track">
                      <view class="balance-row__fill" :style="{ width: balanceBarWidth(item.sets) }" />
                    </view>
                  </view>
                </view>
                <view v-if="balanceFocus" class="balance-detail">
                  <text class="balance-detail__title">{{ balanceFocus.label }} · 细分肌群</text>
                  <view
                    v-for="child in balanceFocus.children"
                    :key="child.key"
                    class="balance-child"
                    @click="openBalanceChild(child)"
                  >
                    <text class="balance-child__name">{{ child.detailLabel || child.label }}</text>
                    <view class="balance-child__track">
                      <view class="balance-child__fill" :style="{ width: balanceBarWidth(child.sets) }" />
                    </view>
                    <text class="balance-child__sets">{{ child.sets > 0 ? child.sets + ' 组' : '未训练' }}</text>
                    <text class="balance-child__arrow">›</text>
                  </view>
                </view>
              </template>
            </view>

            <!-- 6. 动作表现 -->
            <view v-else-if="section.type === 'performance'" class="card perf-card" :class="{ 'card--collapsed': isCollapsed('performance') }">
              <view class="card-head perf-head">
                <text class="card-title">动作表现</text>
                <view class="collapse-btn" @click.stop="toggleCollapse('performance')">
                  <text>{{ isCollapsed('performance') ? '展开' : '收起' }}</text>
                  <text class="collapse-btn__caret" :class="{ 'collapse-btn__caret--up': !isCollapsed('performance') }">⌄</text>
                </view>
              </view>
              <view class="perf-toolbar">
                <text class="card-sub">当前周期内的最佳成绩 · 点击展开趋势</text>
                <text class="perf-action" @click="openPerfManage">订阅 / 排序</text>
              </view>
              <template v-if="!isCollapsed('performance')">
                <view class="perf-tabs">
                  <view
                    v-for="t in perfTabs"
                    :key="t.key"
                    class="perf-tabs__item"
                    :class="{ 'perf-tabs__item--on': perfTab === t.key }"
                    @click="perfTab = t.key"
                  >
                    <text>{{ t.label }}</text>
                  </view>
                </view>
                <view class="perf-rank-list">
                  <view v-for="tile in perfTiles" :key="tile.key" class="perf-rank" :class="{ 'perf-rank--open': perfExpandedKey === tile.key }">
                    <view class="perf-tile perf-rank__head" @click="togglePerfTile(tile)">
                      <text class="perf-rank__no">{{ tile.rank }}</text>
                      <view class="avatar avatar--32">
                        <image v-if="imgSrc(tile.key)" class="avatar__img" :src="imgSrc(tile.key)" mode="aspectFill" @error="markBroken(tile.key)" />
                        <text v-else class="avatar__initial">{{ tile.label.slice(0, 1) }}</text>
                      </view>
                      <view class="perf-rank__main">
                        <view class="perf-rank__name-row">
                          <text class="perf-rank__name">{{ tile.label }}</text>
                          <text v-if="tile.breakthrough" class="perf-badge">本期突破</text>
                        </view>
                        <text v-if="tile.result" class="perf-rank__detail">
                          {{ performanceDetailText(tile.result) }} · {{ formatShortDate(tile.result.date, range.end) }}
                        </text>
                        <text v-else-if="tile.recorded" class="perf-rank__detail">
                          已完成 · {{ recordedSummary(tile.recorded) }} · {{ formatShortDate(tile.recorded.date, range.end) }}
                        </text>
                        <text v-else class="perf-rank__detail">暂无记录</text>
                      </view>
                      <view v-if="tile.result" class="perf-rank__score">
                        <text class="perf-rank__big">{{ formatStatisticsNumber(tile.result.score, tile.result.kind === 'reps' ? 0 : 1) }}</text>
                        <text class="perf-rank__unit">{{ tile.result.kind === 'reps' ? '次' : 'kg' }}</text>
                      </view>
                      <view v-else-if="tile.recorded" class="perf-rank__score">
                        <text class="perf-rank__big">{{ formatStatisticsNumber(tile.recorded.sets, 0) }}</text>
                        <text class="perf-rank__unit">组</text>
                      </view>
                      <text class="perf-rank__chev">{{ perfExpandedKey === tile.key ? '⌃' : '⌄' }}</text>
                    </view>
                    <view v-if="perfExpandedKey === tile.key" class="perf-inline">
                      <view class="perf-inline__chart">
                        <template v-if="tile.spark.hasData">
                          <view class="perf-inline__head">
                            <text class="perf-inline__meta">
                              {{
                                tile.spark.count > 1
                                  ? `近 ${tile.spark.count} 次 · ${formatShortDate(tile.spark.firstDate, range.end)}–${formatShortDate(tile.spark.lastDate, range.end)}`
                                  : `最近记录 · ${formatShortDate(tile.spark.lastDate, range.end)}`
                              }}
                            </text>
                            <text class="perf-inline__latest">{{ formatStatisticsNumber(tile.spark.lastValue, 1) }} kg</text>
                          </view>
                          <svg v-if="tile.spark.count > 1" viewBox="0 0 100 32" class="perf-spark" preserveAspectRatio="none">
                            <path :d="tile.spark.area" :fill="accentHex" fill-opacity="0.1" />
                            <path :d="tile.spark.path" fill="none" :stroke="accentHex" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
                          </svg>
                          <text v-else class="perf-inline__single">仅 1 次记录，持续训练后可查看变化趋势</text>
                        </template>
                        <text v-else class="perf-inline__empty">当前周期暂无趋势数据</text>
                      </view>
                      <view class="perf-inline__bottom">
                        <view v-if="tile.result" class="perf-cmp" :class="'tone--' + perfComp(tile.result).tone">
                          <template v-if="!perfComp(tile.result).missing">
                            <text class="cmp-cap">{{ perfComp(tile.result).caption }}</text>
                            <text class="cmp-body">{{ perfComp(tile.result).verdict }} {{ perfComp(tile.result).value }}</text>
                          </template>
                          <text v-else class="cmp-muted">{{ perfComp(tile.result).text }}</text>
                        </view>
                        <text class="perf-inline__link" @click.stop="openExerciseTrend(tile, perfTab === 'oneRm' ? 'estimated1RM' : 'maxWeight')">查看完整趋势 ›</text>
                      </view>
                    </view>
                  </view>
                </view>
              </template>
            </view>

            <!-- 6.1 训练战报 -->
            <view v-else-if="section.type === 'report'" class="card report-card" :class="{ 'card--collapsed': isCollapsed('report') }">
              <view class="card-head report-head">
                <view class="card-head__col">
                  <text class="card-title">训练战报</text>
                  <text class="card-sub">一键复制本期亮点，适合截图分享</text>
                </view>
                <view class="collapse-btn" @click.stop="toggleCollapse('report')">
                  <text>{{ isCollapsed('report') ? '展开' : '收起' }}</text>
                  <text class="collapse-btn__caret" :class="{ 'collapse-btn__caret--up': !isCollapsed('report') }">⌄</text>
                </view>
              </view>
              <template v-if="!isCollapsed('report')">
                <view class="report-poster">
                  <view class="report-poster__head">
                    <text class="report-poster__kicker">WILLPOWER · TRAINING REPORT</text>
                    <text class="report-poster__badge">{{ currentPeriodTag }}</text>
                  </view>
                  <text class="report-poster__title">{{ currentTitle }}</text>
                  <text class="report-poster__headline">{{ reportHeadline }}</text>
                  <view class="report-poster__hero">
                    <text class="report-poster__volume">{{ formatStatisticsNumber(report.current.volume, 1) }}</text>
                    <text class="report-poster__unit">kg 训练总容量</text>
                  </view>
                  <view class="report-poster__stats">
                    <view class="report-poster__stat">
                      <text class="report-poster__stat-value">{{ report.current.sessions }}</text>
                      <text class="report-poster__stat-label">次训练</text>
                    </view>
                    <view class="report-poster__stat">
                      <text class="report-poster__stat-value">{{ formatStatisticsNumber(report.current.minutes, 0) }}</text>
                      <text class="report-poster__stat-label">分钟</text>
                    </view>
                    <view class="report-poster__stat">
                      <text class="report-poster__stat-value">{{ formatStatisticsNumber(report.current.sets, 0) }}</text>
                      <text class="report-poster__stat-label">组</text>
                    </view>
                  </view>
                  <view class="report-poster__highlights">
                    <view class="report-poster__highlight">
                      <text class="report-poster__highlight-cap">最佳表现</text>
                      <text class="report-poster__highlight-value">
                        {{ reportBestLift ? reportBestLift.label + ' ' + formatStatisticsNumber(reportBestLift.score, 1) + ' ' + reportBestLift.unit : '暂无力量数据' }}
                      </text>
                    </view>
                    <view class="report-poster__highlight">
                      <text class="report-poster__highlight-cap">重点肌群</text>
                      <text class="report-poster__highlight-value">
                        {{ balanceFamilies.top && balanceFamilies.top.sets > 0 ? balanceFamilies.top.label + ' · ' + balanceFamilies.top.sets + ' 组' : '暂无肌群数据' }}
                      </text>
                    </view>
                  </view>
                </view>
                <view class="report-actions">
                  <text class="report-actions__hint">保存图片可长按卡片截图</text>
                  <view class="report-actions__btn" @click="copyReportText">
                    <text>复制战报文案</text>
                  </view>
                </view>
              </template>
            </view>

            <!-- 7. 脚注 -->
            <view v-else-if="section.type === 'footnote'" class="stats-footnote">
              <text>容量统一换算为 kg；时长仅计入有效的起止时间记录。</text>
            </view>
          </template>
        </template>

        <!-- ================= 自重训练 ================= -->
        <template v-else>
          <view class="bw-head">
            <text class="bw-title">关注的动作</text>
            <text class="bw-action" @click="openBwManage">编辑 / 排序</text>
          </view>
          <view v-if="!bwCards.length" class="bw-empty">
            <text class="bw-empty__text">添加你想关注的自重动作</text>
            <view class="bw-empty__btn" @click="openBwManage">
              <text>添加动作</text>
            </view>
          </view>
          <view v-else class="bw-grid">
            <view v-for="card in bwCards" :key="card.key" class="bw-card" @click="openExerciseTrend(card, 'reps')">
              <view class="bw-card__top">
                <view class="avatar avatar--32">
                  <image v-if="imgSrc(card.key)" class="avatar__img" :src="imgSrc(card.key)" mode="aspectFill" @error="markBroken(card.key)" />
                  <text v-else class="avatar__initial">{{ card.label.slice(0, 1) }}</text>
                </view>
                <text class="bw-card__name">{{ card.label }}</text>
              </view>
              <text class="bw-card__period">{{ currentPeriodTag }}</text>
              <view class="bw-card__value">
                <text class="bw-card__big">{{ formatStatisticsNumber(card.periodReps, 0) }}</text>
                <text class="bw-card__unit">次</text>
              </view>
              <text class="bw-card__life">累计 {{ formatStatisticsNumber(card.lifetime.reps, 0) }} 次</text>
            </view>
          </view>
        </template>

        <view class="bottom-space" />
      </view>
    </scroll-view>

    <!-- ================= 弹层：自定义日期区间 ================= -->
    <view v-if="dateEditor.visible" class="modal-mask modal-mask--center">
      <view class="modal-panel date-panel" @click.stop>
        <view class="modal-head">
          <text class="modal-title">{{ dateEditor.mode === 'since' ? '某天至今' : '自定义区间' }}</text>
          <text class="modal-close" @click="dateEditor.visible = false">×</text>
        </view>
        <view v-if="dateEditor.mode === 'custom'" class="date-row date-row--range">
          <text class="date-label">日期范围</text>
          <view class="date-picker">
            <common-date-picker
              type="daterange"
              :date-obj="dateEditor"
              start-key="start"
              end-key="end"
              :clearable="false"
              :max-date="today"
              @update:dateObj="dateEditor.error = ''"
            />
          </view>
        </view>
        <template v-else>
          <view class="date-row">
            <text class="date-label">开始日期</text>
            <view class="date-picker">
              <common-date-picker
                v-model="dateEditor.start"
                :clearable="false"
                :max-date="today"
                @update:modelValue="dateEditor.error = ''"
              />
            </view>
          </view>
          <view class="date-row">
            <text class="date-label">结束日期</text>
            <view class="date-field date-field--static">
              <text>至今</text>
              <text class="date-field__hint">每天自动更新</text>
            </view>
          </view>
        </template>
        <text v-if="dateEditor.error" class="date-error">{{ dateEditor.error }}</text>
        <view class="modal-actions">
          <view class="btn btn--ghost" @click="dateEditor.visible = false">
            <text>取消</text>
          </view>
          <view class="btn btn--primary" @click="applyDateEditor">
            <text>应用区间</text>
          </view>
        </view>
      </view>
    </view>

    <!-- ================= 弹层：面板编辑布局 ================= -->
    <view v-if="sortVisible" class="modal-mask">
      <view class="modal-panel sheet-panel" @click.stop>
        <view class="modal-head">
          <text class="modal-title">编辑统计布局</text>
          <text class="modal-close" @click="sortVisible = false">×</text>
        </view>
        <text class="modal-sub">拖动左侧手柄排序，隐藏暂时不看的模块；卡片右上角可单独收起</text>
        <scroll-view scroll-y class="sheet-scroll">
          <view
            v-for="item in panelList"
            :key="item.key"
            class="sort-row"
            :class="{
              'sort-row--hidden': item.hidden,
              'sort-row--dragging': panelDragging && panelDragging.from === item.index,
              'sort-row--over': panelDragging && panelDragOver === item.index && panelDragging.from !== item.index,
            }"
            :style="panelRowStyle(item.index)"
          >
            <view
              class="sort-handle"
              @touchstart.stop="startPanelDrag(item.index, $event)"
              @touchmove.stop.prevent="onPanelDragTouchMove"
              @touchend="finishPanelDrag"
              @touchcancel="finishPanelDrag"
              @mousedown.stop.prevent="startPanelDrag(item.index, $event)"
            >
              <text>≡</text>
            </view>
            <text class="sort-row__idx">{{ item.index + 1 }}</text>
            <view class="sort-row__main">
              <text class="sort-row__label">{{ item.label }}</text>
              <text class="sort-row__meta">{{ item.hidden ? '已隐藏' : item.collapsed ? '已收起' : '显示中' }}</text>
            </view>
            <view class="sort-row__toggle" :class="{ 'sort-row__toggle--off': item.hidden }" @click="togglePanelHidden(item.key)">
              <text>{{ item.hidden ? '显示' : '隐藏' }}</text>
            </view>
            <view class="sort-btn" :class="{ 'sort-btn--disabled': item.index === 0 }" @click="movePanel(item.index, -1)">
              <text>↑</text>
            </view>
            <view class="sort-btn" :class="{ 'sort-btn--disabled': item.index === panelList.length - 1 }" @click="movePanel(item.index, 1)">
              <text>↓</text>
            </view>
          </view>
        </scroll-view>
        <view class="modal-actions">
          <view class="btn btn--ghost" @click="resetPanelOrder">
            <text>恢复默认</text>
          </view>
          <view class="btn btn--primary" @click="sortVisible = false">
            <text>完成</text>
          </view>
        </view>
      </view>
    </view>

    <!-- ================= 弹层：缺失肌群标注动作 ================= -->
    <view v-if="unmappedVisible" class="modal-mask">
      <view class="modal-panel sheet-panel" @click.stop>
        <view class="modal-head">
          <view class="modal-head__col">
            <text class="modal-title">缺少肌群标注的动作</text>
            <text class="modal-sub modal-sub--inline">点击动作可前往动作库查看详情</text>
          </view>
          <text class="modal-close" @click="unmappedVisible = false">×</text>
        </view>
        <scroll-view scroll-y class="sheet-scroll">
          <view v-for="row in unmappedMoves" :key="row.key" class="manage-row manage-row--add" @click="goExerciseDetail(row.key)">
            <view class="avatar avatar--32">
              <image v-if="imgSrc(row.key)" class="avatar__img" :src="imgSrc(row.key)" mode="aspectFill" @error="markBroken(row.key)" />
              <text v-else class="avatar__initial">{{ row.label.slice(0, 1) }}</text>
            </view>
            <view class="manage-row__main">
              <text class="manage-row__label">{{ row.label }}</text>
              <text class="manage-row__meta">本期 {{ row.sets }} 组 · {{ formatStatisticsNumber(row.volume, 1) }} kg</text>
            </view>
            <text class="manage-row__add">查看 ›</text>
          </view>
          <view v-if="!unmappedMoves.length" class="sheet-empty">
            <text>本期动作都已有肌群标注</text>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- ================= 弹层：动作表现订阅 / 排序 ================= -->
    <view v-if="perfManageVisible" class="modal-mask">
      <view class="modal-panel sheet-panel" @click.stop>
        <view class="modal-head">
          <text class="modal-title">订阅 / 排序</text>
          <text class="modal-close" @click="perfManageVisible = false">×</text>
        </view>
        <text class="modal-sub">已订阅 {{ subscribedMoves.length }}/6 个动作，点击上下调整展示顺序</text>
        <scroll-view scroll-y class="sheet-scroll">
          <view v-if="!subscribedMoves.length" class="sheet-empty">
            <text>还没有订阅动作，从下方选择添加</text>
          </view>
          <view v-for="(key, idx) in subscribedMoves" :key="key" class="manage-row">
            <view class="avatar avatar--32">
              <image v-if="imgSrc(key)" class="avatar__img" :src="imgSrc(key)" mode="aspectFill" @error="markBroken(key)" />
              <text v-else class="avatar__initial">{{ moveLabel(key).slice(0, 1) }}</text>
            </view>
            <text class="manage-row__label">{{ moveLabel(key) }}</text>
            <view class="sort-btn" :class="{ 'sort-btn--disabled': idx === 0 }" @click="moveSubscribed(idx, -1)">
              <text>↑</text>
            </view>
            <view class="sort-btn" :class="{ 'sort-btn--disabled': idx === subscribedMoves.length - 1 }" @click="moveSubscribed(idx, 1)">
              <text>↓</text>
            </view>
            <text class="manage-row__remove" @click="removeSubscribed(idx)">移除</text>
          </view>

          <text class="manage-section">可选动作</text>
          <view v-if="!perfCandidates.length" class="sheet-empty">
            <text>暂无可添加的力量训练动作</text>
          </view>
          <view v-for="cand in perfCandidates" :key="cand.key" class="manage-row manage-row--add" @click="addSubscribed(cand.key)">
            <view class="avatar avatar--32">
              <image v-if="imgSrc(cand.key)" class="avatar__img" :src="imgSrc(cand.key)" mode="aspectFill" @error="markBroken(cand.key)" />
              <text v-else class="avatar__initial">{{ cand.label.slice(0, 1) }}</text>
            </view>
            <view class="manage-row__main">
              <text class="manage-row__label">{{ cand.label }}</text>
              <text class="manage-row__meta">累计 {{ cand.sessions }} 次训练 · {{ cand.sets }} 组</text>
            </view>
            <text class="manage-row__add">+ 订阅</text>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- ================= 弹层：自重动作编辑 / 排序 ================= -->
    <view v-if="bwManageVisible" class="modal-mask">
      <view class="modal-panel sheet-panel" @click.stop>
        <view class="modal-head">
          <text class="modal-title">编辑 / 排序</text>
          <text class="modal-close" @click="bwManageVisible = false">×</text>
        </view>
        <text class="modal-sub">已关注 {{ bwSelected.length }}/20 个自重动作</text>
        <scroll-view scroll-y class="sheet-scroll">
          <view v-if="!bwSelected.length" class="sheet-empty">
            <text>还没有关注的自重动作</text>
          </view>
          <view v-for="(key, idx) in bwSelected" :key="key" class="manage-row">
            <view class="avatar avatar--32">
              <image v-if="imgSrc(key)" class="avatar__img" :src="imgSrc(key)" mode="aspectFill" @error="markBroken(key)" />
              <text v-else class="avatar__initial">{{ moveLabel(key).slice(0, 1) }}</text>
            </view>
            <view class="manage-row__main">
              <text class="manage-row__label">{{ moveLabel(key) }}</text>
              <text class="manage-row__meta">累计 {{ lifetimeMoves[key] ? lifetimeMoves[key].reps : 0 }} 次</text>
            </view>
            <view class="sort-btn" :class="{ 'sort-btn--disabled': idx === 0 }" @click="moveBw(idx, -1)">
              <text>↑</text>
            </view>
            <view class="sort-btn" :class="{ 'sort-btn--disabled': idx === bwSelected.length - 1 }" @click="moveBw(idx, 1)">
              <text>↓</text>
            </view>
            <text class="manage-row__remove" @click="removeBw(idx)">移除</text>
          </view>

          <text class="manage-section">可选动作</text>
          <view v-if="!bwCandidates.length" class="sheet-empty">
            <text>暂无可添加的自重动作</text>
          </view>
          <view v-for="cand in bwCandidates" :key="cand.key" class="manage-row manage-row--add" @click="addBw(cand.key)">
            <view class="avatar avatar--32">
              <image v-if="imgSrc(cand.key)" class="avatar__img" :src="imgSrc(cand.key)" mode="aspectFill" @error="markBroken(cand.key)" />
              <text v-else class="avatar__initial">{{ cand.label.slice(0, 1) }}</text>
            </view>
            <view class="manage-row__main">
              <text class="manage-row__label">{{ cand.label }}</text>
              <text class="manage-row__meta">累计 {{ cand.sessions }} 次训练 · {{ cand.reps }} 次</text>
            </view>
            <text class="manage-row__add">+ 关注</text>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- ================= 弹层：肌群动作统计 ================= -->
    <view v-if="muscleMovesVisible" class="modal-mask">
      <view class="modal-panel sheet-panel" @click.stop>
        <view class="modal-head">
          <view class="modal-head__col">
            <text class="modal-title">{{ muscleMovesCtx.childLabel }} · 动作统计</text>
            <text class="modal-sub modal-sub--inline">{{ roleLabel(muscleMovesCtx.role) }} · 当期已完成正式组</text>
          </view>
          <text class="modal-close" @click="muscleMovesVisible = false">×</text>
        </view>
        <scroll-view scroll-y class="sheet-scroll">
          <view v-if="!muscleMoveRows.length" class="sheet-empty">
            <text>暂无动作明细</text>
          </view>
          <view v-for="row in muscleMoveRows" :key="row.key" class="muscle-move-row">
            <view class="avatar avatar--44">
              <image v-if="imgSrc(row.key)" class="avatar__img" :src="imgSrc(row.key)" mode="aspectFill" @error="markBroken(row.key)" />
              <text v-else class="avatar__initial">{{ (row.label || '训').slice(0, 1) }}</text>
            </view>
            <view class="muscle-move-row__main">
              <text class="muscle-move-row__name">{{ row.label || '自定义动作' }}</text>
              <text class="muscle-move-row__meta">{{ muscleMoveExtra(row) }}</text>
            </view>
            <text class="muscle-move-row__sets">{{ formatStatisticsNumber(row.sets, 0) }} 组</text>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- ================= 弹层：单个动作趋势 ================= -->
    <view v-if="exVisible && exMove" class="modal-mask">
      <view class="modal-panel sheet-panel ex-panel" @click.stop>
        <view class="modal-head">
          <view class="modal-head__col">
            <text class="modal-title">{{ exMove.label }}</text>
            <text class="modal-sub modal-sub--inline">{{ exSubtitle }}</text>
          </view>
          <text class="modal-close" @click="closeExercise">×</text>
        </view>

        <template v-if="!exDateEditing">
          <view class="ex-toolbar">
            <text class="ex-toolbar__hint">{{ exCustom ? '固定区间' : '默认最近 90 天' }}</text>
            <view class="ex-toolbar__actions">
              <text v-if="exCustom" class="ex-link ex-link--muted" @click="resetExRange">恢复默认</text>
              <text class="ex-link" @click="openExDateEditor">自定义日期</text>
            </view>
          </view>

          <template v-if="exSeries && exSeries.points.length">
            <view class="ex-readout">
              <view class="ex-readout__main">
                <text class="ex-readout__big">{{ formatStatisticsNumber(exSelectedPoint ? exSelectedPoint.value : 0, exMeta.digits) }}</text>
                <text class="ex-readout__unit">{{ exMeta.unit }}</text>
              </view>
              <text class="ex-readout__date">{{ exSelectedPoint ? formatShortDate(exSelectedPoint.date) : '' }}</text>
            </view>
            <view class="ex-delta" :class="'tone--' + exDeltaTone">
              <text>{{ exDeltaText }}</text>
            </view>
            <view class="ex-chart-wrap">
              <view class="ex-chart" @touchstart="onChartTouch('exercise', $event)" @touchmove.stop.prevent="onChartTouch('exercise', $event)" @mousedown.prevent="onChartMouseDown('exercise', $event)" @click="onChartClick('exercise', $event)">
                <view v-for="(tick, i) in exYTicks" :key="i" class="ex-y-tick" :style="{ top: tick.topPct + '%' }">
                  <text>{{ tick.text }}</text>
                </view>
                <svg class="ex-svg" viewBox="0 0 320 152" preserveAspectRatio="xMidYMid meet">
                  <line
                    v-for="(tick, i) in exGeoTicks"
                    :key="i"
                    :x1="exGeo ? exGeo.left : 52"
                    :y1="tick.y"
                    :x2="exGeo ? exGeo.right : 308"
                    :y2="tick.y"
                    stroke="rgba(0,0,0,0.06)"
                    stroke-width="1"
                  />
                  <path v-if="exGeo" :d="exGeo.path" fill="none" :stroke="accentHex" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
                  <line v-if="exSelectedCoord" :x1="exSelectedCoord.x" y1="10" :x2="exSelectedCoord.x" :y2="140" stroke="rgba(0,0,0,0.18)" stroke-width="1" />
                  <circle
                    v-for="(pt, i) in (exGeo && exGeo.coordinates.length <= 24 ? exGeo.coordinates : [])"
                    :key="i"
                    :cx="pt.x"
                    :cy="pt.y"
                    :r="i === exSelectedIndex ? 5 : 2.5"
                    :fill="i === exSelectedIndex ? '#ffffff' : accentHex"
                    :stroke="i === exSelectedIndex ? accentHex : 'none'"
                    :stroke-width="i === exSelectedIndex ? 2.5 : 0"
                  />
                  <circle v-if="exGeo && exGeo.coordinates.length > 24 && exSelectedCoord" :cx="exSelectedCoord.x" :cy="exSelectedCoord.y" r="5" fill="#ffffff" :stroke="accentHex" stroke-width="2.5" />
                </svg>
              </view>
              <view class="ex-axis">
                <text>{{ exAxis.left }}</text>
                <text>{{ exAxis.mid }}</text>
                <text>{{ exAxis.right }}</text>
              </view>
            </view>
          </template>
          <view v-else class="ex-empty">
            <text>这段时间没有完成记录</text>
          </view>
        </template>

        <!-- 单动作自定义日期 -->
        <template v-else>
          <view class="date-row date-row--range">
            <text class="date-label">日期范围</text>
            <view class="date-picker">
              <common-date-picker
                type="daterange"
                :date-obj="exDateDraft"
                start-key="start"
                end-key="end"
                :clearable="false"
                :max-date="today"
                @update:dateObj="exDateError = ''"
              />
            </view>
          </view>
          <text v-if="exDateError" class="date-error">{{ exDateError }}</text>
          <view class="modal-actions">
            <view class="btn btn--ghost" @click="exDateEditing = false">
              <text>取消</text>
            </view>
            <view class="btn btn--primary" @click="applyExDate">
              <text>应用日期</text>
            </view>
          </view>
        </template>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { themeVarsRef, getStatusBarHeight } from '@/shared'
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getCachedHistory, loadHistory, type HistoryTrain } from '@/shared/utils/historySource'
import { getExerciseMedia } from '@/shared/utils/exerciseMedia'
import { scanCachedAssets } from '@/shared/utils/xunjiAsset'
import { BODY_PATHS } from '@/shared/constant/bodyMusclePaths'
import { hitTestBodyFigure } from '@/shared/utils/bodyMuscleHit'
import {
  DEFAULT_DATE_SELECTION,
  DEFAULT_PANEL_ORDER,
  HEATMAP_ALPHAS,
  METRIC_META,
  STATISTICS_MUSCLE_GROUPS,
  STRENGTH_PANELS,
  TREND_KIND_META,
  addDays,
  buildComparison,
  buildDashboardReport,
  buildDashboardSections,
  buildExerciseDaily,
  buildLifetimeMoves,
  buildStatisticsMuscleMap,
  buildTrainingReview,
  buildTrendSeries,
  comparisonCaption,
  defaultExerciseTrendRange,
  diffDays,
  exerciseTrendGeometry,
  exerciseTrendRangeKey,
  exerciseTrendSeries,
  filterTitle,
  findBestResultForMove,
  formatMonthDay,
  formatShortDate,
  formatStatisticsNumber,
  getDashboardRange,
  isCustomPeriod,
  isStatisticsDate,
  nearestExerciseTrendPoint,
  normalizeDateSelection,
  normalizePanelOrder,
  periodLabel,
  performanceDetailText,
  referenceDailyValue,
  referencePeriodLabel,
  statisticsChange,
  summarizeRange,
  todayKey,
  trainingReferenceRanges,
  trendAverageLabel,
  trendGeometry,
  trendReferenceCount,
  type ComparisonBaseline,
  type ComparisonView,
  type DashboardRange,
  type DateSelection,
  type MetricKey,
  type MuscleFamilyView,
  type PerformancePoint,
  type PeriodType,
  type RecordedMove,
  type StatsScope,
  type TrendSeries,
} from '@/shared/utils/trainingStats'

const statusBarHeight = getStatusBarHeight()

/* ============================================================
 * 基础状态：日期区间 / 数据
 * ============================================================ */
const DATE_KEY = 'wp_statistics_date_selection_v1'
const today = ref(todayKey())
const ALLOWED_PERIODS: PeriodType[] = ['week', 'month', 'year']
const calendarPeriods: PeriodType[] = ALLOWED_PERIODS
const periodShortNames: Record<string, string> = { week: '周', month: '月', year: '年' }

const loadSelection = (): DateSelection => {
  try {
    const raw = uni.getStorageSync(DATE_KEY)
    if (!raw) return { ...DEFAULT_DATE_SELECTION }
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
    const normalized = normalizeDateSelection(parsed, today.value)
    if (!normalized || !ALLOWED_PERIODS.includes(normalized.period)) {
      return { ...DEFAULT_DATE_SELECTION, period: 'month', offset: 0, anchor: null }
    }
    return normalized
  } catch {
    return { ...DEFAULT_DATE_SELECTION }
  }
}

const selection = ref<DateSelection>(loadSelection())
const saveSelection = () => {
  try {
    uni.setStorageSync(DATE_KEY, JSON.stringify(selection.value))
  } catch {
    // 忽略存储失败
  }
}

const range = computed<DashboardRange>(() => {
  try {
    return getDashboardRange({ ...selection.value, today: today.value, weekStartsOn: 1 })
  } catch {
    return getDashboardRange({ period: 'week', today: today.value, weekStartsOn: 1 })
  }
})

const updateSelection = (next: DateSelection, preserveZoom = false) => {
  selection.value = next
  saveSelection()
  dropdown.value = ''
  if (!preserveZoom) clearZoomState()
}

const selectPeriod = (p: PeriodType) => {
  updateSelection({ ...selection.value, period: p, offset: 0, anchor: null })
}

const shiftOffset = (dir: number) => {
  const cur = selection.value
  if (dir < 0) {
    const anchor = cur.offset === 0 ? (isCustomPeriod(cur.period) ? null : range.value.end) : cur.anchor
    updateSelection({ ...cur, offset: cur.offset + 1, anchor })
  } else if (cur.offset > 0) {
    updateSelection({ ...cur, offset: cur.offset - 1, anchor: cur.offset - 1 === 0 ? null : cur.anchor })
  }
}

const currentTitle = computed(() => filterTitle(range.value, selection.value, today.value))
const viewBadge = computed(() => {
  const s = selection.value
  if (s.period === 'recent') return `近${s.days}天`
  if (s.period === 'custom') return '自定义'
  if (s.period === 'since') return '某天至今'
  const map: Record<string, string> = { week: '周视图', month: '月视图', quarter: '季视图', year: '年视图' }
  return map[s.period] || '统计视图'
})

const trains = ref<HistoryTrain[]>([])
const loading = ref(false)
const loadError = ref('')
const loaded = ref(false)

const extractTrains = (data: any): HistoryTrain[] => {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.trains)) return data.trains
  return []
}
const refreshTrains = async (force = false) => {
  loading.value = true
  loadError.value = ''
  try {
    const data = await loadHistory(force)
    trains.value = extractTrains(data)
    loaded.value = true
  } catch (err) {
    loadError.value = err instanceof Error ? err.message : '训练记录加载失败'
    loaded.value = true
  } finally {
    loading.value = false
    nextTick(() => setTimeout(measureCharts, 150))
  }
}

/* ============================================================
 * 主题色
 * ============================================================ */
const accentHex = computed(() => '#3478f6')
const hexToRgb = (hex: string) => {
  let h = String(hex || '').replace('#', '').trim()
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const n = parseInt(h, 16)
  if (h.length !== 6 || Number.isNaN(n)) return { r: 10, g: 132, b: 255 }
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}
const accentRgb = computed(() => hexToRgb(accentHex.value))
const heatColor = (alpha: number) => `rgba(${accentRgb.value.r},${accentRgb.value.g},${accentRgb.value.b},${alpha})`
const accentVars = computed(() => {
  const { r, g, b } = accentRgb.value
  const on = '#0a84ff'
  return {
    '--accent': accentHex.value,
    '--accent-rgb': `${r},${g},${b}`,
    '--accent-10': `rgba(${r},${g},${b},0.08)`,
    '--accent-16': `rgba(${r},${g},${b},0.14)`,
    '--accent-on': on,
    '--cmp-up': '#2b9a66',
    '--cmp-down': '#c08a3e',
    '--page-bg': '#f5f5f5',
    '--text': '#1c1c1e',
    '--text-secondary': '#8e8e93',
    '--muted': '#8e8e93',
    '--faint': '#aeaeb2',
    '--line': 'rgba(60,60,67,0.12)',
    '--segment': '#f2f2f7',
    '--empty-cell': 'rgba(60,60,67,0.06)',
    '--card-border': 'rgba(0,0,0,0.04)',
    '--card-shadow': 'none',
    '--soft-blue': '#f7f7f7',
  }
})

/* ============================================================
 * 下拉 / 弹层开关
 * ============================================================ */
const dropdown = ref('')
const toggleDropdown = (name: string) => {
  dropdown.value = dropdown.value === name ? '' : name
}

/* ============================================================
 * 自定义日期区间编辑器
 * ============================================================ */
const dateEditor = reactive({
  visible: false,
  mode: 'custom' as 'custom' | 'since',
  start: '',
  end: '',
  error: '',
})

const openDateEditor = (mode: 'custom' | 'since') => {
  const cur = selection.value
  const isExisting = mode === 'custom' ? cur.period === 'custom' : cur.period === 'since'
  const start = isExisting && cur.customStart ? cur.customStart : addDays(today.value, -29)
  const end = isExisting && mode === 'custom' && cur.customEnd ? cur.customEnd : today.value
  dateEditor.mode = mode
  dateEditor.start = start
  dateEditor.end = end
  dateEditor.error = ''
  dateEditor.visible = true
  dropdown.value = ''
}
const DATE_ERROR_TEXT = '请选择有效日期，开始不能晚于结束，且不能超过今天'
const applyDateEditor = () => {
  const s = dateEditor.start
  const e = dateEditor.mode === 'since' ? today.value : dateEditor.end
  if (!isStatisticsDate(s) || !isStatisticsDate(e) || s > e || e > today.value || s > today.value) {
    dateEditor.error = DATE_ERROR_TEXT
    return
  }
  if (dateEditor.mode === 'since') {
    updateSelection({ period: 'since', days: 30, offset: 0, anchor: null, customStart: s, customEnd: null })
  } else {
    updateSelection({ period: 'custom', days: 30, offset: 0, anchor: null, customStart: s, customEnd: e })
  }
  dateEditor.visible = false
  dateEditor.error = ''
}
const onPeriodTitleClick = () => {
  if (isCustomPeriod(selection.value.period)) {
    openDateEditor(selection.value.period as 'custom' | 'since')
  } else if (selection.value.offset > 0) {
    updateSelection({ ...selection.value, offset: 0, anchor: null })
  }
}

/* ============================================================
 * 范围 / 报表计算
 * ============================================================ */
const scope = ref<StatsScope>('strength')
const setScope = (next: StatsScope) => {
  scope.value = next
  dropdown.value = ''
  familyDetailKey.value = ''
  nextTick(() => setTimeout(measureCharts, 120))
}

const report = computed(() => buildDashboardReport(trains.value, range.value, scope.value))
const review = computed(() => buildTrainingReview(report.value))
const prevCompareTag = computed(() => periodLabel(range.value, true, true))
const reviewTitle = computed(() => {
  const c = report.value.current
  const p = report.value.previous
  if (!c.sessions) return '这段时间还没有完成的训练'
  if (!p.sessions) return '你的训练记录正在积累'
  if (review.value.status === 'more') return `训练节奏比${prevCompareTag.value}更密集`
  if (review.value.status === 'less') return `训练节奏比${prevCompareTag.value}放缓`
  return `训练节奏与${prevCompareTag.value}接近`
})
const goTrain = () => {
  uni.navigateTo({ url: '/pages/template/index' })
}

/* 概览指标下拉 */
const metricOrder: MetricKey[] = ['volume', 'sessions', 'minutes', 'sets']
const metricMenuItems = metricOrder.map((key) => ({ key, ...METRIC_META[key] }))
const compareMetric = ref<MetricKey>('volume')
const overviewMetricMeta = computed(() => METRIC_META[compareMetric.value])
const setCompareMetric = (key: MetricKey) => {
  compareMetric.value = key
  dropdown.value = ''
}
const selectSummaryMetric = (key: string) => {
  if (!(metricOrder as string[]).includes(key)) return
  compareMetric.value = key as MetricKey
  dropdown.value = ''
}
const currentPeriodTag = computed(() => periodLabel(range.value, false, false))

/* 对比基准 */
const baselineKey = ref<ComparisonBaseline>('previous')
interface BaselineOption {
  key: ComparisonBaseline
  tag: string
  start: string
  end: string
  days: number
}
const baselineOptions = computed<BaselineOption[]>(() => {
  const r = range.value
  const refs = trainingReferenceRanges(r)
  const prevDays = diffDays(r.previousEnd, r.previousStart) + 1
  const raw: BaselineOption[] = [
    { key: 'previous', tag: periodLabel(r, true, false), start: r.previousStart, end: r.previousEnd, days: prevDays },
    { key: 'month', tag: referencePeriodLabel(refs.month, 'month'), start: refs.month.start, end: refs.month.end, days: refs.month.days },
    { key: 'year', tag: referencePeriodLabel(refs.year, 'year'), start: refs.year.start, end: refs.year.end, days: refs.year.days },
  ]
  const seen = new Set<string>()
  return raw.filter((opt) => {
    if (!opt.tag) return false
    const k = `${opt.start}|${opt.end}`
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
})
const baselineInfo = computed<BaselineOption | null>(() => {
  return baselineOptions.value.find((o) => o.key === baselineKey.value) || baselineOptions.value[0] || null
})
watch(baselineOptions, (list) => {
  if (list.length && !list.some((o) => o.key === baselineKey.value)) baselineKey.value = list[0].key
})
const setBaseline = (key: ComparisonBaseline) => {
  baselineKey.value = key
  dropdown.value = ''
}
const baselineSummary = computed(() => {
  const info = baselineInfo.value
  if (!info || info.key === 'previous') return report.value.previous
  return summarizeRange(trains.value, { start: info.start, end: info.end, days: info.days }, scope.value, false)
})
const overviewDaily = computed(() => {
  const m = compareMetric.value
  const cur = referenceDailyValue(report.value.current, range.value.days, m)
  const bDays = baselineInfo.value?.days || range.value.days
  const base = referenceDailyValue(baselineSummary.value, bDays, m)
  return { cur, base }
})
const overviewCurText = computed(() => (overviewDaily.value.cur == null ? '—' : formatStatisticsNumber(overviewDaily.value.cur, 1)))
const overviewBaseText = computed(() => (overviewDaily.value.base == null ? '—' : formatStatisticsNumber(overviewDaily.value.base, 1)))
const overviewCurBar = computed(() => {
  const { cur, base } = overviewDaily.value
  const max = Math.max(cur || 0, base || 0)
  return max > 0 ? ((cur || 0) / max) * 100 : 0
})
const overviewBaseBar = computed(() => {
  const { cur, base } = overviewDaily.value
  const max = Math.max(cur || 0, base || 0)
  return max > 0 ? ((base || 0) / max) * 100 : 0
})
const overviewComp = computed<ComparisonView>(() => {
  const m = compareMetric.value
  const { cur, base } = overviewDaily.value
  const bSum = baselineSummary.value
  const baseIsZero = !bSum.sessions || bSum[m] === 0 || (m === 'minutes' && !bSum.timedSessions)
  const missing = (text: string): ComparisonView => ({ missing: true, caption: '', verdict: '', value: '', tone: 'muted', text })
  if (cur == null || base == null) {
    return missing(baseIsZero || base === 0 ? '基准为零' : '暂无可比数据')
  }
  const change = statisticsChange(cur, base)
  if (change.percent == null) {
    return missing(base === 0 ? '基准为零' : '暂无可比数据')
  }
  const up = change.percent > 0
  const down = change.percent < 0
  const verdict = up ? '增加' : down ? '减少' : '持平'
  const value = `${up ? '+' : ''}${formatStatisticsNumber(change.percent, 1)}%`
  return {
    missing: false,
    caption: '日均变化',
    verdict,
    value,
    tone: up ? 'up' : down ? 'down' : 'flat',
    text: `日均变化 ${verdict} ${value}`,
  }
})


/* 摘要卡片 */
const SUMMARY_TONE_CLASS: Record<string, string> = {
  volume: 'tone-blue',
  sessions: 'tone-teal',
  minutes: 'tone-amber',
  sets: 'tone-violet',
}
const summaryTone = (metric: string) => SUMMARY_TONE_CLASS[metric] || 'tone-blue'
const summaryViews = computed<Record<string, { label: string; icon: string; value: string; unit: string; comp: ComparisonView }>>(() => {
  const c = report.value.current
  const p = report.value.previous
  const r = range.value
  return {
    volume: {
      label: '训练容量',
      icon: 'icon-yundong-',
      value: formatStatisticsNumber(c.volume, 1),
      unit: 'kg',
      comp: buildComparison(c.volume, p.volume, r),
    },
    sessions: {
      label: '训练次数 / 天数',
      icon: 'icon-riqi',
      value: formatStatisticsNumber(c.sessions, 0),
      unit: `次 · ${c.trainingDays} 天`,
      comp: buildComparison(c.sessions, p.sessions, r),
    },
    minutes: {
      label: '训练时长',
      icon: 'icon-jilu',
      value: formatStatisticsNumber(c.minutes, 1),
      unit: '分钟',
      comp: buildComparison(c.minutes, p.minutes, r),
    },
    sets: {
      label: '完成组数',
      icon: 'icon-tongji',
      value: formatStatisticsNumber(c.sets, 0),
      unit: '组',
      comp: buildComparison(c.sets, p.sets, r),
    },
  }
})

/* 面板顺序 / 隐藏 / 折叠 */
const PANEL_ORDER_KEY = 'statistics_strength_panel_order_v1'
const PANEL_LAYOUT_KEY = 'statistics_strength_panel_layout_v2'
const readPanelLayout = () => {
  let order: string[] = [...DEFAULT_PANEL_ORDER]
  let hidden: string[] = []
  let collapsed: string[] = []
  try {
    const raw = uni.getStorageSync(PANEL_LAYOUT_KEY)
    if (raw) {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
      order = normalizePanelOrder(parsed?.order)
      hidden = Array.isArray(parsed?.hidden) ? parsed.hidden.filter((k: any) => typeof k === 'string' && STRENGTH_PANELS[k]) : []
      collapsed = Array.isArray(parsed?.collapsed) ? parsed.collapsed.filter((k: any) => typeof k === 'string' && STRENGTH_PANELS[k]) : []
      return { order, hidden, collapsed }
    }
    const legacy = uni.getStorageSync(PANEL_ORDER_KEY)
    if (legacy) {
      const arr = typeof legacy === 'string' ? JSON.parse(legacy) : legacy
      order = normalizePanelOrder(arr)
    }
  } catch {
    // ignore
  }
  return { order, hidden, collapsed }
}
const initialLayout = readPanelLayout()
const panelOrder = ref<string[]>(initialLayout.order)
const hiddenPanels = ref<string[]>(initialLayout.hidden)
const collapsedPanels = ref<string[]>(initialLayout.collapsed)
const savePanelOrder = () => {
  try {
    uni.setStorageSync(PANEL_ORDER_KEY, JSON.stringify(panelOrder.value))
    uni.setStorageSync(
      PANEL_LAYOUT_KEY,
      JSON.stringify({
        order: panelOrder.value,
        hidden: hiddenPanels.value,
        collapsed: collapsedPanels.value,
      }),
    )
  } catch {
    // ignore
  }
}
const visiblePanelOrder = computed(() => panelOrder.value.filter((key) => !hiddenPanels.value.includes(key)))
const sections = computed(() => buildDashboardSections(visiblePanelOrder.value))
const panelList = computed(() =>
  panelOrder.value.map((key, index) => ({
    key,
    index,
    label: STRENGTH_PANELS[key]?.label || key,
    hidden: hiddenPanels.value.includes(key),
    collapsed: collapsedPanels.value.includes(key),
  })),
)
const movePanel = (index: number, dir: number) => {
  const to = index + dir
  if (to < 0 || to >= panelOrder.value.length) return
  const arr = [...panelOrder.value]
  ;[arr[index], arr[to]] = [arr[to], arr[index]]
  panelOrder.value = arr
  savePanelOrder()
}
const movePanelTo = (from: number, to: number) => {
  if (from === to || from < 0 || to < 0 || from >= panelOrder.value.length || to >= panelOrder.value.length) return
  const arr = [...panelOrder.value]
  const [item] = arr.splice(from, 1)
  arr.splice(to, 0, item)
  panelOrder.value = arr
  savePanelOrder()
}
const togglePanelHidden = (key: string) => {
  const hidden = hiddenPanels.value.includes(key)
  hiddenPanels.value = hidden ? hiddenPanels.value.filter((k) => k !== key) : [...hiddenPanels.value, key]
  savePanelOrder()
}
const toggleCollapse = (key: string) => {
  const collapsed = collapsedPanels.value.includes(key)
  collapsedPanels.value = collapsed ? collapsedPanels.value.filter((k) => k !== key) : [...collapsedPanels.value, key]
  savePanelOrder()
}
const isCollapsed = (key: string) => collapsedPanels.value.includes(key)
const resetPanelOrder = () => {
  panelOrder.value = [...DEFAULT_PANEL_ORDER]
  hiddenPanels.value = []
  collapsedPanels.value = []
  savePanelOrder()
}
const sortVisible = ref(false)
const openSortModal = () => {
  dropdown.value = ''
  sortVisible.value = true
}

/* 布局编辑：长按/按住拖拽排序 */
const panelDragging = ref<{ from: number; startY: number; rowHeight: number } | null>(null)
const panelDragY = ref(0)
const panelDragOver = ref(-1)
const getDragClientY = (e: any) => {
  const t = e?.touches?.[0] || e?.changedTouches?.[0]
  if (t && typeof t.clientY === 'number') return t.clientY
  return typeof e?.clientY === 'number' ? e.clientY : 0
}
const startPanelDrag = (index: number, e: any) => {
  if (panelOrder.value.length <= 1) return
  panelDragging.value = { from: index, startY: getDragClientY(e), rowHeight: 58 }
  panelDragY.value = 0
  panelDragOver.value = index
}
const updatePanelDrag = (clientY: number) => {
  const drag = panelDragging.value
  if (!drag) return
  panelDragY.value = clientY - drag.startY
  const offset = Math.round(panelDragY.value / drag.rowHeight)
  const over = Math.max(0, Math.min(panelOrder.value.length - 1, drag.from + offset))
  panelDragOver.value = over
}
const finishPanelDrag = () => {
  const drag = panelDragging.value
  const over = panelDragOver.value
  if (drag && over >= 0 && over !== drag.from) movePanelTo(drag.from, over)
  panelDragging.value = null
  panelDragY.value = 0
  panelDragOver.value = -1
}
const onPanelDragTouchMove = (e: any) => {
  if (!panelDragging.value) return
  updatePanelDrag(getDragClientY(e))
}
const onPanelDragMouseMove = (e: MouseEvent) => {
  if (!panelDragging.value) return
  updatePanelDrag(e.clientY)
}
const onPanelDragMouseUp = () => {
  if (panelDragging.value) finishPanelDrag()
}
const panelRowStyle = (index: number) => {
  if (!panelDragging.value || panelDragging.value.from !== index) return {}
  return { transform: `translateY(${panelDragY.value}px)` }
}
const switchClassic = () => {
  dropdown.value = ''
  uni.showToast({ title: '当前为新版统计，旧版暂未开放', icon: 'none' })
}

/* ============================================================
 * 趋势
 * ============================================================ */
const series = computed<TrendSeries>(() => buildTrendSeries(trains.value, range.value, scope.value))
const selectedDay = ref(0)
watch(
  series,
  (s) => {
    selectedDay.value = s ? s.elapsedDays : 0
  },
  { immediate: true },
)
const trendAvgLabel = computed(() => trendAverageLabel(range.value))
const trendSelectedIndex = computed(() => {
  const s = series.value
  if (!s) return 0
  return Math.max(0, Math.min(selectedDay.value, s.elapsedDays))
})
const trendPoint = computed(() => series.value?.points[trendSelectedIndex.value] || null)
const trendCurVal = computed<number | null>(() => {
  const v = trendPoint.value?.current?.[compareMetric.value]
  return typeof v === 'number' && Number.isFinite(v) ? v : null
})
const trendAvgVal = computed<number | null>(() => {
  const v = trendPoint.value?.average?.[compareMetric.value]
  return typeof v === 'number' && Number.isFinite(v) ? v : null
})
const trendGeo = computed(() => trendGeometry(series.value, compareMetric.value))
const trendSubtitle = computed(() => {
  const map: Record<MetricKey, string> = {
    volume: '累计容量与历史同期对比',
    sessions: '累计次数与历史同期对比',
    minutes: '累计时长与历史同期对比',
    sets: '累计组数与历史同期对比',
  }
  return map[compareMetric.value] || '累计走势与历史同期对比'
})
const trendAreaPath = computed(() => {
  const d = trendGeo.value.currentPath
  if (!d) return ''
  const match = d.match(/([0-9.]+),([0-9.]+)$/)
  if (!match) return ''
  return `${d} L${match[1]},178 L8,178 Z`
})
const trendReadCur = computed(() => (trendCurVal.value == null ? '—' : formatStatisticsNumber(trendCurVal.value, overviewMetricMeta.value.digits)))
const trendReadAvg = computed(() => (trendAvgVal.value == null ? '—' : formatStatisticsNumber(trendAvgVal.value, overviewMetricMeta.value.digits)))
const trendPointCoords = computed(() => {
  const idx = trendSelectedIndex.value
  const geo = trendGeo.value
  const cv = trendCurVal.value
  const av = trendAvgVal.value
  return {
    lineX: geo.xAt(idx),
    cur: cv == null ? null : { x: geo.xAt(idx), y: geo.yAt(cv) },
    avg: av == null ? null : { x: geo.xAt(idx), y: geo.yAt(av) },
  }
})
const trendAxis = computed(() => {
  const s = series.value
  const r = range.value
  if (!s) return { left: formatMonthDay(r.start), mid: formatMonthDay(r.start), right: formatMonthDay(r.periodEnd) }
  const ratio = s.fullDays > 0 ? s.elapsedDays / s.fullDays : 0
  const midDate =
    ratio >= 0.15 && ratio <= 0.85 ? addDays(r.start, s.elapsedDays) : addDays(r.start, Math.floor(s.fullDays / 2))
  return { left: formatMonthDay(r.start), mid: formatMonthDay(midDate), right: formatMonthDay(r.periodEnd) }
})
const trendCmp = computed<ComparisonView>(() => {
  const missing = (text: string): ComparisonView => ({ missing: true, caption: '', verdict: '', value: '', tone: 'muted', text })
  const cur = trendCurVal.value
  const avg = trendAvgVal.value
  const count = trendReferenceCount(range.value)
  const avgLabel = trendAvgLabel.value
  if (!series.value || cur == null) {
    return missing(compareMetric.value === 'minutes' ? '暂无有效时长记录' : '暂无记录')
  }
  if (avg == null) return missing(`${avgLabel}暂无可比数据`)
  if (avg === 0) return missing(count === 1 ? `${avgLabel}数据为零` : '历史均值为零')
  const change = statisticsChange(cur, avg)
  if (change.percent == null) return missing(count === 1 ? `${avgLabel}数据为零` : '历史均值为零')
  const up = change.percent > 0
  const down = change.percent < 0
  const verdict = up ? '增加' : down ? '减少' : '持平'
  const value = `${up ? '+' : ''}${formatStatisticsNumber(change.percent, 1)}%`
  return {
    missing: false,
    caption: `较${avgLabel}`,
    verdict,
    value,
    tone: up ? 'up' : down ? 'down' : 'flat',
    text: `较${avgLabel} ${verdict} ${value}`,
  }
})

/* 趋势选点浮层 / 基线显隐 / 框选放大 */
const showBaseline = ref(true)
const toggleBaseline = () => {
  showBaseline.value = !showBaseline.value
}
const trendSelectedDate = computed(() => series.value?.points[trendSelectedIndex.value]?.date || '')
const trendDayWorkout = computed(() => {
  const date = trendSelectedDate.value
  if (!date) return null
  return report.value.current.workouts.find((w) => w.date === date) || null
})
const trendTooltipLeft = computed(() => {
  const pct = (trendPointCoords.value.lineX / 320) * 100
  return Math.max(19, Math.min(81, pct))
})
const goTrendWorkout = () => {
  if (!trendSelectedDate.value || !trendDayWorkout.value) return
  goTrendWorkoutForDate(trendSelectedDate.value)
}
const goTrendWorkoutForDate = (date: string) => {
  if (!date) return
  uni.navigateTo({ url: `/pages/history/detail/index?date=${date}` })
}

const brushMode = ref(false)
const brushAnchor = ref<number | null>(null)
const brushCurrent = ref<number | null>(null)
const savedSelectionBeforeZoom = ref<DateSelection | null>(null)
const hasZoomRange = ref(false)
const brushRect = computed(() => {
  const a = brushAnchor.value
  const b = brushCurrent.value
  const s = series.value
  if (a == null || b == null || !s) return null
  const geo = trendGeo.value
  const lo = Math.max(0, Math.min(a, b))
  const hi = Math.min(s.elapsedDays, Math.max(a, b))
  const x1 = geo.xAt(lo)
  const x2 = geo.xAt(hi)
  return { x: Math.min(x1, x2), width: Math.max(2, Math.abs(x2 - x1)) }
})
const dayFromClientX = (clientX: number) => {
  const s = series.value
  if (!s) return 0
  const rect = chartRects.trend || { left: 20, width: 335 }
  const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
  const localX = ratio * 320
  const idx = Math.round(((localX - 8) / 304) * s.fullDays)
  return Math.max(0, Math.min(s.elapsedDays, idx))
}
const toggleBrushMode = () => {
  brushMode.value = !brushMode.value
  brushAnchor.value = null
  brushCurrent.value = null
  dropdown.value = ''
}
const beginBrush = (clientX: number) => {
  const day = dayFromClientX(clientX)
  brushAnchor.value = day
  brushCurrent.value = day
  selectedDay.value = day
}
const updateBrush = (clientX: number) => {
  if (brushAnchor.value == null) return
  const day = dayFromClientX(clientX)
  brushCurrent.value = day
  selectedDay.value = day
}
const commitBrush = () => {
  const a = brushAnchor.value
  const b = brushCurrent.value
  const s = series.value
  brushAnchor.value = null
  brushCurrent.value = null
  if (a == null || b == null || !s) return
  const lo = Math.max(0, Math.min(a, b))
  const hi = Math.min(s.elapsedDays, Math.max(a, b))
  if (hi - lo < 1) {
    uni.showToast({ title: '请拖选至少 2 天', icon: 'none' })
    return
  }
  const start = s.points[lo]?.date
  const end = s.points[hi]?.date
  if (!start || !end) return
  if (!hasZoomRange.value) savedSelectionBeforeZoom.value = { ...selection.value }
  hasZoomRange.value = true
  brushMode.value = false
  updateSelection(
    {
      ...selection.value,
      period: 'custom',
      days: Math.max(1, diffDays(end, start) + 1),
      offset: 0,
      anchor: null,
      customStart: start,
      customEnd: end,
    },
    true,
  )
  uni.showToast({ title: `已放大 ${formatMonthDay(start)}–${formatMonthDay(end)}`, icon: 'none' })
}
const clearZoomState = () => {
  savedSelectionBeforeZoom.value = null
  hasZoomRange.value = false
  brushMode.value = false
  brushAnchor.value = null
  brushCurrent.value = null
}
const resetTrendZoom = () => {
  if (savedSelectionBeforeZoom.value) {
    updateSelection({ ...savedSelectionBeforeZoom.value }, true)
  } else {
    updateSelection({ ...selection.value, period: 'month', offset: 0, anchor: null, customStart: null, customEnd: null }, true)
  }
  clearZoomState()
}

/* ============================================================
 * 肌群分布
 * ============================================================ */
const bodyRole = ref<'primary' | 'secondary'>('primary')
const bodyRoles: Array<{ key: 'primary' | 'secondary'; label: string }> = [
  { key: 'primary', label: '主要训练' },
  { key: 'secondary', label: '辅助参与' },
]
const roleLabel = (role: string) => (role === 'primary' ? '主要训练' : '辅助参与')
const setBodyRole = (role: 'primary' | 'secondary') => {
  bodyRole.value = role
  familyDetailKey.value = ''
  highlightMuscleKey.value = ''
}
const muscleMap = computed(() => buildStatisticsMuscleMap(report.value.current, bodyRole.value))
const malePaths = BODY_PATHS.male
const REGION_TO_GROUP: Record<string, string> = {}
STATISTICS_MUSCLE_GROUPS.forEach((g) => g.regions.forEach((r) => (REGION_TO_GROUP[r] = g.key)))
const GROUPS_BY_KEY: Record<string, (typeof STATISTICS_MUSCLE_GROUPS)[number]> = {}
STATISTICS_MUSCLE_GROUPS.forEach((g) => (GROUPS_BY_KEY[g.key] = g))

const highlightMuscleKey = ref('')
const highlightedGroupKeys = computed(() => {
  const key = highlightMuscleKey.value
  if (!key) return new Set<string>()
  for (const sec of muscleMap.value.sections) {
    for (const fam of sec.families) {
      if (fam.key === key) return new Set(fam.children.map((c) => c.key))
    }
  }
  return new Set([key])
})
const highlightedRegions = computed(() => {
  const set = new Set<string>()
  highlightedGroupKeys.value.forEach((key) => {
    const group = GROUPS_BY_KEY[key]
    if (group) group.regions.forEach((r) => set.add(r))
  })
  return set
})
const isRegionHighlighted = (region: string) => highlightedRegions.value.has(region)
const isGluteRegion = (region: string) => ['GluteusMaximus', 'GluteusMedius', 'GluteusMinimus'].includes(region)
const regionFill = (region: string) => {
  if (region === 'Border' || region === 'st0' || region === 'unpainted' || region === 'default') return 'rgba(0,0,0,0.3)'
  if (isRegionHighlighted(region)) return accentHex.value
  const info = muscleMap.value.regions[region]
  if (!info) return 'rgba(0,0,0,0.07)'
  return heatColor(HEATMAP_ALPHAS[info.level] ?? 1)
}
const onBodyRegionClick = (region: string) => {
  const groupKey = REGION_TO_GROUP[region]
  if (!groupKey) return
  highlightMuscleKey.value = groupKey
  for (const sec of muscleMap.value.sections) {
    for (const fam of sec.families) {
      if (fam.children.some((c) => c.key === groupKey)) {
        familyDetailKey.value = fam.key
        return
      }
    }
  }
}

/** 正面 / 背面分别使用紧贴人体边界的 viewBox，各自占满半行，尽量放大 */
const BODY_VIEWBOXES = ['133 0 366 702', '745 0 366 702']

/** App 端用 v-html 注入的 SVG 标记（H5 继续用模板内联 svg） */
const bodySvgMarkup = computed(() => {
  const paths = malePaths
    .map(([region, d]) => {
      const active = isRegionHighlighted(region)
      const bordered = isGluteRegion(region) || active
      const stroke = bordered ? '#ffffff' : 'none'
      const strokeWidth = bordered ? 2 : 0
      return `<path data-region="${region}" d="${d}" fill="${regionFill(region)}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round" style="cursor:pointer;transition:fill 0.2s;"></path>`
    })
    .join('')
  const svgStyle = 'width:50%;max-width:50%;flex:0 0 50%;height:auto;display:block;'
  return BODY_VIEWBOXES.map(
    (viewBox) =>
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" preserveAspectRatio="xMidYMid meet" style="${svgStyle}">${paths}</svg>`
  ).join('')
})

const onBodyFigureClick = (e: any) => {
  const x = e?.detail?.x
  const y = e?.detail?.y
  if (typeof x !== 'number' || typeof y !== 'number') return
  const query = uni.createSelectorQuery()
  query.select('.body-figure').boundingClientRect()
  query.exec((res: any[]) => {
    const rect = res && res[0]
    if (!rect) return
    const region = hitTestBodyFigure(x, y, rect)
    if (region) onBodyRegionClick(region)
  })
}

const unmappedVisible = ref(false)
const unmappedMoves = computed(() => {
  const keys = report.value.current.unmappedMuscleMoves || []
  return keys.map((key) => {
    const rec = report.value.current.recordedMoves.find((m) => m.key === key)
    return { key, label: rec?.label || moveLabel(key), sets: rec?.sets || 0, volume: rec?.volume || 0 }
  })
})
const openUnmappedMoves = () => {
  if (!unmappedMoves.value.length) return
  unmappedVisible.value = true
}
const goExerciseDetail = (key: string) => {
  unmappedVisible.value = false
  uni.navigateTo({ url: `/pages/exercise/detail/index?key=${encodeURIComponent(key)}` })
}

const familyDetailKey = ref('')
const familyDetail = computed<MuscleFamilyView | null>(() => {
  if (!familyDetailKey.value) return null
  for (const sec of muscleMap.value.sections) {
    for (const fam of sec.families) {
      if (fam.key === familyDetailKey.value) return fam
    }
  }
  return null
})
const familyMaxAll = computed(() => {
  let max = 1
  muscleMap.value.sections.forEach((sec) => sec.families.forEach((fam) => (max = Math.max(max, fam.sets || 0))))
  return max
})
const familyMaxChildren = computed(() => {
  if (!familyDetail.value) return 1
  return Math.max(1, ...familyDetail.value.children.map((c) => c.sets || 0))
})
const familyState = (fam: MuscleFamilyView) => {
  if (fam.sets == null) return '已训练'
  return fam.sets > 0 ? `${formatStatisticsNumber(fam.sets, 0)} 组` : '未训练'
}
const familyWidth = (fam: MuscleFamilyView) => `${Math.min(100, ((fam.sets || 0) / familyMaxAll.value) * 100)}%`
const childWidth = (child: { sets: number }) => `${Math.min(100, ((child.sets || 0) / familyMaxChildren.value) * 100)}%`
const isFamilyHighlighted = (fam: MuscleFamilyView) => fam.children.some((c) => highlightedGroupKeys.value.has(c.key))
const isChildHighlighted = (child: { key: string }) => highlightedGroupKeys.value.has(child.key)
const openFamily = (fam: MuscleFamilyView) => {
  highlightMuscleKey.value = fam.key
  familyDetailKey.value = fam.key
}

const muscleMovesVisible = ref(false)
const muscleMovesCtx = reactive({ groupKey: '', childLabel: '', role: 'primary' as 'primary' | 'secondary' })
const openMuscleMoves = (groupKey: string, childLabel: string) => {
  highlightMuscleKey.value = groupKey
  muscleMovesCtx.groupKey = groupKey
  muscleMovesCtx.childLabel = childLabel
  muscleMovesCtx.role = bodyRole.value
  muscleMovesVisible.value = true
}
const muscleMoveRows = computed(() => {
  const bucket = report.value.current.muscleRoles?.[muscleMovesCtx.role]
  const map = bucket?.muscleGroupMoves?.[muscleMovesCtx.groupKey] || {}
  return Object.values(map).sort((a, b) => b.sets - a.sets)
})
const muscleMoveExtra = (row: { reps: number; volume: number; timedSeconds: number }) => {
  const vol = formatStatisticsNumber(row.volume, Number.isInteger(row.volume) ? 0 : 1)
  return `${formatStatisticsNumber(row.reps, 0)} 次 · ${vol} kg · ${formatStatisticsNumber(row.timedSeconds, 0)} 秒`
}

/* ============================================================
 * 训练热力图 / 肌群平衡 / 训练战报
 * ============================================================ */
const weekdayMondayIndex = (date: string) => {
  const d = new Date(`${date}T00:00:00Z`).getUTCDay()
  return (d + 6) % 7
}
const heatmapEnd = computed(() => {
  const end = range.value.end
  return addDays(end, 6 - weekdayMondayIndex(end))
})
const heatmapStart = computed(() => addDays(heatmapEnd.value, -111))
const heatmapSummary = computed(() =>
  summarizeRange(
    trains.value,
    { start: heatmapStart.value, end: range.value.end, days: Math.max(1, diffDays(range.value.end, heatmapStart.value) + 1) },
    scope.value,
    false,
  ),
)
const heatWorkoutByDate = computed(() => {
  const map: Record<string, { date: string; title: string; minutes: number; timed: boolean; volume: number; sets: number }> = {}
  heatmapSummary.value.workouts.forEach((w) => (map[w.date] = w))
  return map
})
const heatMaxSets = computed(() => Math.max(1, ...heatmapSummary.value.workouts.map((w) => w.sets || 0)))
const heatmapColumns = computed(() => {
  const cols: Array<
    Array<{
      date: string
      day: number
      future: boolean
      afterRange: boolean
      workout: { date: string; title: string; minutes: number; timed: boolean; volume: number; sets: number } | null
      level: number
    }>
  > = []
  const maxSets = heatMaxSets.value
  for (let w = 0; w < 16; w++) {
    const col: Array<any> = []
    for (let d = 0; d < 7; d++) {
      const date = addDays(heatmapStart.value, w * 7 + d)
      const workout = heatWorkoutByDate.value[date] || null
      const level = workout ? Math.max(1, Math.min(5, Math.ceil((workout.sets / maxSets) * 5))) : 0
      col.push({
        date,
        day: Number(date.slice(8, 10)),
        future: date > today.value,
        afterRange: date > range.value.end,
        workout,
        level,
      })
    }
    cols.push(col)
  }
  return cols
})
const heatWeekLabels = computed(() => {
  let lastMonth = ''
  return heatmapColumns.value.map((col, idx) => {
    const month = col[0].date.slice(0, 7)
    if (idx === 0 || month !== lastMonth) {
      lastMonth = month
      return `${Number(month.slice(5, 7))}月`
    }
    return ''
  })
})
const heatWeekdayLabels = ['一', '二', '三', '四', '五', '六', '日']
const weekdayLabelFor = (date: string) => `周${heatWeekdayLabels[weekdayMondayIndex(date)] || ''}`
const heatSelectedDate = ref('')
const heatSelectedCell = computed(() => {
  const cols = heatmapColumns.value
  if (!cols.length) return null
  if (heatSelectedDate.value) {
    for (const col of cols) {
      const hit = col.find((c) => c.date === heatSelectedDate.value)
      if (hit) return hit
    }
  }
  const all = cols.flat()
  const withWorkout = all.filter((c) => c.workout)
  if (withWorkout.length) return withWorkout[withWorkout.length - 1]
  const past = all.filter((c) => !c.future)
  return past[past.length - 1] || all[all.length - 1] || null
})
const heatCellStyle = (cell: { level: number; afterRange: boolean; future: boolean }) => {
  if (cell.future || cell.afterRange) return { backgroundColor: 'rgba(30,62,105,0.035)' }
  if (!cell.level) return { backgroundColor: 'rgba(30,62,105,0.07)' }
  return { backgroundColor: heatColor(HEATMAP_ALPHAS[Math.min(cell.level - 1, HEATMAP_ALPHAS.length - 1)]) }
}
const selectHeatCell = (cell: { date: string; future: boolean; afterRange: boolean }) => {
  if (cell.future) return
  heatSelectedDate.value = cell.date
}
const heatStreak = computed(() => {
  const map = heatWorkoutByDate.value
  let cursor = today.value > range.value.end ? range.value.end : today.value
  if (!map[cursor]) cursor = addDays(cursor, -1)
  let count = 0
  while (map[cursor] && count < 112) {
    count += 1
    cursor = addDays(cursor, -1)
  }
  return count
})
const heatActiveDays = computed(() => heatmapSummary.value.trainingDays)

const balanceFamilies = computed(() => {
  const items: Array<{
    key: string
    label: string
    section: string
    sets: number
    pct: number
    children: Array<{ key: string; label: string; detailLabel: string; sets: number }>
  }> = []
  muscleMap.value.sections.forEach((sec) => {
    sec.families.forEach((fam) => {
      const sets = fam.children.reduce((sum, c) => sum + (c.sets || 0), 0)
      items.push({
        key: fam.key,
        label: fam.label,
        section: sec.label,
        sets,
        pct: 0,
        children: fam.children.map((c) => ({ key: c.key, label: c.label, detailLabel: c.detailLabel, sets: c.sets || 0 })),
      })
    })
  })
  const total = items.reduce((sum, item) => sum + item.sets, 0)
  const maxSets = Math.max(1, ...items.map((i) => i.sets))
  items.forEach((item) => {
    item.pct = total > 0 ? Math.round((item.sets / total) * 100) : 0
  })
  const sorted = [...items].sort((a, b) => b.sets - a.sets)
  const trainedGroups = muscleMap.value.groups.filter((g) => g.sets > 0).length
  const totalGroups = muscleMap.value.groups.length || 1
  const weakFamilies = items.filter((i) => i.sets === 0).map((i) => i.label.replace('臀腿', '臀腿'))
  return {
    items,
    sorted,
    activeItems: sorted.filter((i) => i.sets > 0),
    maxSets,
    totalSets: total,
    coverage: Math.round((trainedGroups / totalGroups) * 100),
    trainedGroups,
    totalGroups,
    top: sorted[0] || null,
    weakFamilies,
  }
})
const balanceFocusKey = ref('')
const balanceFocus = computed(() => balanceFamilies.value.items.find((i) => i.key === balanceFocusKey.value) || null)
const toggleBalanceFamily = (key: string) => {
  balanceFocusKey.value = balanceFocusKey.value === key ? '' : key
}
const openBalanceChild = (child: { key: string; detailLabel: string; label: string }) => {
  highlightMuscleKey.value = child.key
  openMuscleMoves(child.key, child.detailLabel || child.label)
}
const balanceBarWidth = (sets: number) => `${Math.max(0, Math.min(100, (sets / balanceFamilies.value.maxSets) * 100))}%`

const reportBestLift = computed(() => {
  for (const key of subscribedMoves.value) {
    const hit = findBestResultForMove(report.value.progress, key)
    if (hit && hit.score > 0) {
      return {
        label: hit.label || moveLabel(key),
        score: hit.score,
        unit: hit.kind === 'reps' ? '次' : 'kg',
        date: hit.date || '',
      }
    }
  }
  const fallback = report.value.progress.find((p) => p.score > 0)
  if (!fallback) return null
  return {
    label: fallback.label || '训练表现',
    score: fallback.score,
    unit: fallback.kind === 'reps' ? '次' : 'kg',
    date: fallback.date || '',
  }
})
const reportVolumeComp = computed(() => buildComparison(report.value.current.volume, report.value.previous.volume, range.value))
const reportHeadline = computed(() => {
  const c = report.value.current
  if (!c.sessions) return '下一场训练，就是新的开始'
  if (reportVolumeComp.value.missing) return `完成 ${c.sessions} 次训练，保持自己的节奏`
  return `训练容量${reportVolumeComp.value.verdict} ${reportVolumeComp.value.value}`
})
const reportCopyText = computed(() => {
  const c = report.value.current
  const best = reportBestLift.value
  const parts = [
    `${currentTitle.value}训练战报`,
    `完成 ${c.sessions} 次训练 / ${c.trainingDays} 天`,
    `训练容量 ${formatStatisticsNumber(c.volume, 1)} kg`,
    `训练时长 ${formatStatisticsNumber(c.minutes, 1)} 分钟`,
    `完成 ${formatStatisticsNumber(c.sets, 0)} 组`,
  ]
  if (best) parts.push(`最佳表现 ${best.label} ${formatStatisticsNumber(best.score, 1)} ${best.unit}`)
  if (balanceFamilies.value.top && balanceFamilies.value.top.sets > 0) {
    parts.push(`主要训练部位 ${balanceFamilies.value.top.label} ${balanceFamilies.value.top.sets} 组`)
  }
  return parts.join(' · ')
})
const copyReportText = () => {
  try {
    uni.setClipboardData({
      data: reportCopyText.value,
      success: () => uni.showToast({ title: '战报文案已复制', icon: 'none' }),
    })
  } catch {
    uni.showToast({ title: '复制失败，请重试', icon: 'none' })
  }
}

/* ============================================================
 * 动作表现 / 订阅
 * ============================================================ */
const PERF_MOVES_KEY = 'STA_Moves_storekey'
const DEFAULT_SUBSCRIBED = ['benchpress', 'squat', 'deadlift', 'upperdumbellpress']
const DEFAULT_MOVE_LABELS: Record<string, string> = {
  benchpress: '杠铃卧推',
  squat: '杠铃深蹲',
  deadlift: '硬拉',
  upperdumbellpress: '上斜哑铃卧推',
}
const readStoredArray = (key: string): string[] | null => {
  try {
    const raw = uni.getStorageSync(key)
    if (raw === '' || raw === null || raw === undefined) return null
    const arr = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (!Array.isArray(arr)) return null
    return arr.filter((x: any) => typeof x === 'string')
  } catch {
    return null
  }
}
const writeStoredArray = (key: string, arr: string[]) => {
  try {
    uni.setStorageSync(key, JSON.stringify(arr))
  } catch {
    // ignore
  }
}
const readStoredObject = (key: string): any => {
  try {
    const raw = uni.getStorageSync(key)
    if (!raw) return null
    return typeof raw === 'string' ? JSON.parse(raw) : raw
  } catch {
    return null
  }
}
const writeStoredObject = (key: string, value: any) => {
  try {
    uni.setStorageSync(key, JSON.stringify(value))
  } catch {
    // ignore
  }
}
const removeStored = (key: string) => {
  try {
    uni.removeStorageSync(key)
  } catch {
    // ignore
  }
}

const subscribedMoves = ref<string[]>((readStoredArray(PERF_MOVES_KEY) || DEFAULT_SUBSCRIBED).slice(0, 6))
const saveSubscribed = () => writeStoredArray(PERF_MOVES_KEY, subscribedMoves.value)
const perfTabs: Array<{ key: 'oneRm' | 'maxWeight'; label: string }> = [
  { key: 'oneRm', label: '1RM 预估' },
  { key: 'maxWeight', label: '最大重量' },
]
const perfTab = ref<'oneRm' | 'maxWeight'>('oneRm')

const lifetimeMoves = computed<Record<string, RecordedMove>>(() => buildLifetimeMoves(trains.value, today.value))
const moveLabel = (key: string) => lifetimeMoves.value[key]?.label || DEFAULT_MOVE_LABELS[key] || '自定义动作'
const brokenImages = reactive<Record<string, boolean>>({})
const imgSrc = (key: string) => {
  if (brokenImages[key]) return ''
  try {
    return getExerciseMedia(key).image || ''
  } catch {
    return ''
  }
}
const markBroken = (key: string) => {
  brokenImages[key] = true
}

const sparkPathFor = (key: string, kind: string) => {
  const days = buildExerciseDaily(trains.value, key, range.value.start, range.value.end)
  const series = exerciseTrendSeries(days, '', kind === 'oneRm' ? 'estimated1RM' : 'maxWeight', true)
  const points = series?.points || []
  if (!points.length) {
    return { path: '', area: '', hasData: false, count: 0, firstDate: '', lastDate: '', lastValue: 0 }
  }
  const values = points.map((p) => p.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const flat = max === min
  const span = max - min || 1
  const count = points.length
  const coords = points.map((p, i) => ({
    x: count > 1 ? 2 + (i / (count - 1)) * 96 : 50,
    y: flat ? 16 : 28 - ((p.value - min) / span) * 22,
  }))
  const path = coords.map((c, i) => `${i ? 'L' : 'M'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ')
  const area = `${path} L${coords[coords.length - 1].x.toFixed(1)},30 L${coords[0].x.toFixed(1)},30 Z`
  return {
    path,
    area,
    hasData: true,
    count,
    firstDate: points[0].date,
    lastDate: points[count - 1].date,
    lastValue: points[count - 1].value,
  }
}
const perfExpandedKey = ref('')
const togglePerfTile = (tile: { key: string }) => {
  perfExpandedKey.value = perfExpandedKey.value === tile.key ? '' : tile.key
}
const perfTiles = computed(() => {
  const progressList = perfTab.value === 'oneRm' ? report.value.progress : report.value.maxWeightProgress
  const recordedMap: Record<string, RecordedMove> = {}
  report.value.current.recordedMoves.forEach((m) => (recordedMap[m.key] = m))
  return subscribedMoves.value.map((key, index) => {
    const life = lifetimeMoves.value[key]
    const result = findBestResultForMove(progressList, key)
    return {
      key,
      rank: index + 1,
      label: life?.label || DEFAULT_MOVE_LABELS[key] || '自定义动作',
      result,
      recorded: recordedMap[key] || null,
      spark: sparkPathFor(key, perfTab.value),
      breakthrough: !!result && typeof result.percent === 'number' && result.percent > 0,
    }
  })
})
const perfComp = (result: PerformancePoint): ComparisonView => {
  const missing = (text: string): ComparisonView => ({ missing: true, caption: '', verdict: '', value: '', tone: 'muted', text })
  if (!result || result.percent == null) return missing(`${prevCompareTag.value}暂无可比数据`)
  const pct = Number(result.percent)
  const up = pct > 0
  const down = pct < 0
  const verdict = up ? '增加' : down ? '减少' : '持平'
  const value = `${up ? '+' : ''}${formatStatisticsNumber(pct, 1)}%`
  return {
    missing: false,
    caption: comparisonCaption(range.value),
    verdict,
    value,
    tone: up ? 'up' : down ? 'down' : 'flat',
    text: `${comparisonCaption(range.value)} ${verdict} ${value}`,
  }
}
const recordedSummary = (recorded: RecordedMove) => {
  if (recorded.reps > 0) return `${formatStatisticsNumber(recorded.reps, 0)} 次`
  if (recorded.timedSeconds > 0) return `${formatStatisticsNumber(recorded.timedSeconds, 0)} 秒`
  return '0 次'
}

const perfManageVisible = ref(false)
const openPerfManage = () => {
  dropdown.value = ''
  perfManageVisible.value = true
}
const perfCandidates = computed(() => {
  const selected = new Set(subscribedMoves.value)
  return Object.values(lifetimeMoves.value)
    .filter((m) => !m.bodyweight && !selected.has(m.key))
    .sort((a, b) => b.sessions - a.sessions || b.sets - a.sets || b.date.localeCompare(a.date))
    .map((m) => ({ key: m.key, label: m.label, sessions: m.sessions, sets: m.sets }))
})
const addSubscribed = (key: string) => {
  if (subscribedMoves.value.length >= 6) {
    uni.showToast({ title: '最多订阅 6 个动作', icon: 'none' })
    return
  }
  if (subscribedMoves.value.includes(key)) return
  subscribedMoves.value = [...subscribedMoves.value, key]
  saveSubscribed()
}
const removeSubscribed = (index: number) => {
  const arr = [...subscribedMoves.value]
  arr.splice(index, 1)
  subscribedMoves.value = arr
  saveSubscribed()
}
const moveSubscribed = (index: number, dir: number) => {
  const to = index + dir
  const arr = [...subscribedMoves.value]
  if (to < 0 || to >= arr.length) return
  ;[arr[index], arr[to]] = [arr[to], arr[index]]
  subscribedMoves.value = arr
  saveSubscribed()
}

/* ============================================================
 * 自重训练关注列表
 * ============================================================ */
const BW_MOVES_KEY = 'statistics_bodyweight_moves_v1'
const bwStored = ref<string[] | null>(readStoredArray(BW_MOVES_KEY))
const bwSort = (a: RecordedMove, b: RecordedMove) =>
  b.sessions - a.sessions || b.sets - a.sets || b.reps - a.reps || a.key.localeCompare(b.key)
const bwLifetimeList = computed(() => Object.values(lifetimeMoves.value).filter((m) => m.bodyweight).sort(bwSort))
const defaultBwKeys = computed(() => bwLifetimeList.value.slice(0, 10).map((m) => m.key))
const bwSelected = computed(() =>
  (bwStored.value ?? defaultBwKeys.value).filter((key) => !!lifetimeMoves.value[key]).slice(0, 20),
)
const saveBw = (arr: string[]) => {
  bwStored.value = [...arr]
  writeStoredArray(BW_MOVES_KEY, bwStored.value)
}
const bwCards = computed(() => {
  const recorded: Record<string, RecordedMove> = {}
  report.value.current.recordedMoves.forEach((m) => (recorded[m.key] = m))
  return bwSelected.value
    .map((key) => {
      const life = lifetimeMoves.value[key]
      if (!life) return null
      const period = recorded[key]
      return { key, label: life.label, file: life.file, periodReps: period?.reps || 0, lifetime: life }
    })
    .filter((x): x is NonNullable<typeof x> => !!x)
})
const bwManageVisible = ref(false)
const openBwManage = () => {
  dropdown.value = ''
  bwManageVisible.value = true
}
const bwCandidates = computed(() => {
  const selected = new Set(bwSelected.value)
  return bwLifetimeList.value.filter((m) => !selected.has(m.key))
})
const addBw = (key: string) => {
  if (bwSelected.value.length >= 20) {
    uni.showToast({ title: '最多关注 20 个动作', icon: 'none' })
    return
  }
  if (bwSelected.value.includes(key)) return
  saveBw([...bwSelected.value, key])
}
const removeBw = (index: number) => {
  const arr = [...bwSelected.value]
  arr.splice(index, 1)
  saveBw(arr)
}
const moveBw = (index: number, dir: number) => {
  const to = index + dir
  const arr = [...bwSelected.value]
  if (to < 0 || to >= arr.length) return
  ;[arr[index], arr[to]] = [arr[to], arr[index]]
  saveBw(arr)
}

/* ============================================================
 * 单个动作趋势弹窗
 * ============================================================ */
const exVisible = ref(false)
const exMove = ref<{ key: string; label: string; file?: string; preferredKind: string } | null>(null)
const exRange = ref({ start: '', end: '' })
const exCustom = ref(false)
const exDateEditing = ref(false)
const exDateDraft = reactive({ start: '', end: '' })
const exDateError = ref('')
const exSelectedIndex = ref(0)

const exDays = computed(() => {
  if (!exMove.value) return []
  return buildExerciseDaily(trains.value, exMove.value.key, exRange.value.start, exRange.value.end)
})
const exSeries = computed(() => {
  if (!exMove.value) return null
  return exerciseTrendSeries(exDays.value, '', exMove.value.preferredKind, exCustom.value)
})
const exMeta = computed(() => TREND_KIND_META[exSeries.value?.kind || 'sets'] || TREND_KIND_META.sets)
const exGeo = computed(() => {
  if (!exSeries.value || !exSeries.value.points.length) return null
  return exerciseTrendGeometry(exSeries.value.points)
})
const exSelectedPoint = computed(() => {
  if (!exSeries.value || !exSeries.value.points.length) return null
  return exSeries.value.points[Math.max(0, Math.min(exSelectedIndex.value, exSeries.value.points.length - 1))]
})
const exSelectedCoord = computed(() => {
  if (!exGeo.value) return null
  return exGeo.value.coordinates[Math.max(0, Math.min(exSelectedIndex.value, exGeo.value.coordinates.length - 1))]
})
watch(exSeries, (s) => {
  exSelectedIndex.value = s && s.points.length ? s.points.length - 1 : 0
})
const exSubtitle = computed(() => {
  if (!exSeries.value || !exMove.value) return ''
  return `${exMeta.value.label} · ${formatMonthDay(exRange.value.start)}–${formatMonthDay(exRange.value.end)}`
})
const exDelta = computed<number | null>(() => {
  const pts = exSeries.value?.points
  if (!pts || !pts.length || !exSelectedPoint.value) return null
  return exSelectedPoint.value.value - pts[0].value
})
const exDeltaTone = computed(() => {
  if (exDelta.value == null || exDelta.value === 0) return 'flat'
  return exDelta.value > 0 ? 'up' : 'down'
})
const exDeltaText = computed(() => {
  const pts = exSeries.value?.points
  if (!pts || !pts.length || exDelta.value == null || !exSelectedPoint.value) return ''
  const delta = exDelta.value
  const sign = delta > 0 ? '+' : ''
  return `较${formatMonthDay(pts[0].date)} ${sign}${formatStatisticsNumber(delta, exMeta.value.digits)} ${exMeta.value.unit}`
})
const exAxis = computed(() => {
  const pts = exSeries.value?.points || []
  if (!pts.length) return { left: '', mid: '', right: '' }
  return {
    left: formatMonthDay(pts[0].date),
    mid: pts.length > 1 ? formatMonthDay(pts[Math.floor((pts.length - 1) / 2)].date) : '',
    right: formatMonthDay(pts[pts.length - 1].date),
  }
})
const exGeoTicks = computed(() => exGeo.value?.ticks || [])
const exYTicks = computed(() =>
  exGeoTicks.value.map((t) => ({
    text: formatStatisticsNumber(t.value, Number.isInteger(t.value) ? 0 : exMeta.value.digits),
    topPct: (t.y / 152) * 100,
  })),
)

const openExerciseTrend = (item: { key: string; label: string; file?: string }, preferredKind: string) => {
  dropdown.value = ''
  const key = exerciseTrendRangeKey(item.key)
  const saved = readStoredObject(key)
  let rng = defaultExerciseTrendRange(range.value.end)
  let custom = false
  if (saved && isStatisticsDate(saved.start) && isStatisticsDate(saved.end) && saved.start <= saved.end && saved.end <= today.value) {
    rng = { start: saved.start, end: saved.end }
    custom = true
  }
  exMove.value = { key: item.key, label: item.label, file: item.file, preferredKind }
  exRange.value = rng
  exCustom.value = custom
  exDateEditing.value = false
  exDateError.value = ''
  exSelectedIndex.value = 0
  exVisible.value = true
  nextTick(() => setTimeout(measureCharts, 120))
}
const closeExercise = () => {
  exVisible.value = false
  exDateEditing.value = false
  exMove.value = null
}
const openExDateEditor = () => {
  exDateDraft.start = exRange.value.start
  exDateDraft.end = exRange.value.end
  exDateError.value = ''
  exDateEditing.value = true
}
const applyExDate = () => {
  const s = exDateDraft.start
  const e = exDateDraft.end
  if (!isStatisticsDate(s) || !isStatisticsDate(e) || s > e || e > today.value) {
    exDateError.value = '请选择有效日期，开始不能晚于结束，且不能超过今天'
    return
  }
  if (exMove.value) writeStoredObject(exerciseTrendRangeKey(exMove.value.key), { start: s, end: e })
  exRange.value = { start: s, end: e }
  exCustom.value = true
  exDateEditing.value = false
  exDateError.value = ''
  nextTick(() => setTimeout(measureCharts, 120))
}
const resetExRange = () => {
  if (exMove.value) removeStored(exerciseTrendRangeKey(exMove.value.key))
  exRange.value = defaultExerciseTrendRange(range.value.end)
  exCustom.value = false
  exDateEditing.value = false
  exDateError.value = ''
  nextTick(() => setTimeout(measureCharts, 120))
}

/* ============================================================
 * 图表交互：触摸 / 拖动 / 点击选择
 * ============================================================ */
const chartRects: { trend: any; exercise: any } = { trend: null, exercise: null }
const measureCharts = () => {
  try {
    const query = uni.createSelectorQuery()
    query.select('.trend-chart').boundingClientRect()
    query.select('.ex-chart').boundingClientRect()
    query.exec((res: any[]) => {
      if (Array.isArray(res)) {
        chartRects.trend = res[0] && res[0].width ? res[0] : null
        chartRects.exercise = res[1] && res[1].width ? res[1] : null
      }
    })
  } catch {
    // 非 H5 / 查询失败时使用事件坐标兜底
  }
}
const getClientX = (e: any): number => {
  const t = e?.touches?.[0] || e?.changedTouches?.[0]
  if (t && typeof t.clientX === 'number') return t.clientX
  if (typeof e?.clientX === 'number') return e.clientX
  if (typeof e?.detail?.x === 'number') return e.detail.x
  return 0
}
const updateTrendByClientX = (clientX: number) => {
  selectedDay.value = dayFromClientX(clientX)
}
const updateExByClientX = (clientX: number) => {
  const geo = exGeo.value
  if (!geo || !geo.coordinates.length) return
  const rect = chartRects.exercise || { left: 20, width: 335 }
  const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
  const localX = ratio * 320
  exSelectedIndex.value = nearestExerciseTrendPoint(geo.coordinates, localX)
}
const handleChartClientX = (which: 'trend' | 'exercise', clientX: number) => {
  if (which === 'trend') updateTrendByClientX(clientX)
  else updateExByClientX(clientX)
}
const onChartTouch = (which: 'trend' | 'exercise', e: any) => {
  const clientX = getClientX(e)
  if (which === 'trend' && brushMode.value) {
    if (e?.type === 'touchstart') beginBrush(clientX)
    else updateBrush(clientX)
    return
  }
  handleChartClientX(which, clientX)
}
const onChartTouchEnd = (which: 'trend' | 'exercise') => {
  if (which === 'trend' && brushMode.value) commitBrush()
}
const onChartClick = (which: 'trend' | 'exercise', e: any) => {
  if (which === 'trend' && brushMode.value) return
  handleChartClientX(which, getClientX(e))
}
let mouseDrag: 'trend' | 'exercise' | 'trend-brush' | null = null
const onChartMouseDown = (which: 'trend' | 'exercise', e: any) => {
  const clientX = getClientX(e)
  if (which === 'trend' && brushMode.value) {
    mouseDrag = 'trend-brush'
    beginBrush(clientX)
    return
  }
  mouseDrag = which
  handleChartClientX(which, clientX)
}
const onDocMouseMove = (e: MouseEvent) => {
  if (panelDragging.value) {
    onPanelDragMouseMove(e)
    return
  }
  if (!mouseDrag) return
  if (mouseDrag === 'trend-brush') {
    updateBrush(e.clientX)
    return
  }
  handleChartClientX(mouseDrag, e.clientX)
}
const onDocMouseUp = () => {
  if (panelDragging.value) finishPanelDrag()
  if (mouseDrag === 'trend-brush') {
    mouseDrag = null
    commitBrush()
    return
  }
  mouseDrag = null
}

/* ============================================================
 * 生命周期
 * ============================================================ */
watch(
  scope,
  () => {
    familyDetailKey.value = ''
  },
)
watch(today, () => {
  familyDetailKey.value = ''
})

onMounted(() => {
  if (typeof document !== 'undefined') {
    document.addEventListener('mousemove', onDocMouseMove)
    document.addEventListener('mouseup', onDocMouseUp)
  }
  nextTick(() => setTimeout(measureCharts, 150))
})
onUnmounted(() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('mousemove', onDocMouseMove)
    document.removeEventListener('mouseup', onDocMouseUp)
  }
})

onShow(() => {
  today.value = todayKey()
  void scanCachedAssets()
  const cached = getCachedHistory()
  const cachedTrains = extractTrains(cached)
  if (cachedTrains.length) {
    trains.value = cachedTrains
    loaded.value = true
  } else if (!trains.value.length && !loading.value) {
    void refreshTrains(false)
  }
  nextTick(() => setTimeout(measureCharts, 150))
})
</script>

<style lang="scss" scoped>
.stats-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--page-bg, #f5f5f5);
  color: var(--text, #1c1c1e);
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  overflow: hidden;
  position: relative;
}
.stats-page::before {
  content: '';
  position: absolute;
  left: -60rpx;
  right: -60rpx;
  top: -180rpx;
  height: 720rpx;
  background:
    radial-gradient(120% 82% at 88% 0%, rgba(130, 185, 255, 0.18), transparent 62%),
    radial-gradient(80% 60% at 0% 8%, rgba(150, 224, 255, 0.1), transparent 65%);
  pointer-events: none;
  z-index: 0;
}

/* ---------- 顶部 ---------- */
.stats-top {
  position: relative;
  z-index: 1;
  flex-shrink: 0;
  padding-left: $commonPadding;
  padding-right: $commonPadding;
  background: transparent;
}
.stats-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding-top: $smallPadding;
  min-height: 84rpx;
}
.stats-title-wrap {
  display: flex;
  flex-direction: column;
}
.stats-eyebrow {
  font-size: 21rpx;
  line-height: 30rpx;
  font-weight: 500;
  letter-spacing: 1.4rpx;
  color: #0a84ff;
  margin-bottom: 4rpx;
}
.stats-title {
  font-size: 62rpx;
  line-height: 70rpx;
  font-weight: 500;
  color: var(--text, #1c1c1e);
  letter-spacing: -1rpx;
}
.gear-wrap {
  position: relative;
  margin-top: 4rpx;
}
.gear-btn {
  width: 80rpx;
  height: 80rpx;
  border-radius: 28rpx;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid var(--card-border, rgba(15, 39, 72, 0.06));
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6rpx 16rpx rgba(37, 78, 140, 0.07);
}
.gear-icon {
  font-size: 38rpx;
  color: var(--text, #1c1c1e);
}
.gear-menu {
  position: absolute;
  right: 0;
  top: 94rpx;
  width: 260rpx;
  z-index: 70;
}
.scope-tabs {
  display: inline-flex;
  align-items: center;
  gap: 4rpx;
  padding: $smallPadding;
  margin-top: 12rpx;
  margin-bottom: 24rpx;
  background: #f2f2f7;
  border-radius: 32rpx;
  box-shadow: none;
}
.scope-tab {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  min-height: 0;
  padding: $smallPadding $commonPadding;
  border-radius: 24rpx;
  transition: all 0.18s;
}
.scope-tab--on {
  background: #ffffff;
  box-shadow: 0 4rpx 12rpx rgba(37, 78, 140, 0.1);
}
.scope-tab__text {
  font-size: 28rpx;
  line-height: 34rpx;
  color: #8e8e93;
  font-weight: 500;
  transition: color 0.15s;
}
.scope-tab__text--on {
  color: #0a84ff;
  font-weight: 500;
}
.scope-tab__line {
  display: none;
}

/* ---------- 筛选条 ---------- */
.filter-wrap {
  position: relative;
  z-index: 2;
  flex-shrink: 0;
  padding: 0 $commonPadding $smallPadding;
  background: transparent;
}
.filter-card {
  position: relative;
  background: #ffffff;
  border-radius: 44rpx;
  border: 1px solid var(--card-border, rgba(15, 39, 72, 0.06));
  padding: $commonPadding $commonPadding $smallPadding;
  box-shadow: var(--card-shadow, 0 12rpx 28rpx rgba(22, 62, 117, 0.075));
}
.filter-row1 {
  display: flex;
  align-items: center;
  min-height: 68rpx;
}
.segmented {
  display: flex;
  align-items: center;
  background: var(--segment, #f2f2f7);
  border-radius: 24rpx;
  padding: $smallPadding;
  flex-shrink: 0;
}
.segmented__item {
  padding: $smallPadding;
  border-radius: 18rpx;
  font-size: 26rpx;
  color: var(--muted, #8e8e93);
  line-height: 32rpx;
  font-weight: 500;
  transition: all 0.15s;
}
.segmented__item--on {
  background: #ffffff;
  color: #0a84ff;
  font-weight: 500;
  box-shadow: 0 2rpx 8rpx rgba(37, 78, 140, 0.08);
}
.filter-divider {
  width: 1px;
  height: 30rpx;
  background: var(--card-border, rgba(15, 39, 72, 0.06));
  margin: 0 6rpx;
  flex-shrink: 0;
}
.filter-link {
  display: flex;
  align-items: center;
  gap: 4rpx;
  padding: $smallPadding;
  font-size: 26rpx;
  color: #3a3a3c;
  font-weight: 500;
  white-space: nowrap;
}
.filter-link--on {
  color: #0a84ff;
  font-weight: 500;
}
.caret {
  font-size: 20rpx;
  opacity: 0.65;
  margin-left: 2rpx;
  color: var(--muted, #8e8e93);
}
.filter-drop {
  position: absolute;
  left: 8rpx;
  right: 8rpx;
  top: calc(100% + 8rpx);
  z-index: 70;
  padding: $smallPadding;
}
.filter-drop--recent {
  display: flex;
  align-items: center;
  gap: 8rpx;
}
.recent-option {
  flex: 1;
  text-align: center;
  padding: $smallPadding;
  border-radius: 20rpx;
  font-size: 25rpx;
  color: var(--text, #1c1c1e);
  background: var(--segment, #f2f2f7);
}
.recent-option--on {
  background: #dbeeff;
  color: #0a84ff;
  font-weight: 500;
}
.filter-drop--custom {
  padding: $smallPadding;
}
.drop-action {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $smallPadding $commonPadding;
  border-radius: 20rpx;
}
.drop-action:active {
  background: var(--segment, rgba(0, 0, 0, 0.04));
}
.drop-action__main {
  display: flex;
  flex-direction: column;
}
.drop-action__title {
  font-size: 28rpx;
  font-weight: 500;
  color: var(--text, #000);
}
.drop-action__sub {
  font-size: 22rpx;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
  margin-top: 4rpx;
}
.drop-action__arrow {
  font-size: 36rpx;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
}
.period-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 76rpx;
  padding: $smallPadding $smallPadding 0;
}
.nav-arrow {
  width: 52rpx;
  height: 52rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--segment, #f2f2f7);
  font-size: 36rpx;
  color: #aeaeb2;
  line-height: 1;
  font-family: Arial, sans-serif;
}
.nav-arrow:active {
  opacity: 0.65;
}
.nav-arrow--disabled {
  opacity: 0.25;
}
.nav-center {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: $smallPadding;
}
.nav-title {
  font-size: 30rpx;
  line-height: 40rpx;
  font-weight: 500;
  letter-spacing: 0.2rpx;
  color: var(--text, #1c1c1e);
}
.nav-range {
  font-size: 21rpx;
  line-height: 30rpx;
  color: var(--muted, #8e8e93);
  margin-top: 2rpx;
  letter-spacing: 0.2rpx;
}
.nav-offset {
  font-size: 20rpx;
  line-height: 28rpx;
  color: var(--accent, #0a84ff);
  margin-top: 2rpx;
}

/* ---------- 菜单面板 ---------- */
.menu-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 60;
  background: transparent;
}
.menu-panel {
  background: #ffffff;
  border-radius: 28rpx;
  border: 1px solid var(--card-border, rgba(15, 39, 72, 0.06));
  box-shadow: 0 16rpx 40rpx rgba(15, 39, 72, 0.16);
  overflow: hidden;
}
.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $commonPadding;
  font-size: 28rpx;
  color: var(--text, #1c1c1e);
}
.menu-item:active {
  background: var(--segment, #f2f2f7);
}
.menu-item--compact {
  padding: $smallPadding $commonPadding;
  font-size: 26rpx;
  white-space: nowrap;
}
.menu-item--on {
  background: var(--accent-10, rgba(28, 124, 255, 0.1));
  color: var(--accent, #0a84ff);
  font-weight: 500;
}
.menu-item__meta {
  font-size: 22rpx;
  color: var(--muted, #8e8e93);
  margin-left: 18rpx;
  font-weight: 400;
}

/* ---------- 滚动内容 ---------- */
.stats-scroll {
  position: relative;
  z-index: 1;
  flex: 1;
  height: 0;
  min-height: 0;
}
.stats-scroll::-webkit-scrollbar,
.stats-scroll ::-webkit-scrollbar {
  width: 0;
  height: 0;
  display: none;
}
.stats-content {
  padding: $smallPadding $commonPadding 0;
  box-sizing: border-box;
}
.bottom-space {
  height: calc(60rpx + env(safe-area-inset-bottom));
}
.card {
  background: #ffffff;
  border-radius: 52rpx;
  padding: $commonPadding;
  margin-bottom: 26rpx;
  border: 1px solid var(--card-border, rgba(15, 39, 72, 0.06));
  box-shadow: var(--card-shadow, 0 12rpx 28rpx rgba(22, 62, 117, 0.075));
  box-sizing: border-box;
}
.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 14rpx;
}
.card-head__col {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.card-title {
  font-size: 34rpx;
  line-height: 44rpx;
  font-weight: 500;
  color: var(--text, #1c1c1e);
  letter-spacing: 0.1rpx;
}
.card-sub {
  font-size: 21rpx;
  line-height: 30rpx;
  color: var(--muted, #8e8e93);
  margin-top: 6rpx;
}

/* 状态 */
.state-box {
  background: #ffffff;
  border-radius: 48rpx;
  border: 1px solid var(--card-border, rgba(15, 39, 72, 0.06));
  box-shadow: var(--card-shadow, 0 12rpx 28rpx rgba(22, 62, 117, 0.075));
  padding: $commonPadding;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 20rpx;
}
.state-text {
  font-size: 26rpx;
  color: var(--muted, #8e8e93);
  text-align: center;
  line-height: 40rpx;
}
.state-btn {
  margin-top: 28rpx;
  padding: $smallPadding $commonPadding;
  border-radius: 999rpx;
  background: var(--accent, #0a84ff);
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 500;
  box-shadow: 0 8rpx 20rpx rgba(63, 118, 206, 0.2);
}

/* ---------- 色彩 tone ---------- */
.tone--up {
  color: var(--cmp-up, #0a84ff);
}
.tone--down {
  color: var(--cmp-down, #c08a3e);
}
.tone--flat,
.tone--muted {
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
}

/* ---------- 1 概览 ---------- */
.overview-card {
  position: relative;
  overflow: hidden;
  padding: $commonPadding;
  border: 1px solid rgba(63, 118, 206, 0.1);
  border-radius: 56rpx;
  background: linear-gradient(145deg, #e5f2ff 0%, #f7f7f7 55%, #f7f7f7 100%);
  box-shadow: 0 12px 28px rgba(50, 103, 184, 0.08);
  color: #1c1c1e;
}
.overview-card::after {
  content: '';
  position: absolute;
  right: -96rpx;
  top: -112rpx;
  width: 360rpx;
  height: 360rpx;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.6), transparent 68%);
  pointer-events: none;
}
.overview-card > * {
  position: relative;
  z-index: 1;
}
.overview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14rpx;
}
.eyebrow {
  font-size: 21rpx;
  line-height: 30rpx;
  font-weight: 500;
  letter-spacing: 1.1rpx;
  color: #0a84ff;
}
.overview-view-tag {
  font-size: 19rpx;
  line-height: 24rpx;
  padding: $smallPadding;
  border-radius: 999rpx;
  background: rgba(63, 118, 206, 0.1);
  color: #0a84ff;
  font-weight: 500;
}
.review-title {
  display: block;
  font-size: 44rpx;
  line-height: 56rpx;
  font-weight: 500;
  color: #1c1c1e;
  letter-spacing: 0.2rpx;
}
.review-sub {
  display: block;
  font-size: 23rpx;
  line-height: 34rpx;
  color: #8e8e93;
  margin-top: 12rpx;
}
.go-train {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 20rpx;
  padding: $smallPadding $commonPadding;
  border-radius: 999rpx;
  background: #ffffff;
  color: #0a84ff;
  box-shadow: 0 6rpx 16rpx rgba(63, 118, 206, 0.12);
  font-size: 26rpx;
  font-weight: 500;
  align-self: flex-start;
}
.compare-box {
  margin-top: 24rpx;
  padding-top: $commonPadding;
  border-top: 1px solid rgba(30, 62, 105, 0.08);
  position: relative;
}
.compare-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.dropdown-wrap {
  position: relative;
}
.dropdown-trigger {
  display: flex;
  align-items: center;
  padding: $smallPadding;
  font-size: 26rpx;
  line-height: 36rpx;
  color: var(--accent, #0a84ff);
  font-weight: 500;
}
.overview-card .dropdown-trigger {
  padding: $smallPadding 0;
  font-size: 22rpx;
  line-height: 30rpx;
  color: #0a84ff;
  font-weight: 500;
}
.overview-card .dropdown-trigger .caret {
  color: #0a84ff;
  opacity: 0.9;
}
.dropdown-trigger__label {
  white-space: nowrap;
}
.compare-menu {
  position: absolute;
  top: 50rpx;
  z-index: 70;
  min-width: 200rpx;
  padding: $smallPadding 0;
}
.compare-menu--left {
  left: 0;
}
.compare-menu--right {
  right: 0;
}
.baseline-opt {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
.baseline-opt__label {
  font-size: 26rpx;
  line-height: 36rpx;
  color: var(--text, #1c1c1e);
}
.baseline-opt__range {
  font-size: 20rpx;
  line-height: 28rpx;
  color: var(--muted, #8e8e93);
  font-weight: 400;
  margin-top: 2rpx;
}
.overview-body {
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin-top: 16rpx;
}
.avg-block {
  flex: 1;
  min-width: 0;
  margin-top: 0;
}
.avg-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-top: 0;
}
.avg-row--base {
  margin-top: 18rpx;
}
.avg-main {
  display: flex;
  align-items: baseline;
  min-width: 0;
}
.avg-value {
  font-size: 70rpx;
  line-height: 78rpx;
  font-weight: 500;
  color: #1c1c1e;
  letter-spacing: -1rpx;
  font-variant-numeric: tabular-nums;
}
.avg-row--base .avg-value {
  font-size: 44rpx;
  line-height: 52rpx;
  font-weight: 500;
  color: #48484a;
  letter-spacing: -0.4rpx;
}
.avg-unit {
  font-size: 22rpx;
  color: #8e8e93;
  margin-left: 6rpx;
}
.avg-row--base .avg-unit {
  font-size: 19rpx;
}
.avg-tag {
  font-size: 19rpx;
  line-height: 26rpx;
  color: #8e8e93;
  white-space: nowrap;
  margin-left: 12rpx;
}
.avg-bar {
  height: 14rpx;
  border-radius: 999rpx;
  background: rgba(63, 118, 206, 0.14);
  overflow: hidden;
  margin-top: 14rpx;
}
.avg-row--base + .avg-bar {
  height: 10rpx;
  margin-top: 10rpx;
}
.avg-bar__fill {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #0a84ff, #64b5ff);
  min-width: 0;
  transition: width 0.2s;
}
.avg-bar__fill--base {
  background: #d1d1d6;
}
.avg-date {
  display: block;
  font-size: 19rpx;
  line-height: 28rpx;
  color: #8e8e93;
  margin-top: 8rpx;
  letter-spacing: 0.1rpx;
}
.overview-gauge {
  flex-shrink: 0;
  width: 152rpx;
  height: 152rpx;
}
.gauge-ring {
  position: relative;
  width: 152rpx;
  height: 152rpx;
}
.gauge-svg {
  width: 152rpx;
  height: 152rpx;
  display: block;
}
.gauge-track {
  fill: none;
  stroke: rgba(117, 160, 214, 0.16);
  stroke-width: 6;
}
.gauge-fill {
  fill: none;
  stroke: #0a84ff;
  stroke-width: 6;
  stroke-linecap: round;
  transition: stroke-dashoffset 0.3s;
}
.gauge-center {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.gauge-value {
  font-size: 24rpx;
  line-height: 28rpx;
  font-weight: 500;
  color: #1c1c1e;
  font-variant-numeric: tabular-nums;
}
.gauge-label {
  font-size: 16rpx;
  line-height: 22rpx;
  color: #8e8e93;
  margin-top: 3rpx;
}
.compare-foot {
  display: flex;
  align-items: center;
  margin-top: 20rpx;
  padding-top: $smallPadding;
  border-top: 1px solid rgba(30, 62, 105, 0.08);
  font-size: 21rpx;
  line-height: 30rpx;
}
.compare-foot__label {
  color: #8e8e93;
  margin-right: 10rpx;
}
.compare-foot__verdict {
  font-weight: 500;
  padding: $smallPadding;
  border-radius: 999rpx;
  background: rgba(63, 118, 206, 0.1);
  color: #0a84ff;
  font-size: 20rpx;
}
.compare-foot__verdict.tone--up {
  color: #2b9a66;
  background: rgba(59, 155, 122, 0.1);
}
.compare-foot__verdict.tone--down {
  color: #c08a3e;
  background: rgba(185, 122, 36, 0.1);
}
.compare-foot__muted {
  color: #8e8e93;
}

/* ---------- 摘要卡片 ---------- */
.summary-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}
.summary-card {
  width: 48.4%;
  box-sizing: border-box;
  background: #ffffff;
  border-radius: 44rpx;
  padding: $commonPadding;
  margin-bottom: 20rpx;
  border: 1px solid var(--card-border, rgba(15, 39, 72, 0.06));
  box-shadow: var(--card-shadow, 0 12rpx 28rpx rgba(22, 62, 117, 0.075));
  position: relative;
  overflow: hidden;
}
.summary-card.tone-blue {
  --tone-bg: #e5f2ff;
  --tone-ink: #0a84ff;
}
.summary-card.tone-teal {
  --tone-bg: #f2f9f4;
  --tone-ink: #2b9a66;
}
.summary-card.tone-amber {
  --tone-bg: #fdf7ef;
  --tone-ink: #c08a3e;
}
.summary-card.tone-violet {
  --tone-bg: #f4f2fb;
  --tone-ink: #6f63c2;
}
.summary-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.summary-label {
  font-size: 23rpx;
  line-height: 32rpx;
  color: var(--muted, #8e8e93);
  font-weight: 500;
  flex: 1;
  padding-right: $smallPadding;
}
.summary-icon-wrap {
  width: 56rpx;
  height: 56rpx;
  border-radius: 20rpx;
  background: var(--tone-bg, #eaf4ff);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.summary-icon {
  font-size: 30rpx;
  line-height: 1;
  color: var(--tone-ink, #0a84ff);
}
.summary-value-row {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  margin-top: 12rpx;
  min-height: 58rpx;
}
.summary-value {
  font-size: 48rpx;
  line-height: 58rpx;
  font-weight: 500;
  color: var(--text, #1c1c1e);
  letter-spacing: -0.6rpx;
  font-variant-numeric: tabular-nums;
}
.summary-unit {
  font-size: 21rpx;
  line-height: 30rpx;
  color: var(--muted, #8e8e93);
  margin-left: 4rpx;
}
.comparison-line {
  margin-top: 14rpx;
  font-size: 19rpx;
  line-height: 30rpx;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6rpx;
}
.cmp-cap {
  color: var(--muted, #8e8e93);
  font-size: 19rpx;
}
.cmp-body {
  font-weight: 500;
}
.summary-card .cmp-pill {
  display: inline-flex;
  align-items: center;
  padding: $smallPadding;
  border-radius: 999rpx;
  font-size: 19rpx;
  line-height: 26rpx;
  font-weight: 500;
  background: #f2f9f4;
  color: #2b9a66;
}
.summary-card .cmp-pill.tone--down {
  background: #fdf7ef;
  color: #c08a3e;
}
.summary-card .cmp-pill.tone--flat,
.summary-card .cmp-pill.tone--muted {
  background: #f2f2f7;
  color: #8e8e93;
}
.cmp-muted {
  color: var(--muted, #8e8e93);
}

/* ---------- 4 趋势 ---------- */
.trend-head {
  margin-bottom: 4rpx;
}
.trend-card .dropdown-trigger {
  padding: $smallPadding;
  border-radius: 999rpx;
  background: var(--segment, #f2f2f7);
  color: var(--text, #1c1c1e);
  font-size: 23rpx;
  line-height: 30rpx;
  font-weight: 500;
}
.trend-card .dropdown-trigger .caret {
  color: var(--muted, #8e8e93);
}
.trend-reads {
  display: flex;
  gap: 28rpx;
  margin-top: 18rpx;
}
.trend-read {
  flex: 1;
  min-width: 0;
}
.trend-read__label-row {
  display: flex;
  align-items: center;
  gap: 10rpx;
}
.dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  flex-shrink: 0;
}
.dot--cur {
  background: var(--accent, #0a84ff);
}
.dot--avg {
  background: #aeaeb2;
}
.trend-read__label {
  font-size: 21rpx;
  line-height: 30rpx;
  color: var(--muted, #8e8e93);
}
.trend-read__value-row {
  display: flex;
  align-items: baseline;
  margin-top: 6rpx;
  flex-wrap: wrap;
}
.trend-read__value {
  font-size: 46rpx;
  line-height: 58rpx;
  font-weight: 500;
  color: var(--accent, #0a84ff);
  letter-spacing: -0.3rpx;
  font-variant-numeric: tabular-nums;
}
.trend-read__value--avg {
  color: var(--text, #1c1c1e);
}
.trend-read__unit {
  font-size: 21rpx;
  color: var(--muted, #8e8e93);
  margin-left: 5rpx;
}
.trend-chart {
  width: 100%;
  margin-top: 8rpx;
  position: relative;
}
.trend-svg {
  width: 100%;
  display: block;
}
.svg-line {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.svg-line--cur {
  stroke: var(--accent, #0a84ff);
  stroke-width: 2.8;
}
.svg-line--avg {
  stroke: #aeaeb2;
  stroke-width: 2;
  stroke-dasharray: 7 7;
}
.svg-line--avg-future {
  stroke: #aeaeb2;
  stroke-width: 2;
  stroke-dasharray: 7 7;
  opacity: 0.4;
}
.trend-axis {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: -4rpx;
  padding: 0 $smallPadding;
  font-size: 19rpx;
  line-height: 28rpx;
  color: var(--muted, #8e8e93);
}
.trend-compare {
  margin-top: 20rpx;
  padding-top: $smallPadding;
  border-top: 1px dashed var(--card-border, rgba(15, 39, 72, 0.06));
  font-size: 21rpx;
  line-height: 32rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10rpx;
}
.trend-compare__cap {
  color: var(--muted, #8e8e93);
}
.trend-compare__body {
  font-weight: 500;
  font-size: 21rpx;
  padding: $smallPadding;
  border-radius: 999rpx;
  background: #f2f9f4;
  color: #2b9a66;
}
.trend-compare.tone--down .trend-compare__body {
  background: #fdf7ef;
  color: #c08a3e;
}
.trend-compare.tone--flat .trend-compare__body,
.trend-compare.tone--muted .trend-compare__body {
  background: #f2f2f7;
  color: #8e8e93;
}
.trend-compare__muted {
  color: var(--muted, #8e8e93);
}

/* ---------- 5 肌群 ---------- */
.body-head {
  align-items: flex-start;
  margin-bottom: 0;
}
.role-seg {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  background: var(--segment, #f2f2f7);
  border-radius: 24rpx;
  padding: $smallPadding;
  margin-top: 6rpx;
  gap: 4rpx;
}
.role-seg__item {
  flex: none;
  min-height: 0;
  padding: $smallPadding $commonPadding;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 18rpx;
  font-size: 22rpx;
  line-height: 28rpx;
  color: var(--muted, #8e8e93);
  font-weight: 500;
}
.role-seg__item--on {
  background: #ffffff;
  color: var(--accent, #0a84ff);
  font-weight: 500;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.06);
}
.body-panel {
  display: flex;
  flex-direction: column;
  background: #f7f7f7;
  border-radius: 36rpx;
  padding: $smallPadding;
  margin-top: 22rpx;
  box-sizing: border-box;
}
.body-labels {
  display: flex;
  margin-top: 0;
  margin-bottom: 0;
  padding: 0 $smallPadding;
}
.body-labels__item {
  flex: 1;
  text-align: center;
  font-size: 21rpx;
  line-height: 30rpx;
  font-weight: 500;
  color: var(--muted, #8e8e93);
}
.body-figure {
  width: 100%;
  display: flex;
  justify-content: center;
}
.body-svg {
  width: 100%;
  max-width: 100%;
  display: block;
}
.legend {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  margin: 16rpx 4rpx 10rpx;
  flex-wrap: wrap;
}
.legend__box {
  width: 30rpx;
  height: 10rpx;
  border-radius: 999rpx;
  margin-right: 2rpx;
}
.legend__box--neutral {
  width: 18rpx;
  height: 18rpx;
  border-radius: 6rpx;
  background: var(--empty-cell, rgba(15, 39, 72, 0.07));
  margin-right: 6rpx;
}
.legend__text {
  font-size: 19rpx;
  line-height: 28rpx;
  color: var(--faint, #8e8e93);
  margin-right: 4rpx;
}
.legend__text--first {
  margin-right: 18rpx;
}
.legend__text--last {
  margin-right: 0;
  margin-left: 4rpx;
}
.body-missing {
  text-align: center;
  font-size: 20rpx;
  color: var(--muted, #8e8e93);
  margin: 4rpx 0 4rpx;
}
.breakdown {
  margin-top: 12rpx;
  padding-top: $smallPadding;
  border-top: 1px dashed var(--card-border, rgba(15, 39, 72, 0.06));
}
.breakdown__section {
  margin-bottom: 8rpx;
}
.breakdown__section + .breakdown__section {
  margin-top: 6rpx;
  padding-top: $smallPadding;
  border-top: 1px dashed var(--card-border, rgba(15, 39, 72, 0.06));
}
.breakdown__title {
  display: block;
  font-size: 23rpx;
  line-height: 32rpx;
  font-weight: 500;
  color: var(--text, #1c1c1e);
  margin: 12rpx 0 12rpx;
}
.family-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}
.family-card {
  width: 23.5%;
  box-sizing: border-box;
  background: var(--segment, #f2f2f7);
  border-radius: 24rpx;
  padding: $smallPadding;
  margin-bottom: 14rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.family-card--three {
  width: 31.8%;
  background: transparent;
  border-radius: 0;
  padding: 0;
  margin-bottom: 18rpx;
  align-items: stretch;
}
.family-card__top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  width: 100%;
  margin-bottom: 8rpx;
}
.family-card:not(.family-card--three) .family-card__top {
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4rpx;
  margin-bottom: 0;
}
.family-card__name {
  font-size: 22rpx;
  line-height: 30rpx;
  font-weight: 500;
  color: var(--text, #1c1c1e);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
}
.family-card:not(.family-card--three) .family-card__name {
  width: auto;
  text-align: center;
}
.family-card__state {
  font-size: 18rpx;
  line-height: 26rpx;
  color: var(--muted, #8e8e93);
  margin-top: 0;
  white-space: nowrap;
}
.family-card:not(.family-card--three) .family-card__state {
  font-size: 17rpx;
  color: var(--faint, #8e8e93);
}
.family-card__track {
  height: 12rpx;
  border-radius: 999rpx;
  background: var(--segment, #f2f2f7);
  overflow: hidden;
  margin-top: 0;
  width: 100%;
}
.family-card:not(.family-card--three) .family-card__track {
  height: 8rpx;
  margin-top: 8rpx;
}
.family-card__fill {
  height: 100%;
  border-radius: 999rpx;
  background: var(--accent, #0a84ff);
}
.family-detail {
  margin-top: 18rpx;
}
.family-detail__head {
  display: flex;
  align-items: center;
  margin-bottom: 12rpx;
}
.family-detail__back {
  font-size: 24rpx;
  line-height: 44rpx;
  color: var(--accent, #0a84ff);
  padding-right: $commonPadding;
  min-height: 72rpx;
  display: flex;
  align-items: center;
}
.family-detail__title {
  font-size: 30rpx;
  line-height: 42rpx;
  font-weight: 500;
  color: var(--text, #1c1c1e);
}
.family-detail__row {
  padding: $smallPadding 0;
  border-bottom: 1px dashed var(--card-border, rgba(15, 39, 72, 0.06));
}
.family-detail__row-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.family-detail__name {
  flex: 1;
  font-size: 26rpx;
  line-height: 36rpx;
  color: var(--text, #1c1c1e);
  padding-right: $smallPadding;
}
.family-detail__state {
  font-size: 24rpx;
  line-height: 34rpx;
  color: var(--muted, #8e8e93);
}
.family-detail__arrow {
  font-size: 34rpx;
  line-height: 34rpx;
  color: var(--muted, #8e8e93);
  margin-left: 12rpx;
}
.family-detail__track {
  height: 8rpx;
  border-radius: 999rpx;
  background: var(--segment, #f2f2f7);
  overflow: hidden;
  margin-top: 14rpx;
}
.family-detail__fill {
  height: 100%;
  border-radius: 999rpx;
  background: var(--accent, #0a84ff);
}

/* ---------- 6 动作表现 ---------- */
.perf-card {
  padding: $commonPadding;
  border: 1px solid var(--card-border, rgba(15, 39, 72, 0.06));
  box-shadow: var(--card-shadow, 0 12rpx 28rpx rgba(22, 62, 117, 0.075));
}
.perf-head {
  margin-bottom: 4rpx;
}
.perf-action {
  font-size: 23rpx;
  line-height: 40rpx;
  color: var(--accent, #0a84ff);
  font-weight: 500;
  white-space: nowrap;
  margin-top: 2rpx;
}
.perf-tabs {
  display: flex;
  align-items: center;
  background: var(--segment, #f2f2f7);
  border-radius: 26rpx;
  padding: $smallPadding;
  margin-top: 20rpx;
}
.perf-tabs__item {
  flex: 1;
  min-height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 20rpx;
  font-size: 25rpx;
  color: var(--muted, #8e8e93);
  font-weight: 500;
}
.perf-tabs__item--on {
  background: #ffffff;
  color: var(--accent, #0a84ff);
  font-weight: 500;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}
.perf-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-top: 18rpx;
}
.perf-tile {
  width: 48.4%;
  box-sizing: border-box;
  padding: $smallPadding;
  border-radius: 36rpx;
  background: #f7f7f7;
  border: 1px solid rgba(30, 62, 105, 0.05);
  margin-bottom: 16rpx;
  min-height: 210rpx;
}
.perf-tile__top {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.avatar {
  border-radius: 50%;
  background: #eaf4ff;
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
}
.avatar--32 {
  width: 64rpx;
  height: 64rpx;
}
.avatar--44 {
  width: 88rpx;
  height: 88rpx;
}
.avatar__img {
  width: 100%;
  height: 100%;
  display: block;
  background: #ffffff;
}
.avatar__initial {
  font-size: 26rpx;
  font-weight: 500;
  color: var(--accent, #0a84ff);
}
.perf-tile__name {
  flex: 1;
  font-size: 23rpx;
  line-height: 34rpx;
  font-weight: 500;
  color: var(--text, #1c1c1e);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 68rpx;
}
.perf-tile__arrow {
  font-size: 28rpx;
  line-height: 34rpx;
  color: var(--faint, #8e8e93);
}
.perf-score {
  display: flex;
  align-items: baseline;
  margin-top: 12rpx;
  flex-wrap: wrap;
}
.perf-score__big {
  font-size: 48rpx;
  line-height: 58rpx;
  font-weight: 500;
  color: var(--accent, #0a84ff);
  letter-spacing: -0.4rpx;
  font-variant-numeric: tabular-nums;
}
.perf-score__unit {
  font-size: 21rpx;
  color: var(--muted, #8e8e93);
  margin-left: 5rpx;
}
.perf-detail {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 6rpx;
  gap: 8rpx;
}
.perf-detail__left {
  font-size: 20rpx;
  line-height: 28rpx;
  color: var(--muted, #8e8e93);
  flex: 1;
  min-width: 0;
}
.perf-detail__date {
  font-size: 19rpx;
  line-height: 28rpx;
  color: var(--muted, #8e8e93);
  white-space: nowrap;
}
.perf-cmp {
  margin-top: 10rpx;
  font-size: 19rpx;
  line-height: 28rpx;
  display: flex;
  flex-wrap: wrap;
  flex-direction: row-reverse;
  justify-content: flex-end;
  gap: 6rpx;
  align-items: center;
}
.perf-cmp .cmp-body {
  font-weight: 500;
  font-size: 18rpx;
  line-height: 24rpx;
  padding: $smallPadding;
  border-radius: 999rpx;
  background: #f2f2f7;
  color: #8e8e93;
}
.perf-cmp.tone--up .cmp-body {
  background: #f2f9f4;
  color: #2b9a66;
}
.perf-cmp.tone--down .cmp-body {
  background: #fdf7ef;
  color: #c08a3e;
}
.perf-cmp .cmp-cap {
  font-size: 18rpx;
  color: var(--faint, #8e8e93);
}
.perf-empty {
  display: block;
  font-size: 22rpx;
  line-height: 32rpx;
  color: var(--muted, #8e8e93);
  margin-top: 22rpx;
}

.stats-footnote {
  text-align: center;
  font-size: 19rpx;
  line-height: 30rpx;
  color: var(--faint, #8e8e93);
  padding: $smallPadding;
}

/* ---------- 自重 ---------- */
.bw-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $smallPadding;
}
.bw-title {
  font-size: 34rpx;
  line-height: 44rpx;
  font-weight: 500;
  color: var(--text, #1c1c1e);
}
.bw-action {
  font-size: 23rpx;
  line-height: 40rpx;
  color: var(--accent, #0a84ff);
  font-weight: 500;
}
.bw-empty {
  background: #ffffff;
  border-radius: 48rpx;
  border: 1px solid var(--card-border, rgba(15, 39, 72, 0.06));
  box-shadow: var(--card-shadow, 0 12rpx 28rpx rgba(22, 62, 117, 0.075));
  padding: $commonPadding;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.bw-empty__text {
  font-size: 25rpx;
  line-height: 36rpx;
  color: var(--muted, #8e8e93);
}
.bw-empty__btn {
  margin-top: 26rpx;
  padding: $smallPadding $commonPadding;
  border-radius: 999rpx;
  background: var(--accent, #0a84ff);
  color: #ffffff;
  font-size: 25rpx;
  font-weight: 500;
  box-shadow: 0 6rpx 16rpx rgba(63, 118, 206, 0.18);
}
.bw-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}
.bw-card {
  width: 48.4%;
  box-sizing: border-box;
  background: #ffffff;
  border-radius: 44rpx;
  padding: $commonPadding;
  margin-bottom: 20rpx;
  border: 1px solid var(--card-border, rgba(15, 39, 72, 0.06));
  box-shadow: var(--card-shadow, 0 12rpx 28rpx rgba(22, 62, 117, 0.075));
}
.bw-card__top {
  display: flex;
  align-items: center;
  gap: 12rpx;
}
.bw-card__name {
  flex: 1;
  font-size: 23rpx;
  line-height: 34rpx;
  font-weight: 500;
  color: var(--text, #1c1c1e);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 68rpx;
}
.bw-card__period {
  display: block;
  font-size: 19rpx;
  line-height: 28rpx;
  color: var(--muted, #8e8e93);
  margin-top: 18rpx;
}
.bw-card__value {
  display: flex;
  align-items: baseline;
  margin-top: 4rpx;
}
.bw-card__big {
  font-size: 50rpx;
  line-height: 62rpx;
  font-weight: 500;
  color: var(--accent, #0a84ff);
  font-variant-numeric: tabular-nums;
}
.bw-card__unit {
  font-size: 21rpx;
  color: var(--muted, #8e8e93);
  margin-left: 5rpx;
}
.bw-card__life {
  display: block;
  font-size: 20rpx;
  line-height: 30rpx;
  color: var(--muted, #8e8e93);
  margin-top: 10rpx;
}

/* ---------- 弹层通用 ---------- */
.modal-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 500;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.modal-mask--center {
  align-items: center;
}
.modal-panel {
  width: 100%;
  background: #ffffff;
  border-radius: 48rpx 48rpx 0 0;
  padding: $commonPadding $commonPadding calc($commonPadding + env(safe-area-inset-bottom));
  box-sizing: border-box;
  max-height: 86vh;
  display: flex;
  flex-direction: column;
}
.modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-shrink: 0;
}
.modal-head__col {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  padding-right: $smallPadding;
}
.modal-title {
  font-size: 34rpx;
  line-height: 48rpx;
  font-weight: 500;
  color: var(--text, #000);
}
.modal-sub {
  display: block;
  font-size: 24rpx;
  line-height: 36rpx;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
  margin-top: 6rpx;
  flex-shrink: 0;
}
.modal-sub--inline {
  font-size: 22rpx;
  line-height: 32rpx;
  margin-top: 6rpx;
}
.modal-close {
  width: 64rpx;
  height: 64rpx;
  line-height: 60rpx;
  text-align: center;
  font-size: 44rpx;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
  flex-shrink: 0;
}
.modal-actions {
  display: flex;
  gap: 20rpx;
  margin-top: 32rpx;
  flex-shrink: 0;
}
.btn {
  flex: 1;
  min-height: 86rpx;
  border-radius: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: 500;
}
.btn--ghost {
  background: var(--segment, #f2f2f7);
  color: var(--text, #1c1c1e);
}
.btn--primary {
  background: var(--accent, #0a84ff);
  color: #ffffff;
  box-shadow: 0 8rpx 20rpx rgba(63, 118, 206, 0.2);
}

/* 日期弹窗 */
.date-panel {
  width: 90%;
  border-radius: 48rpx;
  padding: $commonPadding;
  max-height: 84vh;
}
.date-row {
  display: flex;
  align-items: center;
  margin-top: 26rpx;
}
.date-label {
  width: 150rpx;
  font-size: 26rpx;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
  flex-shrink: 0;
}
.date-row--range .date-label {
  width: 116rpx;
}
.date-picker {
  flex: 1;
  min-width: 0;
}
.date-field {
  flex: 1;
  min-height: 84rpx;
  background: var(--page-bg, #f4f4f4);
  border-radius: 20rpx;
  padding: 0 $commonPadding;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 28rpx;
  color: var(--text, #000);
  box-sizing: border-box;
}
.date-field--static {
  background: var(--segment, rgba(0, 0, 0, 0.04));
}
.date-field__hint {
  font-size: 22rpx;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
}
.date-error {
  display: block;
  font-size: 22rpx;
  line-height: 32rpx;
  color: #ff3b30;
  margin-top: 18rpx;
}

/* 底部弹层滚动区 */
.sheet-scroll {
  max-height: 56vh;
  margin-top: 18rpx;
}
.sheet-empty {
  padding: $commonPadding $smallPadding;
  text-align: center;
  font-size: 24rpx;
  line-height: 36rpx;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
}

/* 排序弹层 */
.sort-row {
  display: flex;
  align-items: center;
  min-height: 88rpx;
  padding: $smallPadding 0;
  border-bottom: 1px solid var(--line, rgba(0, 0, 0, 0.08));
}
.sort-row__idx {
  width: 52rpx;
  font-size: 24rpx;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
}
.sort-row__label {
  flex: 1;
  font-size: 28rpx;
  line-height: 40rpx;
  color: var(--text, #000);
  padding-right: $smallPadding;
}
.sort-btn {
  width: 64rpx;
  height: 64rpx;
  border-radius: 16rpx;
  background: var(--page-bg, #f4f4f4);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  color: var(--text, #000);
  margin-left: 10rpx;
  flex-shrink: 0;
}
.sort-btn--disabled {
  opacity: 0.25;
}

/* 订阅 / 自重管理行 */
.manage-row {
  display: flex;
  align-items: center;
  min-height: 92rpx;
  padding: $smallPadding $smallPadding $smallPadding 0;
  border-bottom: 1px solid var(--line, rgba(0, 0, 0, 0.08));
}
/* H5 预览时滚动条会占右侧一条，给文字/按钮留出安全距离 */
.sheet-scroll .manage-row {
  padding-right: $smallPadding;
  box-sizing: border-box;
}
.sheet-scroll::-webkit-scrollbar,
.sheet-scroll ::-webkit-scrollbar {
  width: 0;
  height: 0;
  display: none;
}
.manage-row__main {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  margin-left: 16rpx;
}
.manage-row > .manage-row__label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.manage-row__label {
  font-size: 28rpx;
  line-height: 40rpx;
  color: var(--text, #000);
  margin-left: 16rpx;
}
.manage-row__main .manage-row__label {
  display: block;
  width: 100%;
  margin-left: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.manage-row__main .manage-row__meta {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.manage-row__meta {
  font-size: 22rpx;
  line-height: 32rpx;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
  margin-top: 2rpx;
}
.manage-row__remove {
  font-size: 24rpx;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
  padding: $smallPadding;
  flex-shrink: 0;
}
.manage-row__add {
  font-size: 26rpx;
  color: var(--accent, #0a84ff);
  font-weight: 500;
  flex-shrink: 0;
  margin-left: 16rpx;
}
.manage-section {
  display: block;
  font-size: 24rpx;
  font-weight: 500;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
  margin: 28rpx 0 4rpx;
}

/* 肌群动作统计 */
.muscle-move-row {
  display: flex;
  align-items: center;
  padding: $smallPadding 0;
  border-bottom: 1px solid var(--line, rgba(0, 0, 0, 0.08));
}
.muscle-move-row__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  margin-left: 20rpx;
  padding-right: $smallPadding;
}
.muscle-move-row__name {
  font-size: 28rpx;
  line-height: 40rpx;
  color: var(--text, #000);
  font-weight: 500;
}
.muscle-move-row__meta {
  font-size: 22rpx;
  line-height: 32rpx;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
  margin-top: 2rpx;
}
.muscle-move-row__sets {
  font-size: 28rpx;
  line-height: 40rpx;
  font-weight: 500;
  color: var(--accent, #0a84ff);
  flex-shrink: 0;
}

/* 单动作趋势弹窗 */
.ex-panel {
  max-height: 88vh;
}
.ex-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20rpx;
}
.ex-toolbar__hint {
  font-size: 22rpx;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
}
.ex-toolbar__actions {
  display: flex;
  align-items: center;
  gap: 24rpx;
}
.ex-link {
  font-size: 24rpx;
  color: var(--accent, #0a84ff);
  padding: $smallPadding 0;
}
.ex-link--muted {
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
}
.ex-readout {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-top: 16rpx;
}
.ex-readout__main {
  display: flex;
  align-items: baseline;
}
.ex-readout__big {
  font-size: 60rpx;
  line-height: 74rpx;
  font-weight: 500;
  color: var(--text, #000);
}
.ex-readout__unit {
  font-size: 24rpx;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
  margin-left: 8rpx;
}
.ex-readout__date {
  font-size: 24rpx;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
}
.ex-delta {
  font-size: 24rpx;
  line-height: 36rpx;
  margin-top: 6rpx;
  font-weight: 500;
}
.ex-chart-wrap {
  margin-top: 16rpx;
}
.ex-chart {
  position: relative;
  width: 100%;
  padding-top: $smallPadding;
}
.ex-svg {
  width: 100%;
  display: block;
  position: relative;
  z-index: 2;
}
.ex-y-tick {
  position: absolute;
  left: 0;
  width: 92rpx;
  transform: translateY(-50%);
  text-align: right;
  font-size: 19rpx;
  line-height: 26rpx;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
  z-index: 1;
  pointer-events: none;
}
.ex-axis {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-left: 104rpx;
  padding-right: $smallPadding;
  margin-top: -4rpx;
  font-size: 20rpx;
  line-height: 30rpx;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
}
.ex-empty {
  padding: $commonPadding $smallPadding;
  text-align: center;
  font-size: 26rpx;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
}
/* ============================================================
 * 交互增强 / 新模块样式
 * ============================================================ */
.stats-title-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  min-width: 0;
}
.stats-compact-chip {
  display: none;
  font-size: 21rpx;
  line-height: 30rpx;
  font-weight: 500;
  color: #0a84ff;
  background: #e5f2ff;
  padding: $smallPadding;
  border-radius: 999rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 430rpx;
}
.stats-top,
.stats-header,
.scope-tabs,
.scope-tab,
.stats-title,
.gear-btn {
  transition: all 0.2s ease;
}
.stats-top--compact .stats-header {
  padding-top: $smallPadding;
  min-height: 0;
  align-items: center;
}
.stats-top--compact .stats-eyebrow {
  display: none;
}
.stats-top--compact .stats-title {
  font-size: 34rpx;
  line-height: 44rpx;
}
.stats-top--compact .stats-compact-chip {
  display: block;
}
.stats-top--compact .gear-btn {
  width: 60rpx;
  height: 60rpx;
  border-radius: 20rpx;
}
.stats-top--compact .gear-icon {
  font-size: 30rpx;
}
.stats-top--compact .gear-menu {
  top: 68rpx;
}
.stats-top--compact .scope-tabs {
  margin-top: 8rpx;
  margin-bottom: 10rpx;
  padding: $smallPadding;
}
.stats-top--compact .scope-tab {
  padding: $smallPadding $commonPadding;
}
.stats-top--compact .scope-tab__text {
  font-size: 24rpx;
  line-height: 30rpx;
}

/* 卡片收起 */
.collapse-btn {
  display: inline-flex;
  align-items: center;
  gap: 4rpx;
  padding: $smallPadding;
  border-radius: 999rpx;
  background: rgba(63, 118, 206, 0.07);
  color: #8e8e93;
  font-size: 19rpx;
  line-height: 24rpx;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
}
.overview-card .collapse-btn {
  background: rgba(63, 118, 206, 0.1);
  color: #0a84ff;
}
.collapse-btn__caret {
  font-size: 22rpx;
  line-height: 20rpx;
  transition: transform 0.18s;
}
.collapse-btn__caret--up {
  transform: rotate(180deg);
}
.overview-head__right {
  display: flex;
  align-items: center;
  gap: 10rpx;
}
.card--collapsed {
  padding-bottom: $commonPadding;
}
.card--collapsed .card-head,
.card--collapsed .overview-head {
  margin-bottom: 0;
}
.overview-card.card--collapsed {
  padding: $commonPadding;
}

/* 摘要卡联动 */
.summary-card {
  transition: border-color 0.18s, box-shadow 0.18s, background 0.18s;
}
.summary-card--on {
  border-color: var(--tone-ink, #0a84ff);
  box-shadow: 0 10rpx 24rpx rgba(63, 118, 206, 0.12);
  background: linear-gradient(180deg, #ffffff 58%, var(--tone-bg, #e5f2ff) 100%);
}
.summary-card__trend-tag {
  display: inline-block;
  margin-top: 10rpx;
  padding: $smallPadding;
  border-radius: 999rpx;
  background: var(--tone-bg, #e5f2ff);
  color: var(--tone-ink, #0a84ff);
  font-size: 17rpx;
  line-height: 24rpx;
  font-weight: 500;
}

/* 趋势交互 */
.trend-head {
  align-items: flex-start;
}
.trend-head__actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8rpx;
  max-width: 66%;
  flex-shrink: 0;
}
.trend-mini-btn {
  padding: $smallPadding;
  border-radius: 999rpx;
  background: #f7f7f7;
  color: #0a84ff;
  font-size: 20rpx;
  line-height: 26rpx;
  font-weight: 500;
  white-space: nowrap;
}
.trend-mini-btn--on {
  background: #0a84ff;
  color: #ffffff;
}
.trend-card .dropdown-trigger {
  padding: $smallPadding;
  font-size: 21rpx;
}
.trend-head .collapse-btn {
  padding: $smallPadding;
}
.trend-brush-tip {
  margin-top: 8rpx;
  padding: $smallPadding;
  border-radius: 18rpx;
  background: #e5f2ff;
  color: #0a84ff;
  font-size: 21rpx;
  line-height: 30rpx;
  text-align: center;
}
.trend-reads--single .trend-read {
  flex: 0 0 100%;
}
.trend-read--toggle {
  cursor: pointer;
}
.trend-eye {
  margin-left: 4rpx;
  padding: 0 $smallPadding;
  border: 1px solid rgba(63, 118, 206, 0.14);
  border-radius: 999rpx;
  font-size: 17rpx;
  line-height: 22rpx;
  color: #aeaeb2;
  flex-shrink: 0;
  white-space: nowrap;
}
.trend-read--off {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}
.trend-read__off-text {
  font-size: 20rpx;
  color: #aeaeb2;
}
.trend-chart {
  touch-action: none;
  user-select: none;
}
.trend-chart--brush {
  cursor: crosshair;
}
.trend-svg rect {
  pointer-events: none;
}
.trend-tooltip {
  position: absolute;
  top: 4rpx;
  transform: translateX(-50%);
  z-index: 5;
  min-width: 190rpx;
  max-width: 260rpx;
  padding: $smallPadding;
  border-radius: 18rpx;
  background: rgba(255, 255, 255, 0.97);
  border: 1px solid rgba(63, 118, 206, 0.12);
  box-shadow: 0 8rpx 20rpx rgba(37, 78, 140, 0.12);
  box-sizing: border-box;
  pointer-events: auto;
}
.trend-tooltip__date {
  display: block;
  font-size: 19rpx;
  line-height: 26rpx;
  font-weight: 500;
  color: #0a84ff;
}
.trend-tooltip__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10rpx;
  font-size: 18rpx;
  line-height: 26rpx;
}
.trend-tooltip__row--muted .trend-tooltip__value {
  color: #8e8e93;
  font-weight: 500;
}
.trend-tooltip__label {
  color: #aeaeb2;
  white-space: nowrap;
}
.trend-tooltip__value {
  color: #1c1c1e;
  font-weight: 500;
  white-space: nowrap;
}
.trend-tooltip__link {
  margin-top: 6rpx;
  padding-top: $smallPadding;
  border-top: 1px dashed rgba(30, 62, 105, 0.1);
  font-size: 18rpx;
  line-height: 26rpx;
  font-weight: 500;
  color: #0a84ff;
  white-space: nowrap;
}

/* 肌群联动 */
.body-head__actions {
  display: flex;
  align-items: center;
  gap: 10rpx;
  flex-shrink: 0;
}
.body-head .role-seg {
  margin-top: 0;
}
.body-head .role-seg__item {
  padding: $smallPadding;
  font-size: 20rpx;
}
.body-svg path {
  cursor: pointer;
  transition: fill 0.2s;
}
.body-path--active {
  animation: musclePulse 0.9s ease-in-out 2;
}
@keyframes musclePulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.55;
  }
}
.body-missing {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
}
.body-missing__link {
  color: #0a84ff;
  font-weight: 500;
}
.family-card {
  transition: background 0.16s, box-shadow 0.16s;
}
.family-card--active {
  background: #eaf4ff;
  box-shadow: inset 0 0 0 2rpx rgba(63, 118, 206, 0.35);
}
.family-card--three.family-card--active {
  background: #eaf4ff;
  border-radius: 20rpx;
  padding: $smallPadding;
}
.family-detail__row {
  transition: background 0.16s;
}
.family-detail__row--active {
  background: #f7f7f7;
  border-radius: 16rpx;
  padding-left: $smallPadding;
  padding-right: $smallPadding;
}

/* 热力图 */
.heat-months {
  display: grid;
  grid-template-columns: repeat(16, 1fr);
  gap: 6rpx;
  margin-left: 40rpx;
  margin-top: 10rpx;
  margin-bottom: 6rpx;
}
.heat-month {
  font-size: 17rpx;
  line-height: 24rpx;
  color: #aeaeb2;
  white-space: nowrap;
}
.heat-body {
  display: flex;
  align-items: flex-start;
  gap: 8rpx;
}
.heat-weekdays {
  width: 32rpx;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  flex-shrink: 0;
}
.heat-weekday {
  height: 30rpx;
  line-height: 30rpx;
  font-size: 17rpx;
  color: #aeaeb2;
  text-align: center;
}
.heat-grid {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(16, 1fr);
  gap: 6rpx;
  min-width: 0;
}
.heat-col {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
}
.heat-cell {
  width: 100%;
  height: 30rpx;
  border-radius: 8rpx;
  box-sizing: border-box;
  transition: transform 0.12s, box-shadow 0.12s;
}
.heat-cell--selected {
  box-shadow: 0 0 0 2rpx #0a84ff;
  transform: scale(1.08);
}
.heat-cell--future {
  opacity: 0.7;
}
.heat-legend {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-top: 16rpx;
}
.heat-legend__text {
  font-size: 18rpx;
  color: #aeaeb2;
}
.heat-legend__boxes {
  display: flex;
  gap: 4rpx;
}
.heat-legend__box {
  width: 22rpx;
  height: 14rpx;
  border-radius: 4rpx;
}
.heat-legend__hint {
  margin-left: auto;
  font-size: 18rpx;
  color: #aeaeb2;
}
.heat-detail {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14rpx;
  margin-top: 16rpx;
  padding: $smallPadding;
  border-radius: 22rpx;
  background: #f7f7f7;
}
.heat-detail__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.heat-detail__date {
  font-size: 21rpx;
  line-height: 30rpx;
  font-weight: 500;
  color: #0a84ff;
}
.heat-detail__title {
  font-size: 20rpx;
  line-height: 30rpx;
  color: #3a3a3c;
  margin-top: 1rpx;
}
.heat-detail__empty {
  font-size: 20rpx;
  line-height: 30rpx;
  color: #aeaeb2;
  margin-top: 1rpx;
}
.heat-detail__link {
  font-size: 21rpx;
  font-weight: 500;
  color: #0a84ff;
  white-space: nowrap;
}

/* 肌群平衡 */
.balance-summary {
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin-top: 6rpx;
  padding: $smallPadding;
  border-radius: 28rpx;
  background: #f7f7f7;
}
.balance-summary__score {
  width: 118rpx;
  height: 118rpx;
  border-radius: 50%;
  background: #ffffff;
  border: 6rpx solid #e5e5ea;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-sizing: border-box;
}
.balance-summary__pct {
  font-size: 30rpx;
  line-height: 36rpx;
  font-weight: 500;
  color: #0a84ff;
}
.balance-summary__cap {
  font-size: 17rpx;
  line-height: 22rpx;
  color: #8e8e93;
}
.balance-summary__col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}
.balance-summary__line {
  font-size: 20rpx;
  line-height: 30rpx;
  color: #8e8e93;
}
.balance-summary__strong {
  color: #1c1c1e;
  font-weight: 500;
}
.balance-summary__weak {
  color: #c08a3e;
  font-weight: 500;
}
.balance-stack {
  display: flex;
  gap: 4rpx;
  height: 16rpx;
  margin: 18rpx 0 8rpx;
  border-radius: 999rpx;
  overflow: hidden;
}
.balance-stack__seg {
  height: 100%;
  border-radius: 999rpx;
  background: #0a84ff;
}
.balance-stack__empty {
  width: 100%;
  height: 100%;
  background: rgba(30, 62, 105, 0.07);
  border-radius: 999rpx;
}
.balance-row {
  padding: $smallPadding 0;
  border-bottom: 1px dashed rgba(30, 62, 105, 0.06);
}
.balance-row--zero {
  opacity: 0.62;
}
.balance-row__head {
  display: flex;
  align-items: center;
  gap: 10rpx;
}
.balance-row__name {
  font-size: 24rpx;
  line-height: 32rpx;
  font-weight: 500;
  color: #1c1c1e;
}
.balance-row__meta {
  margin-left: auto;
  font-size: 20rpx;
  line-height: 28rpx;
  color: #8e8e93;
}
.balance-row__chev {
  font-size: 22rpx;
  color: #aeaeb2;
  width: 26rpx;
  text-align: center;
}
.balance-row__track {
  height: 10rpx;
  margin-top: 10rpx;
  border-radius: 999rpx;
  background: #f2f2f7;
  overflow: hidden;
}
.balance-row__fill {
  height: 100%;
  border-radius: 999rpx;
  background: #0a84ff;
}
.balance-detail {
  margin-top: 16rpx;
  padding: $smallPadding;
  border-radius: 24rpx;
  background: #f7f7f7;
}
.balance-detail__title {
  display: block;
  font-size: 22rpx;
  line-height: 30rpx;
  font-weight: 500;
  color: #0a84ff;
  margin-bottom: 4rpx;
}
.balance-child {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: $smallPadding 0;
  border-bottom: 1px dashed rgba(30, 62, 105, 0.06);
}
.balance-child:last-child {
  border-bottom: none;
}
.balance-child__name {
  width: 200rpx;
  font-size: 21rpx;
  line-height: 30rpx;
  color: #3a3a3c;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex-shrink: 0;
}
.balance-child__track {
  flex: 1;
  height: 8rpx;
  border-radius: 999rpx;
  background: #f2f2f7;
  overflow: hidden;
}
.balance-child__fill {
  height: 100%;
  border-radius: 999rpx;
  background: #0a84ff;
}
.balance-child__sets {
  width: 76rpx;
  text-align: right;
  font-size: 19rpx;
  color: #8e8e93;
  flex-shrink: 0;
}
.balance-child__arrow {
  font-size: 24rpx;
  color: #aeaeb2;
}

/* 动作表现榜单 */
.perf-head__actions {
  display: flex;
  align-items: center;
  gap: 12rpx;
  flex-shrink: 0;
}
.perf-head .perf-action {
  margin-top: 0;
  font-size: 22rpx;
}
.perf-rank-list {
  margin-top: 18rpx;
}
.perf-rank {
  margin-bottom: 14rpx;
  border-radius: 30rpx;
  border: 1px solid rgba(30, 62, 105, 0.05);
  background: #f7f7f7;
  overflow: hidden;
  transition: border-color 0.16s, box-shadow 0.16s, background 0.16s;
}
.perf-rank:last-child {
  margin-bottom: 0;
}
.perf-rank--open {
  background: #ffffff;
  border-color: rgba(63, 118, 206, 0.2);
  box-shadow: 0 6rpx 16rpx rgba(37, 78, 140, 0.07);
}
.perf-tile.perf-rank__head {
  width: 100%;
  box-sizing: border-box;
  min-height: 0;
  margin-bottom: 0;
  padding: $smallPadding;
  border: none;
  border-radius: 0;
  background: transparent;
  display: flex;
  align-items: center;
  gap: 14rpx;
}
.perf-rank--open .perf-tile.perf-rank__head {
  background: #f7f7f7;
}
.perf-rank__no {
  width: 36rpx;
  flex-shrink: 0;
  text-align: center;
  font-size: 22rpx;
  line-height: 30rpx;
  font-weight: 500;
  color: #aeaeb2;
}
.perf-rank:first-child .perf-rank__no {
  color: #0a84ff;
}
.perf-rank__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3rpx;
}
.perf-rank__name-row {
  display: flex;
  align-items: center;
  gap: 8rpx;
  min-width: 0;
}
.perf-rank__name {
  font-size: 26rpx;
  line-height: 34rpx;
  font-weight: 500;
  color: #1c1c1e;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.perf-badge {
  flex-shrink: 0;
  padding: $smallPadding;
  border-radius: 999rpx;
  background: #f2f9f4;
  color: #2b9a66;
  font-size: 16rpx;
  line-height: 22rpx;
  font-weight: 500;
}
.perf-rank__detail {
  font-size: 20rpx;
  line-height: 28rpx;
  color: #8e8e93;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.perf-rank__score {
  display: flex;
  align-items: baseline;
  justify-content: flex-end;
  min-width: 92rpx;
  flex-shrink: 0;
}
.perf-rank__big {
  font-size: 34rpx;
  line-height: 42rpx;
  font-weight: 500;
  color: #0a84ff;
  font-variant-numeric: tabular-nums;
}
.perf-rank__unit {
  margin-left: 4rpx;
  font-size: 19rpx;
  color: #8e8e93;
}
.perf-rank__chev {
  width: 26rpx;
  text-align: center;
  flex-shrink: 0;
  font-size: 24rpx;
  color: #aeaeb2;
}
.perf-inline {
  padding: $smallPadding;
  background: #ffffff;
}
.perf-inline__chart {
  min-height: 132rpx;
  padding: $smallPadding;
  border-radius: 20rpx;
  background: #f7f7f7;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: center;
  gap: 6rpx;
  box-sizing: border-box;
}
.perf-inline__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}
.perf-inline__meta {
  font-size: 19rpx;
  line-height: 28rpx;
  color: #8e8e93;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.perf-inline__latest {
  font-size: 21rpx;
  line-height: 28rpx;
  font-weight: 500;
  color: #0a84ff;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}
.perf-spark {
  width: 100%;
  height: 76rpx;
  display: block;
}
.perf-inline__empty,
.perf-inline__single {
  font-size: 20rpx;
  line-height: 68rpx;
  color: #aeaeb2;
  text-align: center;
}
.perf-inline__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-top: 12rpx;
}
.perf-inline__bottom .perf-cmp {
  margin-top: 0;
  flex: 1;
  flex-direction: row;
  justify-content: flex-start;
}
.perf-inline__link {
  font-size: 22rpx;
  line-height: 32rpx;
  font-weight: 500;
  color: #0a84ff;
  white-space: nowrap;
}

/* 训练战报 */
.report-poster {
  position: relative;
  overflow: hidden;
  margin-top: 6rpx;
  padding: $commonPadding;
  border-radius: 36rpx;
  background: linear-gradient(150deg, #f7f7f7 0%, #f7f7f7 52%, #eaf4ff 100%);
  border: 1px solid rgba(63, 118, 206, 0.12);
}
.report-poster::after {
  content: '';
  position: absolute;
  right: -80rpx;
  top: -100rpx;
  width: 280rpx;
  height: 280rpx;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.7), transparent 68%);
  pointer-events: none;
}
.report-poster > * {
  position: relative;
  z-index: 1;
}
.report-poster__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}
.report-poster__kicker {
  font-size: 16rpx;
  line-height: 24rpx;
  font-weight: 500;
  letter-spacing: 1.4rpx;
  color: #0a84ff;
}
.report-poster__badge {
  padding: $smallPadding;
  border-radius: 999rpx;
  background: rgba(63, 118, 206, 0.1);
  color: #0a84ff;
  font-size: 18rpx;
  line-height: 24rpx;
  font-weight: 500;
  white-space: nowrap;
}
.report-poster__title {
  display: block;
  margin-top: 14rpx;
  font-size: 26rpx;
  line-height: 36rpx;
  font-weight: 500;
  color: #48484a;
}
.report-poster__headline {
  display: block;
  margin-top: 4rpx;
  font-size: 22rpx;
  line-height: 32rpx;
  color: #8e8e93;
}
.report-poster__hero {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  margin-top: 18rpx;
}
.report-poster__volume {
  font-size: 76rpx;
  line-height: 84rpx;
  font-weight: 500;
  color: #1c1c1e;
  letter-spacing: -1rpx;
  font-variant-numeric: tabular-nums;
}
.report-poster__unit {
  margin-left: 8rpx;
  font-size: 21rpx;
  color: #8e8e93;
}
.report-poster__stats {
  display: flex;
  gap: 10rpx;
  margin-top: 18rpx;
}
.report-poster__stat {
  flex: 1;
  padding: $smallPadding;
  border-radius: 22rpx;
  background: rgba(255, 255, 255, 0.72);
  display: flex;
  flex-direction: column;
  align-items: center;
}
.report-poster__stat-value {
  font-size: 32rpx;
  line-height: 40rpx;
  font-weight: 500;
  color: #1c1c1e;
  font-variant-numeric: tabular-nums;
}
.report-poster__stat-label {
  font-size: 18rpx;
  line-height: 26rpx;
  color: #8e8e93;
}
.report-poster__highlights {
  display: flex;
  gap: 10rpx;
  margin-top: 14rpx;
}
.report-poster__highlight {
  flex: 1;
  min-width: 0;
  padding: $smallPadding;
  border-radius: 22rpx;
  background: rgba(255, 255, 255, 0.72);
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}
.report-poster__highlight-cap {
  font-size: 18rpx;
  line-height: 26rpx;
  color: #aeaeb2;
}
.report-poster__highlight-value {
  font-size: 21rpx;
  line-height: 30rpx;
  font-weight: 500;
  color: #48484a;
}
.report-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14rpx;
  margin-top: 16rpx;
}
.report-actions__hint {
  font-size: 20rpx;
  line-height: 30rpx;
  color: #aeaeb2;
}
.report-actions__btn {
  padding: $smallPadding $commonPadding;
  border-radius: 999rpx;
  background: #0a84ff;
  color: #ffffff;
  font-size: 23rpx;
  line-height: 30rpx;
  font-weight: 500;
  white-space: nowrap;
  box-shadow: 0 6rpx 16rpx rgba(63, 118, 206, 0.18);
}

/* 布局编辑弹层 */
.sort-row {
  box-sizing: border-box;
  min-height: 104rpx;
  padding: $smallPadding 0;
  background: #ffffff;
  transition: transform 0.12s, background 0.12s, opacity 0.12s;
}
.sort-row--dragging {
  position: relative;
  z-index: 5;
  border-radius: 20rpx;
  background: #f7f7f7;
  box-shadow: 0 10rpx 24rpx rgba(37, 78, 140, 0.16);
}
.sort-row--over {
  background: #f7f7f7;
}
.sort-handle {
  width: 52rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 34rpx;
  color: #8e8e93;
  flex-shrink: 0;
  cursor: grab;
  touch-action: none;
}
.sort-row__idx {
  width: 36rpx;
  flex-shrink: 0;
  font-size: 22rpx;
  color: #aeaeb2;
}
.sort-row__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding-right: $smallPadding;
}
.sort-row__label {
  flex: none;
  padding-right: 0;
  font-size: 26rpx;
  line-height: 36rpx;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sort-row--hidden .sort-row__label {
  color: #aeaeb2;
  text-decoration: line-through;
}
.sort-row__meta {
  display: block;
  font-size: 18rpx;
  line-height: 24rpx;
  color: #aeaeb2;
}
.sort-row__toggle {
  padding: $smallPadding;
  border-radius: 999rpx;
  background: #e5f2ff;
  color: #0a84ff;
  font-size: 20rpx;
  line-height: 28rpx;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
}
.sort-row__toggle--off {
  background: #f2f2f7;
  color: #8e8e93;
}
.sort-row .sort-btn {
  width: 54rpx;
  height: 54rpx;
  margin-left: 6rpx;
  border-radius: 14rpx;
  font-size: 24rpx;
}

/* ============================================================
 * 官方风格：中性浅灰底 + 纯白卡片 + 黑灰文字 + 亮蓝强调
 * ============================================================ */
.stats-page {
  background: #f5f5f5;
}
.stats-page::before {
  display: none;
}
.stats-top {
  background: transparent;
}
.stats-content {
  padding: $smallPadding $commonPadding 0;
}
.stats-eyebrow {
  display: none;
}
.stats-header {
  padding-top: $smallPadding;
  min-height: 88rpx;
  align-items: center;
}
.stats-title {
  font-size: 64rpx;
  line-height: 72rpx;
  font-weight: 500;
  color: #000000;
  letter-spacing: -0.6rpx;
}
.gear-wrap {
  margin-top: 0;
}
.gear-btn {
  width: 84rpx;
  height: 84rpx;
  border-radius: 28rpx;
  background: #ffffff;
  border: none;
  box-shadow: none;
}
.gear-icon {
  font-size: 42rpx;
  color: #0a84ff;
}

/* 顶部范围 Tab：纯文字 + 蓝色短下划线 */
.scope-tabs {
  display: flex;
  align-items: flex-end;
  gap: 52rpx;
  padding: 0;
  margin-top: 20rpx;
  margin-bottom: 18rpx;
  background: transparent;
  border-radius: 0;
  box-shadow: none;
}
.scope-tab {
  flex-direction: column;
  align-items: flex-start;
  gap: 12rpx;
  padding: 0 0 $smallPadding;
  border-radius: 0;
  background: transparent;
  min-height: 0;
}
.scope-tab--on {
  background: transparent;
  box-shadow: none;
}
.scope-tab__text {
  font-size: 34rpx;
  line-height: 42rpx;
  font-weight: 500;
  color: #8e8e93;
}
.scope-tab__text--on {
  color: #000000;
  font-weight: 500;
}
.scope-tab__line {
  display: block;
  width: 44rpx;
  height: 6rpx;
  border-radius: 999rpx;
  background: #0a84ff;
  opacity: 0;
}
.scope-tab--on .scope-tab__line {
  opacity: 1;
}

/* 日期筛选区：去掉卡片包裹，平铺在浅灰底上 */
.filter-wrap {
  padding: 0 $commonPadding $smallPadding;
  background: #f5f5f5;
}
.filter-card {
  position: relative;
  background: transparent;
  border: none;
  border-radius: 0;
  box-shadow: none;
  padding: 0;
}
.filter-row1 {
  min-height: 76rpx;
}
.segmented {
  flex: 1;
  align-items: center;
  background: transparent;
  border-radius: 0;
  padding: 0;
  gap: 4rpx;
}
.segmented__item {
  flex: 1;
  text-align: center;
  padding: $smallPadding;
  border-radius: 20rpx;
  font-size: 30rpx;
  line-height: 36rpx;
  color: #8e8e93;
  font-weight: 500;
}
.segmented__item--on {
  background: #dbeeff;
  color: #0a84ff;
  font-weight: 500;
  box-shadow: none;
}
.filter-divider {
  width: 1px;
  height: 30rpx;
  background: rgba(60, 60, 67, 0.16);
  margin: 0 12rpx;
}
.filter-link {
  padding: $smallPadding;
  gap: 6rpx;
  font-size: 28rpx;
  line-height: 36rpx;
  color: #8e8e93;
  font-weight: 500;
}
.filter-link--on {
  color: #0a84ff;
  font-weight: 500;
}
.filter-link .caret {
  font-size: 20rpx;
  color: #8e8e93;
  opacity: 0.85;
}
.period-nav {
  min-height: 104rpx;
  padding: $smallPadding 0;
  justify-content: space-between;
}
.nav-arrow {
  width: 60rpx;
  height: 60rpx;
  border-radius: 0;
  background: transparent;
  font-size: 56rpx;
  color: #0a84ff;
  font-weight: 400;
}
.nav-arrow--disabled {
  color: #c7c7cc;
  opacity: 1;
}
.nav-center {
  padding: $smallPadding;
}
.nav-title {
  font-size: 40rpx;
  line-height: 50rpx;
  font-weight: 500;
  color: #000000;
  letter-spacing: -0.2rpx;
}
.nav-range {
  font-size: 22rpx;
  line-height: 30rpx;
  color: #8e8e93;
  margin-top: 4rpx;
}
.nav-offset {
  font-size: 20rpx;
  color: #0a84ff;
}

/* 通用卡片：纯白无描边无阴影 */
.card {
  background: #ffffff;
  border: none;
  border-radius: 32rpx;
  box-shadow: none;
  padding: $commonPadding;
  margin-bottom: 22rpx;
}
.card-title {
  font-size: 34rpx;
  line-height: 44rpx;
  font-weight: 500;
  color: #000000;
}
.card-sub {
  font-size: 22rpx;
  line-height: 30rpx;
  color: #8e8e93;
  margin-top: 4rpx;
}
.state-box {
  background: #ffffff;
  border: none;
  border-radius: 32rpx;
  box-shadow: none;
}
.state-btn {
  box-shadow: none;
}

/* 概览评价卡 */
.overview-card {
  background: #ffffff;
  border: none;
  border-radius: 32rpx;
  box-shadow: none;
  padding: $commonPadding;
}
.overview-card::after {
  display: none;
}
.overview-view-tag {
  display: none;
}
.overview-head {
  margin-bottom: 10rpx;
}
.eyebrow {
  font-size: 25rpx;
  line-height: 34rpx;
  font-weight: 500;
  color: #0a84ff;
  letter-spacing: 0.4rpx;
}
.review-title {
  font-size: 46rpx;
  line-height: 58rpx;
  font-weight: 500;
  color: #000000;
  letter-spacing: 0;
}
.review-sub {
  font-size: 22rpx;
  line-height: 32rpx;
  color: #8e8e93;
  margin-top: 10rpx;
}
.go-train {
  background: #0a84ff;
  color: #ffffff;
  box-shadow: none;
}
.compare-box {
  margin-top: 20rpx;
  padding-top: 0;
  border-top: none;
}
.overview-card .dropdown-trigger {
  padding: $smallPadding 0;
  font-size: 26rpx;
  line-height: 36rpx;
  font-weight: 500;
  color: #0a84ff;
}
.overview-card .dropdown-trigger .caret {
  color: #8e8e93;
  opacity: 0.9;
}
.overview-card .dropdown-trigger--baseline .bt-prefix {
  color: #8e8e93;
}
.overview-card .dropdown-trigger--baseline .bt-tag {
  color: #1c1c1e;
  margin-left: 8rpx;
}
.overview-card .dropdown-trigger--baseline .caret {
  margin-left: 8rpx;
}
.overview-body {
  margin-top: 18rpx;
  display: block;
}
.avg-value,
.avg-row--base .avg-value {
  font-size: 72rpx;
  line-height: 82rpx;
  font-weight: 500;
  color: #000000;
  letter-spacing: -1rpx;
}
.avg-row--base {
  margin-top: 22rpx;
}
.avg-unit,
.avg-row--base .avg-unit {
  font-size: 24rpx;
  color: #8e8e93;
  margin-left: 8rpx;
}
.avg-tag {
  font-size: 22rpx;
  color: #8e8e93;
  margin-left: 12rpx;
}
.avg-bar,
.avg-row--base + .avg-bar {
  height: 16rpx;
  background: #f2f2f7;
  margin-top: 12rpx;
}
.avg-bar__fill {
  background: #0a84ff;
}
.avg-bar__fill--base {
  background: #c7c7cc;
}
.avg-date {
  font-size: 21rpx;
  line-height: 30rpx;
  color: #8e8e93;
  margin-top: 10rpx;
}
.compare-foot {
  border-top: none;
  padding-top: 0;
  margin-top: 18rpx;
  font-size: 23rpx;
  line-height: 32rpx;
}
.compare-foot__label {
  color: #8e8e93;
  margin-right: 10rpx;
}
.compare-foot__verdict {
  padding: 0;
  border-radius: 0;
  background: transparent;
  font-size: 23rpx;
  font-weight: 500;
}
.compare-foot__verdict.tone--up {
  color: #2b9a66;
  background: transparent;
}
.compare-foot__verdict.tone--down {
  color: #c08a3e;
  background: transparent;
}
.compare-foot__verdict.tone--flat,
.compare-foot__verdict.tone--muted {
  color: #8e8e93;
  background: transparent;
}
.collapse-btn,
.overview-card .collapse-btn {
  padding: $smallPadding;
  border-radius: 0;
  background: transparent;
  color: #8e8e93;
  font-size: 20rpx;
  font-weight: 500;
}
.collapse-btn__caret {
  color: #aeaeb2;
}

/* 摘要卡片：纯白、无图标底块、无比较胶囊 */
.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20rpx;
}
.summary-card,
.summary-card--on {
  width: auto;
  margin-bottom: 0;
  background: #ffffff;
  border: none;
  border-radius: 32rpx;
  box-shadow: none;
  padding: $commonPadding;
}
.summary-card.tone-blue,
.summary-card.tone-teal,
.summary-card.tone-amber,
.summary-card.tone-violet {
  --tone-bg: transparent;
  --tone-ink: #0a84ff;
}
.summary-head {
  align-items: flex-start;
}
.summary-label {
  font-size: 24rpx;
  line-height: 34rpx;
  font-weight: 400;
  color: #8e8e93;
}
.summary-card--on .summary-label {
  color: #0a84ff;
  font-weight: 500;
}
.summary-icon-wrap {
  width: 44rpx;
  height: 44rpx;
  border-radius: 0;
  background: transparent;
  align-items: flex-start;
  justify-content: flex-end;
}
.summary-icon {
  font-size: 36rpx;
  line-height: 40rpx;
  color: #0a84ff;
}
.summary-value-row {
  margin-top: 6rpx;
  min-height: 64rpx;
  flex-wrap: nowrap;
  align-items: baseline;
}
.summary-value {
  font-size: 54rpx;
  line-height: 64rpx;
  font-weight: 500;
  color: #000000;
  letter-spacing: -0.8rpx;
  white-space: nowrap;
}
.summary-unit {
  font-size: 21rpx;
  line-height: 30rpx;
  color: #8e8e93;
  margin-left: 6rpx;
  white-space: nowrap;
}
.comparison-line {
  margin-top: 14rpx;
  gap: 8rpx;
  font-size: 22rpx;
  line-height: 32rpx;
}
.cmp-cap {
  font-size: 22rpx;
  color: #8e8e93;
}
.cmp-val {
  font-size: 22rpx;
  font-weight: 500;
}
.cmp-val.tone--up {
  color: #2b9a66;
}
.cmp-val.tone--down {
  color: #c08a3e;
}
.cmp-val.tone--flat,
.cmp-val.tone--muted {
  color: #8e8e93;
}
.summary-card__trend-tag {
  margin-top: 8rpx;
  padding: 0;
  border-radius: 0;
  background: transparent;
  color: #0a84ff;
  font-size: 18rpx;
  line-height: 26rpx;
  font-weight: 500;
}
.summary-card .cmp-pill {
  display: none;
}

/* 趋势卡 */
.trend-card .dropdown-trigger {
  padding: $smallPadding;
  border-radius: 0;
  background: transparent;
  color: #0a84ff;
  font-size: 24rpx;
  font-weight: 500;
}
.trend-card .dropdown-trigger .caret {
  color: #8e8e93;
}
.trend-head__actions {
  gap: 4rpx;
  max-width: 70%;
}
.trend-mini-btn,
.trend-mini-btn--on {
  padding: $smallPadding;
  border-radius: 0;
  background: transparent;
  color: #0a84ff;
  font-size: 20rpx;
  font-weight: 500;
}
.trend-mini-btn--on {
  font-weight: 500;
}
.trend-head .collapse-btn,
.trend-card .collapse-btn {
  padding: $smallPadding;
}
.trend-brush-tip {
  background: #eaf4ff;
  color: #0a84ff;
}
.trend-read {
  flex: 1;
}
.trend-read__label {
  font-size: 22rpx;
  color: #8e8e93;
}
.trend-read__value,
.trend-read__value--avg {
  font-size: 52rpx;
  line-height: 62rpx;
  font-weight: 500;
  color: #0a84ff;
  letter-spacing: -0.5rpx;
}
.trend-read__value--avg {
  color: #8e8e93;
}
.trend-read__unit {
  font-size: 22rpx;
  color: #8e8e93;
}
.svg-line--cur {
  stroke: #0a84ff;
  stroke-width: 3;
}
.svg-line--avg {
  stroke: #c7c7cc;
  stroke-width: 2.4;
  stroke-dasharray: none;
}
.svg-line--avg-future {
  stroke: #c7c7cc;
  stroke-width: 2.2;
  stroke-dasharray: 6 6;
  opacity: 0.55;
}
.trend-axis {
  font-size: 20rpx;
  color: #8e8e93;
}
.trend-compare {
  justify-content: flex-start;
  gap: 10rpx;
  margin-top: 16rpx;
  padding-top: 0;
  border-top: none;
  font-size: 22rpx;
  line-height: 32rpx;
}
.trend-compare__cap {
  color: #8e8e93;
}
.trend-compare__body,
.trend-compare.tone--up .trend-compare__body,
.trend-compare.tone--down .trend-compare__body,
.trend-compare.tone--flat .trend-compare__body,
.trend-compare.tone--muted .trend-compare__body {
  padding: 0;
  border-radius: 0;
  background: transparent;
  font-size: 22rpx;
  font-weight: 500;
  color: #8e8e93;
}
.trend-compare.tone--up .trend-compare__body {
  color: #2b9a66;
}
.trend-compare.tone--down .trend-compare__body {
  color: #c08a3e;
}
.trend-eye {
  border: none;
  padding: 0;
  color: #aeaeb2;
}

/* 肌群分布：人体直接放白卡，卡片全灰底 */
.role-seg {
  background: #f2f2f7;
  padding: $smallPadding;
  border-radius: 18rpx;
}
.role-seg__item {
  padding: $smallPadding;
  border-radius: 14rpx;
  font-size: 21rpx;
  color: #8e8e93;
  font-weight: 500;
}
.role-seg__item--on {
  background: #ffffff;
  color: #0a84ff;
  font-weight: 500;
  box-shadow: none;
}
.body-panel {
  background: transparent;
  border-radius: 0;
  padding: $smallPadding 0 0;
  margin-top: 14rpx;
}
.body-labels__item {
  font-size: 24rpx;
  color: #8e8e93;
  font-weight: 500;
}
.legend {
  justify-content: center;
  margin: 14rpx 0 12rpx;
}
.legend__box {
  width: 42rpx;
  height: 16rpx;
  border-radius: 6rpx;
  margin-right: 2rpx;
}
.legend__box--neutral {
  width: 28rpx;
  height: 28rpx;
  border-radius: 8rpx;
  background: #e5e5ea;
  margin-right: 8rpx;
}
.legend__text {
  font-size: 21rpx;
  color: #8e8e93;
  margin-right: 4rpx;
}
.legend__text--first {
  margin-right: 18rpx;
}
.breakdown {
  margin-top: 8rpx;
  padding-top: $smallPadding;
  border-top: none;
}
.breakdown__title {
  font-size: 32rpx;
  line-height: 42rpx;
  font-weight: 500;
  color: #000000;
  margin: 16rpx 0 14rpx;
}
.family-grid {
  justify-content: space-between;
}
.family-card,
.family-card--three,
.family-card:not(.family-card--three) {
  box-sizing: border-box;
  background: #f7f7f7;
  border-radius: 24rpx;
  align-items: flex-start;
  margin-bottom: 16rpx;
  box-shadow: none;
}
.family-card--three {
  width: 31.8%;
  padding: $smallPadding;
}
.family-card:not(.family-card--three) {
  width: 23.5%;
  padding: $smallPadding;
}
.family-card__top,
.family-card:not(.family-card--three) .family-card__top {
  flex-direction: column;
  align-items: flex-start;
  justify-content: flex-start;
  gap: 4rpx;
  margin-bottom: 12rpx;
}
.family-card__name,
.family-card:not(.family-card--three) .family-card__name {
  width: 100%;
  text-align: left;
  font-size: 27rpx;
  line-height: 36rpx;
  font-weight: 500;
  color: #000000;
}
.family-card:not(.family-card--three) .family-card__name {
  font-size: 24rpx;
  line-height: 32rpx;
}
.family-card__state,
.family-card:not(.family-card--three) .family-card__state {
  font-size: 22rpx;
  line-height: 30rpx;
  color: #8e8e93;
}
.family-card:not(.family-card--three) .family-card__state {
  font-size: 19rpx;
  line-height: 26rpx;
}
.family-card__track,
.family-card:not(.family-card--three) .family-card__track {
  height: 8rpx;
  background: #e5e5ea;
  margin-top: 4rpx;
}
.family-card__fill {
  background: #0a84ff;
}
.family-card--active,
.family-card--three.family-card--active {
  background: #eaf4ff;
  box-shadow: none;
}
.family-card--three.family-card--active {
  border-radius: 24rpx;
  padding: $smallPadding;
}
.family-card:not(.family-card--three).family-card--active {
  padding: $smallPadding;
}
.family-detail__row {
  border-bottom: 1px solid #f2f2f7;
}
.family-detail__track {
  background: #f2f2f7;
}

/* 动作表现：灰底卡片，展开不叠阴影 */
.perf-tabs {
  background: #f2f2f7;
  border-radius: 20rpx;
  padding: $smallPadding;
}
.perf-tabs__item {
  border-radius: 16rpx;
  font-weight: 500;
  color: #8e8e93;
}
.perf-tabs__item--on {
  background: #ffffff;
  box-shadow: none;
  color: #0a84ff;
  font-weight: 500;
}
.perf-rank,
.perf-rank--open {
  background: #f7f7f7;
  border: none;
  border-radius: 24rpx;
  box-shadow: none;
  margin-bottom: 12rpx;
}
.perf-rank--open .perf-tile.perf-rank__head {
  background: transparent;
}
.perf-tile.perf-rank__head {
  padding: $smallPadding;
}
.perf-inline {
  background: transparent;
  padding: $smallPadding;
}
.perf-inline__chart {
  background: #ffffff;
  border-radius: 18rpx;
}
.perf-badge {
  background: transparent;
  padding: 0;
  color: #2b9a66;
  font-weight: 500;
}
.perf-rank__big {
  color: #0a84ff;
}
.perf-inline__link {
  font-weight: 500;
}

/* 热力图 / 肌群平衡 / 战报：统一浅色层级 */
.heat-detail,
.balance-detail {
  background: #f7f7f7;
  border-radius: 20rpx;
}
.balance-summary {
  background: transparent;
  padding: $smallPadding 0 0;
  border-radius: 0;
}
.balance-summary__score {
  border-color: #f2f2f7;
}
.balance-row,
.balance-child {
  border-bottom-color: #f2f2f7;
}
.report-poster {
  background: #f7f7f7;
  border: none;
  border-radius: 28rpx;
}
.report-poster::after {
  display: none;
}
.report-poster__badge {
  padding: 0;
  border-radius: 0;
  background: transparent;
  color: #0a84ff;
  font-weight: 500;
}
.report-poster__stat,
.report-poster__highlight {
  background: #ffffff;
  border-radius: 18rpx;
}
.report-actions__btn {
  box-shadow: none;
}

/* 紧凑态 */
.stats-compact-chip {
  display: none;
  padding: 0;
  border-radius: 0;
  background: transparent;
  color: #8e8e93;
  font-size: 21rpx;
  font-weight: 500;
}
.stats-top--compact .stats-header {
  padding-top: $smallPadding;
}
.stats-top--compact .stats-title {
  font-size: 34rpx;
  line-height: 42rpx;
}
.stats-top--compact .gear-btn {
  width: 64rpx;
  height: 64rpx;
  border-radius: 20rpx;
}
.stats-top--compact .gear-icon {
  font-size: 32rpx;
}
.stats-top--compact .gear-menu {
  top: 72rpx;
}
.stats-top--compact .scope-tabs {
  margin-top: 6rpx;
  margin-bottom: 8rpx;
  padding: 0;
  gap: 40rpx;
}
.stats-top--compact .scope-tab {
  padding: 0 0 $smallPadding;
  gap: 8rpx;
}
.stats-top--compact .scope-tab__text {
  font-size: 26rpx;
  line-height: 32rpx;
}
.stats-top--compact .scope-tab__line {
  width: 32rpx;
  height: 4rpx;
}

/* ============================================================
 * 精简顶部与间距：无标题/设置，仅周月年，低字重
 * ============================================================ */
.stats-top {
  padding-left: $commonPadding;
  padding-right: $commonPadding;
}
.scope-tabs {
  margin-top: 26rpx;
  margin-bottom: 4rpx;
  gap: 44rpx;
}
.scope-tab {
  gap: 10rpx;
  padding: 0 0 $smallPadding;
}
.scope-tab__text {
  font-size: 31rpx;
  line-height: 40rpx;
  font-weight: 400;
}
.scope-tab__text--on {
  font-weight: 500;
}
.scope-tab__line {
  width: 40rpx;
  height: 5rpx;
}
.filter-wrap {
  padding: 0 $commonPadding $smallPadding;
}
.filter-row1 {
  min-height: 62rpx;
  justify-content: center;
}
.segmented {
  flex: none;
  width: 100%;
  justify-content: center;
  gap: 12rpx;
}
.segmented__item {
  flex: none;
  min-width: 112rpx;
  padding: $smallPadding 0;
  border-radius: 18rpx;
  font-size: 28rpx;
  line-height: 34rpx;
  font-weight: 400;
  text-align: center;
}
.segmented__item--on {
  font-weight: 500;
}
.period-nav {
  min-height: 86rpx;
  padding: 0 0 $smallPadding;
}
.nav-arrow {
  width: 54rpx;
  height: 54rpx;
  font-size: 50rpx;
}
.nav-title {
  font-size: 34rpx;
  line-height: 42rpx;
  font-weight: 500;
}
.nav-range {
  font-size: 21rpx;
  line-height: 28rpx;
  margin-top: 2rpx;
}
.nav-offset {
  font-size: 19rpx;
  line-height: 26rpx;
}
.stats-content {
  padding: $smallPadding $commonPadding 0;
}
.card {
  padding: $commonPadding;
  border-radius: 28rpx;
  margin-bottom: 18rpx;
}
.card-head {
  margin-bottom: 10rpx;
}
.card-title {
  font-size: 32rpx;
  line-height: 42rpx;
}
.card-sub {
  font-size: 21rpx;
  line-height: 28rpx;
  margin-top: 2rpx;
}
.overview-card {
  padding: $commonPadding;
}
.overview-head {
  margin-bottom: 4rpx;
}
.eyebrow {
  font-size: 23rpx;
  line-height: 30rpx;
}
.review-title {
  font-size: 40rpx;
  line-height: 50rpx;
  font-weight: 500;
}
.review-sub {
  font-size: 21rpx;
  line-height: 28rpx;
  margin-top: 6rpx;
}
.compare-box {
  margin-top: 12rpx;
}
.overview-card .dropdown-trigger {
  padding: $smallPadding 0;
  font-size: 24rpx;
  line-height: 32rpx;
}
.overview-body {
  margin-top: 10rpx;
}
.avg-value,
.avg-row--base .avg-value {
  font-size: 62rpx;
  line-height: 70rpx;
  font-weight: 500;
  letter-spacing: -0.8rpx;
}
.avg-row--base {
  margin-top: 16rpx;
}
.avg-unit,
.avg-row--base .avg-unit {
  font-size: 22rpx;
}
.avg-tag {
  font-size: 21rpx;
}
.avg-bar,
.avg-row--base + .avg-bar {
  height: 12rpx;
  margin-top: 8rpx;
}
.avg-date {
  font-size: 20rpx;
  line-height: 26rpx;
  margin-top: 6rpx;
}
.compare-foot {
  margin-top: 12rpx;
  font-size: 22rpx;
  line-height: 30rpx;
}
.compare-foot__verdict {
  font-size: 22rpx;
  font-weight: 500;
}
.summary-grid {
  gap: 16rpx;
}
.summary-card,
.summary-card--on {
  padding: $commonPadding $smallPadding;
  border-radius: 28rpx;
}
.summary-label {
  font-size: 22rpx;
  line-height: 30rpx;
}
.summary-icon-wrap {
  width: 38rpx;
  height: 38rpx;
}
.summary-icon {
  font-size: 32rpx;
  line-height: 36rpx;
}
.summary-value-row {
  margin-top: 2rpx;
  min-height: 58rpx;
}
.summary-value {
  font-size: 50rpx;
  line-height: 58rpx;
  font-weight: 500;
}
.summary-unit {
  font-size: 20rpx;
  line-height: 28rpx;
}
.comparison-line {
  margin-top: 10rpx;
  gap: 6rpx;
  font-size: 20rpx;
  line-height: 28rpx;
}
.cmp-cap,
.cmp-val {
  font-size: 20rpx;
}
.summary-card__trend-tag {
  margin-top: 6rpx;
  font-size: 17rpx;
  line-height: 24rpx;
}
.trend-head__actions {
  max-width: 72%;
}
.trend-card .dropdown-trigger {
  font-size: 22rpx;
}
.trend-reads {
  margin-top: 12rpx;
  gap: 20rpx;
}
.trend-read__label {
  font-size: 21rpx;
  line-height: 28rpx;
}
.trend-read__value,
.trend-read__value--avg {
  font-size: 44rpx;
  line-height: 54rpx;
  font-weight: 500;
}
.trend-compare {
  margin-top: 12rpx;
  font-size: 21rpx;
}
.body-panel {
  margin-top: 8rpx;
  padding-top: $smallPadding;
}
.body-labels__item {
  font-size: 22rpx;
}
.legend {
  margin: 10rpx 0 8rpx;
}
.breakdown {
  margin-top: 4rpx;
  padding-top: $smallPadding;
}
.breakdown__title {
  font-size: 28rpx;
  line-height: 36rpx;
  margin: 12rpx 0 10rpx;
  font-weight: 500;
}
.family-card--three,
.family-card--three.family-card--active {
  padding: $smallPadding;
  border-radius: 22rpx;
}
.family-card:not(.family-card--three),
.family-card:not(.family-card--three).family-card--active {
  padding: $smallPadding;
  border-radius: 20rpx;
}
.family-card__top,
.family-card:not(.family-card--three) .family-card__top {
  gap: 2rpx;
  margin-bottom: 8rpx;
}
.family-card__name,
.family-card:not(.family-card--three) .family-card__name {
  font-size: 25rpx;
  line-height: 34rpx;
}
.family-card:not(.family-card--three) .family-card__name {
  font-size: 22rpx;
  line-height: 30rpx;
}
.family-card__state {
  font-size: 21rpx;
  line-height: 28rpx;
}
.family-card:not(.family-card--three) .family-card__state {
  font-size: 18rpx;
  line-height: 24rpx;
}
.perf-tabs {
  margin-top: 14rpx;
}
.perf-rank-list {
  margin-top: 14rpx;
}
.perf-tile.perf-rank__head {
  padding: $smallPadding;
}
.perf-inline {
  padding: $smallPadding;
}
.heat-detail {
  margin-top: 12rpx;
  padding: $smallPadding;
}
.balance-row {
  padding: $smallPadding 0;
}
.report-poster {
  padding: $commonPadding;
}

/* ============================================================
 * 纯白背景与统一字号体系
 * ============================================================ */
.stats-page {
  background: #ffffff;
}
.stats-top {
  background: #ffffff;
}
.filter-wrap {
  background: #ffffff;
}
.card,
.overview-card,
.state-box,
.summary-card,
.summary-card--on,
.bw-empty,
.bw-card {
  border: 1rpx solid rgba(0, 0, 0, 0.05);
}

.scope-tab__text {
  font-size: 33rpx;
  line-height: 42rpx;
}
.segmented__item {
  min-width: 120rpx;
  padding: $smallPadding 0;
  font-size: 30rpx;
  line-height: 36rpx;
}
.nav-arrow {
  font-size: 54rpx;
}
.nav-title {
  font-size: 36rpx;
  line-height: 44rpx;
}
.nav-range {
  font-size: 23rpx;
  line-height: 30rpx;
}
.nav-offset {
  font-size: 21rpx;
  line-height: 28rpx;
}
.card-title {
  font-size: 34rpx;
  line-height: 44rpx;
}
.card-sub {
  font-size: 23rpx;
  line-height: 30rpx;
}
.eyebrow {
  font-size: 24rpx;
  line-height: 32rpx;
}
.review-title {
  font-size: 44rpx;
  line-height: 54rpx;
}
.review-sub {
  font-size: 23rpx;
  line-height: 30rpx;
}
.overview-card .dropdown-trigger {
  font-size: 26rpx;
  line-height: 34rpx;
}
.avg-value,
.avg-row--base .avg-value {
  font-size: 68rpx;
  line-height: 76rpx;
}
.avg-unit,
.avg-row--base .avg-unit {
  font-size: 24rpx;
}
.avg-tag {
  font-size: 23rpx;
}
.avg-date {
  font-size: 22rpx;
  line-height: 28rpx;
}
.compare-foot {
  font-size: 24rpx;
  line-height: 32rpx;
}
.compare-foot__verdict {
  font-size: 24rpx;
}
.summary-card,
.summary-card--on {
  padding: $commonPadding $smallPadding;
}
.summary-label {
  font-size: 24rpx;
  line-height: 32rpx;
}
.summary-icon {
  font-size: 34rpx;
  line-height: 38rpx;
}
.summary-value-row {
  min-height: 62rpx;
}
.summary-value {
  font-size: 54rpx;
  line-height: 62rpx;
}
.summary-unit {
  font-size: 22rpx;
  line-height: 30rpx;
}
.comparison-line {
  font-size: 22rpx;
  line-height: 30rpx;
}
.cmp-cap,
.cmp-val {
  font-size: 22rpx;
}
.summary-card__trend-tag {
  font-size: 19rpx;
  line-height: 26rpx;
}
.trend-card .dropdown-trigger,
.trend-mini-btn,
.trend-mini-btn--on {
  font-size: 22rpx;
}
.collapse-btn,
.overview-card .collapse-btn,
.trend-head .collapse-btn,
.trend-card .collapse-btn {
  font-size: 21rpx;
}
.trend-read__label {
  font-size: 23rpx;
  line-height: 30rpx;
}
.trend-read__value,
.trend-read__value--avg {
  font-size: 48rpx;
  line-height: 58rpx;
}
.trend-read__unit {
  font-size: 23rpx;
}
.trend-axis {
  font-size: 21rpx;
}
.trend-compare {
  font-size: 23rpx;
  line-height: 32rpx;
}
.body-labels__item {
  font-size: 24rpx;
  line-height: 32rpx;
}
.legend__text {
  font-size: 22rpx;
  line-height: 30rpx;
}
.breakdown__title {
  font-size: 31rpx;
  line-height: 40rpx;
}
.family-card__name {
  font-size: 26rpx;
  line-height: 34rpx;
}
.family-card:not(.family-card--three) .family-card__name {
  font-size: 23rpx;
  line-height: 31rpx;
}
.family-card__state {
  font-size: 22rpx;
  line-height: 30rpx;
}
.family-card:not(.family-card--three) .family-card__state {
  font-size: 20rpx;
  line-height: 27rpx;
}
.body-missing {
  font-size: 22rpx;
  line-height: 30rpx;
}
.role-seg__item {
  font-size: 22rpx;
}
.perf-action {
  font-size: 23rpx;
}
.perf-tabs__item {
  font-size: 26rpx;
}
.perf-rank__no {
  font-size: 23rpx;
}
.perf-rank__name {
  font-size: 27rpx;
  line-height: 36rpx;
}
.perf-rank__detail {
  font-size: 22rpx;
  line-height: 30rpx;
}
.perf-rank__big {
  font-size: 36rpx;
  line-height: 44rpx;
}
.perf-rank__unit {
  font-size: 21rpx;
}
.perf-inline__meta,
.perf-inline__link {
  font-size: 22rpx;
}
.heat-month,
.heat-weekday {
  font-size: 18rpx;
  line-height: 24rpx;
}
.heat-legend__text,
.heat-legend__hint {
  font-size: 20rpx;
}
.heat-detail__date {
  font-size: 23rpx;
  line-height: 32rpx;
}
.heat-detail__title,
.heat-detail__empty {
  font-size: 22rpx;
  line-height: 30rpx;
}
.heat-detail__link {
  font-size: 22rpx;
}
.balance-summary__line {
  font-size: 22rpx;
  line-height: 32rpx;
}
.balance-row__name {
  font-size: 26rpx;
  line-height: 34rpx;
}
.balance-row__meta {
  font-size: 22rpx;
  line-height: 30rpx;
}
.balance-detail__title {
  font-size: 23rpx;
}
.balance-child__name {
  font-size: 23rpx;
}
.balance-child__sets {
  font-size: 21rpx;
}
.report-poster__kicker {
  font-size: 18rpx;
}
.report-poster__badge {
  font-size: 20rpx;
}
.report-poster__title {
  font-size: 28rpx;
  line-height: 38rpx;
}
.report-poster__headline {
  font-size: 23rpx;
  line-height: 32rpx;
}
.report-poster__unit {
  font-size: 23rpx;
}
.report-poster__stat-value {
  font-size: 34rpx;
  line-height: 42rpx;
}
.report-poster__stat-label {
  font-size: 20rpx;
  line-height: 28rpx;
}
.report-poster__highlight-cap {
  font-size: 19rpx;
  line-height: 27rpx;
}
.report-poster__highlight-value {
  font-size: 23rpx;
  line-height: 32rpx;
}
.report-actions__hint {
  font-size: 21rpx;
}
.report-actions__btn {
  font-size: 24rpx;
}
.stats-footnote {
  font-size: 22rpx;
  line-height: 32rpx;
}
.bw-card {
  border-radius: 28rpx;
  padding: $commonPadding;
}
.bw-card__name {
  font-size: 25rpx;
  line-height: 36rpx;
}
.bw-card__period {
  font-size: 21rpx;
  line-height: 30rpx;
}
.bw-card__big {
  font-size: 54rpx;
  line-height: 64rpx;
}
.bw-card__unit {
  font-size: 22rpx;
}
.bw-card__life {
  font-size: 21rpx;
}

/* ============================================================
 * 方案 A：分组卡片（纯白页面 + 浅冷灰卡片 + 白色内嵌块）
 * ============================================================ */
.stats-page {
  background: #ffffff;
  color: #18191c;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}
.stats-page::before {
  display: none;
}

/* ---------- 顶部：Tab 左、周期右；日期居中 ---------- */
.stats-top {
  padding-left: $commonPadding;
  padding-right: $commonPadding;
  padding-bottom: 0;
  background: #ffffff;
}
.stats-top__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 68rpx;
  padding: $smallPadding 0;
  box-sizing: border-box;
}
.scope-tabs {
  display: flex;
  align-items: center;
  gap: 40rpx;
  margin: 0;
  padding: 0;
  background: transparent;
  border-radius: 0;
  box-shadow: none;
}
.scope-tab,
.scope-tab--on {
  position: relative;
  display: flex;
  align-items: center;
  padding: 0 0 $smallPadding;
  margin: 0;
  border-radius: 0;
  background: transparent !important;
  box-shadow: none !important;
}
.scope-tab__text {
  font-size: 33rpx;
  line-height: 46rpx;
  font-weight: 400;
  color: #9299a3;
}
.scope-tab__text--on {
  font-weight: 500;
  color: #18191c;
}
.scope-tab__line {
  display: block;
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 36rpx;
  height: 6rpx;
  border-radius: 6rpx;
  background: transparent;
  transform: translateX(-50%);
}
.scope-tab--on .scope-tab__line {
  background: #3478f6;
}
.segmented {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex: none;
  width: auto;
  gap: 0;
  padding: $smallPadding;
  background: #f1f3f5;
  border-radius: 999rpx;
  box-sizing: border-box;
}
.segmented__item {
  flex: none;
  min-width: 58rpx;
  height: 48rpx;
  line-height: 48rpx;
  padding: 0 $smallPadding;
  margin: 0;
  border-radius: 999rpx;
  font-size: 24rpx;
  font-weight: 400;
  color: #9299a3;
  text-align: center;
  background: transparent;
  box-shadow: none;
  box-sizing: border-box;
}
.segmented__item--on,
.segmented .segmented__item--on {
  background: #ffffff;
  color: #2f6ee8;
  font-weight: 500;
  box-shadow: 0 2rpx 6rpx rgba(20, 30, 50, 0.08);
}
.filter-wrap {
  flex-shrink: 0;
  padding: $smallPadding $commonPadding;
  background: #ffffff;
  position: relative;
  z-index: 2;
}
.period-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 94rpx;
  padding: $smallPadding;
}
.nav-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
  padding-bottom: $smallPadding;
  border-radius: 0;
  background: transparent;
  color: #3478f6;
  font-size: 50rpx;
  line-height: 1;
  font-weight: 300;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'PingFang SC', sans-serif;
  box-sizing: border-box;
}
.nav-arrow--disabled {
  color: #c9cdd4 !important;
  opacity: 1;
}
.nav-center {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0 $smallPadding;
}
.nav-title {
  font-size: 36rpx;
  line-height: 50rpx;
  font-weight: 500;
  letter-spacing: 0.4rpx;
  color: #18191c;
}
.nav-range {
  margin-top: 2rpx;
  font-size: 23rpx;
  line-height: 32rpx;
  letter-spacing: 0.4rpx;
  color: #a2a8b0;
}
.nav-offset {
  margin-top: 2rpx;
  font-size: 21rpx;
  line-height: 28rpx;
  color: #3478f6;
}

/* ---------- 滚动内容与卡片 ---------- */
.stats-content {
  padding: $smallPadding $commonPadding 0;
  box-sizing: border-box;
}
.card {
  position: relative;
  padding: $commonPadding;
  margin-bottom: $commonPadding;
  border-radius: 40rpx;
  border: none !important;
  background: #f7f8fa !important;
  box-shadow: none !important;
  box-sizing: border-box;
}
.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20rpx;
  margin-bottom: 0;
}
.card-title {
  font-size: 36rpx;
  line-height: 50rpx;
  font-weight: 500;
  letter-spacing: 0.2rpx;
  color: #18191c;
}
.card-sub {
  margin-top: 4rpx;
  font-size: 24rpx;
  line-height: 36rpx;
  color: #8a909a;
}
.collapse-btn,
.overview-card .collapse-btn {
  display: inline-flex;
  align-items: center;
  gap: 4rpx;
  padding: $smallPadding 0 0;
  margin: 0;
  border: none;
  border-radius: 0;
  background: transparent;
  color: #a2a8b0;
  font-size: 23rpx;
  line-height: 34rpx;
  font-weight: 400;
  white-space: nowrap;
  flex-shrink: 0;
}
.collapse-btn__caret {
  font-size: 22rpx;
  line-height: 20rpx;
  margin-left: -2rpx;
  color: inherit;
}
.overview-view-tag {
  display: none;
}

/* ---------- 概览卡 ---------- */
.overview-card {
  padding: $commonPadding;
}
.overview-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 0;
}
.overview-head__right {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
}
.eyebrow {
  font-size: 24rpx;
  line-height: 34rpx;
  font-weight: 500;
  color: #2f6ee8;
}
.review-title {
  display: block;
  margin-top: 12rpx;
  font-size: 44rpx;
  line-height: 60rpx;
  font-weight: 500;
  letter-spacing: -0.4rpx;
  color: #18191c;
}
.review-sub {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  line-height: 36rpx;
  color: #8a909a;
}
.compare-box {
  margin-top: 22rpx;
}
.compare-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin: 0;
  padding: 0;
  background: transparent;
  border: none;
  box-shadow: none;
}
.compare-toolbar .dropdown-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6rpx;
  height: auto !important;
  padding: 0 !important;
  margin: 0;
  border: none !important;
  border-radius: 0;
  background: transparent !important;
  box-shadow: none !important;
  line-height: 36rpx;
}
.overview-card .compare-toolbar .dropdown-trigger {
  font-size: 26rpx;
  line-height: 36rpx;
  font-weight: 500;
  color: #2f6ee8;
}
.overview-card .compare-toolbar .dropdown-trigger--baseline {
  font-size: 24rpx;
  line-height: 36rpx;
  font-weight: 400;
  color: #8a909a;
}
.dropdown-trigger--baseline .bt-prefix,
.dropdown-trigger--baseline .bt-tag {
  font-size: inherit;
  font-weight: inherit;
  color: inherit;
  background: transparent;
  padding: 0;
  border-radius: 0;
}
.dropdown-trigger .caret {
  font-size: 18rpx;
  line-height: 1;
  margin-left: 2rpx;
  opacity: 1;
  color: inherit;
}
.overview-body {
  margin-top: 6rpx;
}
.avg-row,
.avg-row--main {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin: 0;
  padding: 0;
}
.avg-main {
  display: flex;
  align-items: baseline;
  gap: 10rpx;
}
.avg-value {
  font-size: 104rpx;
  line-height: 118rpx;
  font-weight: 500;
  letter-spacing: -3.2rpx;
  color: #18191c;
  font-variant-numeric: tabular-nums;
}
.avg-unit {
  font-size: 26rpx;
  line-height: 36rpx;
  color: #8a909a;
  margin-left: 0;
}
.avg-bar {
  height: 12rpx;
  margin-top: 16rpx;
  border-radius: 999rpx;
  background: #e6e9ed;
  overflow: hidden;
}
.avg-bar__fill {
  height: 100%;
  border-radius: 999rpx;
  background: #3478f6 !important;
}
.compare-foot.hero-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-top: 18rpx;
  padding: 0;
  border: none;
  background: transparent;
  font-size: 24rpx;
  line-height: 34rpx;
}
.hero-base {
  font-size: 24rpx;
  line-height: 34rpx;
  color: #8a909a;
  white-space: nowrap;
}
.hero-delta {
  display: inline-flex;
  align-items: baseline;
  gap: 8rpx;
  flex-shrink: 0;
}
.compare-foot__label {
  font-size: 24rpx;
  line-height: 34rpx;
  color: #8a909a;
  font-weight: 400;
}
.compare-foot__verdict {
  font-size: 24rpx;
  line-height: 34rpx;
  font-weight: 500;
}
.compare-foot__verdict.tone--up,
.cmp-val.tone--up,
.trend-compare.tone--up .trend-compare__body {
  color: #2e9e6b;
  background: transparent;
}
.compare-foot__verdict.tone--down,
.cmp-val.tone--down,
.trend-compare.tone--down .trend-compare__body {
  color: #d9822b;
  background: transparent;
}
.compare-foot__verdict.tone--flat,
.compare-foot__verdict.tone--muted,
.cmp-val.tone--flat,
.cmp-val.tone--muted,
.trend-compare.tone--flat .trend-compare__body,
.trend-compare.tone--muted .trend-compare__body {
  color: #a2a8b0;
  background: transparent;
}

/* ---------- 2×2 合并摘要卡 ---------- */
.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0;
  margin-bottom: 24rpx;
  border-radius: 40rpx;
  overflow: hidden;
  background: #f7f8fa;
  border: none;
  box-shadow: none;
}
.summary-card,
.summary-card--on {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: flex-start;
  min-height: 226rpx;
  padding: $commonPadding $commonPadding $smallPadding;
  margin: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  border-left: 0 !important;
  border-top: 0 !important;
  border-right: 1px solid rgba(24, 25, 28, 0.06) !important;
  border-bottom: 1px solid rgba(24, 25, 28, 0.06) !important;
  box-shadow: none !important;
  box-sizing: border-box;
}
.summary-card:nth-child(2n) {
  border-right: 0 !important;
}
.summary-card:nth-child(n + 3) {
  border-bottom: 0 !important;
}
.summary-card.tone-blue,
.summary-card.tone-teal,
.summary-card.tone-amber,
.summary-card.tone-violet {
  --tone-bg: transparent;
  --tone-ink: #2f6ee8;
}
.summary-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}
.summary-label,
.summary-card--on .summary-label {
  font-size: 24rpx;
  line-height: 34rpx;
  font-weight: 400;
  color: #8a909a;
}
.summary-icon-wrap {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  width: 36rpx;
  height: 36rpx;
  flex-shrink: 0;
  background: transparent;
}
.summary-icon {
  font-size: 34rpx;
  line-height: 36rpx;
  color: #a4a9b1;
}
.summary-card--on .summary-icon {
  color: #2f6ee8;
}
.summary-value-row {
  display: flex;
  align-items: baseline;
  flex-wrap: nowrap;
  width: 100%;
  min-height: 60rpx;
  margin-top: 8rpx;
  gap: 0;
}
.summary-value {
  font-size: 50rpx;
  line-height: 62rpx;
  font-weight: 500;
  letter-spacing: -1rpx;
  color: #18191c;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.summary-unit {
  margin-left: 8rpx;
  font-size: 22rpx;
  line-height: 30rpx;
  color: #8a909a;
  white-space: nowrap;
}
.comparison-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6rpx;
  width: 100%;
  margin-top: 8rpx;
  font-size: 22rpx;
  line-height: 32rpx;
  color: #a2a8b0;
}
.cmp-cap,
.cmp-val {
  font-size: 22rpx;
  line-height: 32rpx;
}
.cmp-cap {
  color: #a2a8b0;
}
.summary-card__trend-tag {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  margin-top: 10rpx;
  padding: 0;
  font-size: 20rpx;
  line-height: 30rpx;
  font-weight: 400;
  color: #2f6ee8;
  background: transparent;
}
.summary-card__trend-tag::before {
  content: '';
  width: 8rpx;
  height: 8rpx;
  border-radius: 50%;
  background: currentColor;
}

/* ---------- 容量趋势 ---------- */
.trend-card .dropdown-trigger,
.trend-foot .dropdown-trigger {
  display: inline-flex;
  align-items: center;
  gap: 4rpx;
  padding: 0 !important;
  border: none !important;
  border-radius: 0;
  background: transparent !important;
  box-shadow: none !important;
  font-size: 23rpx;
  line-height: 34rpx;
  font-weight: 400;
  color: #2f6ee8;
}
.trend-mini-btn,
.trend-mini-btn--on {
  display: inline-flex;
  align-items: center;
  padding: 0 !important;
  margin: 0;
  border: none !important;
  border-radius: 0;
  background: transparent !important;
  box-shadow: none !important;
  font-size: 23rpx;
  line-height: 34rpx;
  font-weight: 400;
  color: #2f6ee8;
}
.trend-reads {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20rpx;
  margin-top: 24rpx;
}
.trend-read {
  flex: 1;
  min-width: 0;
}
.trend-read--toggle {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  text-align: right;
}
.trend-read__label-row {
  display: flex;
  align-items: center;
  gap: 8rpx;
}
.trend-read--toggle .trend-read__label-row {
  justify-content: flex-end;
}
.dot {
  width: 10rpx;
  height: 10rpx;
}
.dot--cur {
  background: #3478f6;
}
.dot--avg {
  background: #aeb4bd;
}
.trend-read__label {
  font-size: 23rpx;
  line-height: 32rpx;
  color: #8a909a;
}
.trend-eye {
  font-size: 20rpx;
  line-height: 30rpx;
  color: #a2a8b0;
}
.trend-read__value-row {
  display: flex;
  align-items: baseline;
  gap: 6rpx;
  margin-top: 4rpx;
  flex-wrap: nowrap;
}
.trend-read--toggle .trend-read__value-row {
  justify-content: flex-end;
}
.trend-read__value {
  font-size: 48rpx;
  line-height: 58rpx;
  font-weight: 500;
  letter-spacing: -0.8rpx;
  color: #18191c;
  font-variant-numeric: tabular-nums;
}
.trend-read__value--avg {
  font-size: 28rpx;
  line-height: 40rpx;
  font-weight: 400;
  letter-spacing: 0;
  color: #8a909a;
}
.trend-read__unit {
  margin-left: 2rpx;
  font-size: 22rpx;
  line-height: 30rpx;
  color: #8a909a;
}
.trend-read--off {
  text-align: right;
}
.trend-read__off-text {
  font-size: 22rpx;
  line-height: 34rpx;
  color: #a2a8b0;
}
.trend-brush-tip {
  margin-top: 14rpx;
  padding: $smallPadding;
  border-radius: 16rpx;
  background: #ffffff;
  font-size: 21rpx;
  line-height: 30rpx;
  color: #2f6ee8;
}
.trend-chart {
  width: 100%;
  margin-top: 10rpx;
  position: relative;
}
.trend-svg {
  width: 100%;
  display: block;
}
.trend-tooltip {
  top: 2rpx;
  min-width: 248rpx;
  max-width: 296rpx;
  padding: $smallPadding;
  border-radius: 20rpx;
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid rgba(24, 25, 28, 0.06);
  box-shadow: 0 10rpx 30rpx rgba(24, 25, 28, 0.09);
}
.trend-tooltip__date {
  font-size: 21rpx;
  line-height: 30rpx;
  color: #18191c;
  font-weight: 500;
}
.trend-tooltip__row {
  gap: 10rpx;
  font-size: 20rpx;
  line-height: 30rpx;
  white-space: nowrap;
}
.trend-tooltip__row--muted .trend-tooltip__value {
  color: #8a909a;
  font-weight: 500;
}
.trend-tooltip__label {
  color: #8a909a;
}
.trend-tooltip__value {
  color: #3b3e44;
}
.trend-tooltip__link {
  margin-top: 6rpx;
  padding-top: $smallPadding;
  border-top: 1px solid #eef0f3;
  font-size: 20rpx;
  line-height: 28rpx;
  color: #2f6ee8;
  white-space: nowrap;
}
.trend-axis {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: -2rpx;
  padding: 0 $smallPadding;
  font-size: 21rpx;
  line-height: 30rpx;
  color: #a2a8b0;
}
.trend-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-top: 12rpx;
}
.trend-compare {
  display: inline-flex;
  align-items: baseline;
  justify-content: flex-start;
  flex-wrap: nowrap;
  gap: 6rpx;
  margin-top: 0;
  padding-top: 0;
  border-top: none;
  font-size: 23rpx;
  line-height: 34rpx;
  color: #8a909a;
}
.trend-compare__cap {
  font-size: 23rpx;
  line-height: 34rpx;
  color: #8a909a;
}
.trend-compare__body {
  padding: 0;
  border-radius: 0;
  background: transparent;
  font-size: 23rpx;
  line-height: 34rpx;
  font-weight: 500;
  color: #2e9e6b;
}
.trend-compare__muted {
  color: #a2a8b0;
}
.trend-foot__links {
  display: inline-flex;
  align-items: center;
  gap: 12rpx;
  flex-shrink: 0;
}
.trend-foot__sep {
  width: 1px;
  height: 18rpx;
  background: #d5d9e0;
}
.trend-foot .dropdown-wrap {
  position: relative;
}
.trend-foot .compare-menu {
  top: auto;
  bottom: calc(100% + 14rpx);
}

/* ---------- 肌群训练分布 ---------- */
.body-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 8rpx;
}
.body-toolbar .card-sub {
  margin-top: 0;
}
.role-seg {
  display: inline-flex;
  align-items: center;
  gap: 2rpx;
  padding: $smallPadding;
  margin-top: 0;
  border-radius: 16rpx;
  background: #eef0f3;
  flex-shrink: 0;
}
.role-seg__item {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 0;
  height: 40rpx;
  padding: 0 $smallPadding;
  border-radius: 12rpx;
  font-size: 21rpx;
  line-height: 40rpx;
  font-weight: 400;
  color: #8a909a;
  background: transparent;
  box-shadow: none;
}
.role-seg .role-seg__item--on {
  background: #ffffff;
  color: #2f6ee8;
  font-weight: 500;
  box-shadow: 0 2rpx 6rpx rgba(20, 30, 50, 0.08);
}
.body-panel {
  margin-top: 14rpx;
  padding-top: 0;
}
.body-labels {
  display: flex;
  align-items: center;
  justify-content: space-around;
  width: calc(100% + #{$commonPadding * 2});
  margin: 0 (-$commonPadding);
  font-size: 22rpx;
  line-height: 32rpx;
  color: #8a909a;
}
.body-labels__item {
  font-size: 22rpx;
  line-height: 32rpx;
  color: #8a909a;
}
.body-figure {
  width: calc(100% + #{$commonPadding * 2});
  margin: 0 (-$commonPadding);
  display: flex;
  justify-content: center;
  align-items: flex-start;
}
.body-svg {
  width: 50%;
  max-width: 50%;
  flex: 0 0 50%;
  height: auto;
  display: block;
}
.legend {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: nowrap;
  gap: 6rpx;
  margin: 4rpx 0 0;
}
.legend__box--neutral {
  width: 14rpx;
  height: 14rpx;
  border-radius: 4rpx;
  background: #e6e9ed;
  margin-right: 6rpx;
}
.legend__box {
  width: 26rpx;
  height: 8rpx;
  border-radius: 4rpx;
  margin-right: 2rpx;
}
.legend__text {
  font-size: 21rpx;
  line-height: 30rpx;
  color: #a2a8b0;
  margin-right: 4rpx;
}
.legend__text--first {
  margin-right: 14rpx;
}
.legend__text--last {
  margin-right: 0;
  margin-left: 2rpx;
}
.body-missing {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6rpx;
  margin-top: 14rpx;
  font-size: 23rpx;
  line-height: 34rpx;
  color: #a2a8b0;
  text-align: center;
}
.body-missing__link {
  margin-left: 0;
  font-size: 23rpx;
  line-height: 34rpx;
  font-weight: 400;
  color: #2f6ee8;
}
.breakdown {
  margin-top: 20rpx;
  padding-top: 0;
  border-top: none;
}
.breakdown__section {
  margin-bottom: 0;
}
.breakdown__section + .breakdown__section {
  margin-top: 8rpx;
  padding-top: 0;
  border-top: none;
}
.breakdown__title {
  display: block;
  margin: 0 0 14rpx;
  font-size: 27rpx;
  line-height: 38rpx;
  font-weight: 500;
  color: #18191c;
}
.family-grid {
  display: flex;
  justify-content: space-between;
  align-items: stretch;
  gap: 0;
}
.family-card,
.family-card--three,
.family-card:not(.family-card--three),
.family-card--three.family-card--active,
.family-card:not(.family-card--three).family-card--active {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: space-between;
  box-sizing: border-box;
  min-height: 100rpx;
  margin-bottom: 0;
  border: none;
  border-radius: 24rpx;
  background: #ffffff;
  box-shadow: none;
}
.family-card--three,
.family-card--three.family-card--active {
  width: 31.7%;
  padding: $smallPadding;
}
.family-card:not(.family-card--three),
.family-card:not(.family-card--three).family-card--active {
  width: 23.6%;
  padding: $smallPadding;
}
.family-card--active,
.family-card--three.family-card--active,
.family-card:not(.family-card--three).family-card--active {
  background: #edf4ff;
}
.family-card__top,
.family-card--three .family-card__top {
  display: flex;
  flex-direction: row;
  align-items: baseline;
  justify-content: space-between;
  gap: 6rpx;
  width: 100%;
  margin-bottom: 0;
}
.family-card:not(.family-card--three) .family-card__top {
  flex-direction: column;
  align-items: flex-start;
  justify-content: flex-start;
  gap: 6rpx;
  margin-bottom: 0;
}
.family-card__name,
.family-card--three .family-card__name,
.family-card:not(.family-card--three) .family-card__name {
  width: auto;
  max-width: 100%;
  text-align: left;
  font-size: 25rpx;
  line-height: 36rpx;
  font-weight: 500;
  color: #18191c;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.family-card:not(.family-card--three) .family-card__name {
  font-size: 24rpx;
  line-height: 34rpx;
}
.family-card__state,
.family-card--three .family-card__state,
.family-card:not(.family-card--three) .family-card__state {
  font-size: 21rpx;
  line-height: 30rpx;
  color: #8a909a;
  white-space: nowrap;
}
.family-card:not(.family-card--three) .family-card__state {
  font-size: 21rpx;
  line-height: 30rpx;
  color: #a2a8b0;
}
.family-card__track,
.family-card--three .family-card__track,
.family-card:not(.family-card--three) .family-card__track {
  height: 8rpx;
  margin-top: 14rpx;
  border-radius: 999rpx;
  background: #e6e9ed;
  overflow: hidden;
}
.family-card__fill {
  height: 100%;
  border-radius: 999rpx;
  background: #3478f6;
}

/* ---------- 训练热力图 ---------- */
.heat-months {
  margin-left: 40rpx;
  margin-top: 20rpx;
  margin-bottom: 8rpx;
}
.heat-month {
  font-size: 19rpx;
  line-height: 26rpx;
  color: #a2a8b0;
}
.heat-weekday {
  font-size: 19rpx;
  line-height: 30rpx;
  color: #a2a8b0;
}
.heat-cell {
  border-radius: 8rpx;
}
.heat-cell--selected {
  box-shadow: 0 0 0 3rpx #ffffff, 0 0 0 6rpx #3478f6;
  transform: none;
}
.heat-cell--future {
  opacity: 0.55;
}
.heat-legend {
  justify-content: flex-end;
  gap: 6rpx;
  margin-top: 18rpx;
}
.heat-legend__text {
  font-size: 20rpx;
  line-height: 28rpx;
  color: #a2a8b0;
}
.heat-legend__boxes {
  display: inline-flex;
  align-items: center;
  gap: 4rpx;
}
.heat-legend__box {
  width: 24rpx;
  height: 8rpx;
  border-radius: 4rpx;
}
.heat-legend__hint {
  display: none;
}
.heat-detail {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14rpx;
  margin-top: 22rpx;
  padding: $smallPadding $commonPadding;
  border-radius: 24rpx;
  background: #ffffff;
}
.heat-detail__date {
  font-size: 23rpx;
  line-height: 34rpx;
  font-weight: 500;
  color: #18191c;
}
.heat-detail__title,
.heat-detail__empty {
  margin-top: 2rpx;
  font-size: 23rpx;
  line-height: 34rpx;
  color: #8a909a;
}
.heat-detail__link {
  font-size: 23rpx;
  line-height: 34rpx;
  font-weight: 400;
  color: #2f6ee8;
}

/* ---------- 肌群平衡 ---------- */
.balance-summary {
  display: flex;
  align-items: center;
  gap: 28rpx;
  margin-top: 22rpx;
  padding: $commonPadding;
  border-radius: 24rpx;
  background: #ffffff;
}
.balance-summary__score {
  position: relative;
  width: 108rpx;
  height: 108rpx;
  border: none;
  border-radius: 50%;
  background: #e3e6eb;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-sizing: border-box;
}
.balance-summary__score::before {
  content: '';
  position: absolute;
  left: 12rpx;
  right: 12rpx;
  top: 12rpx;
  bottom: 12rpx;
  border-radius: 50%;
  background: #ffffff;
  z-index: 0;
}
.balance-summary__pct {
  position: relative;
  z-index: 1;
  font-size: 26rpx;
  line-height: 32rpx;
  font-weight: 500;
  color: #18191c;
}
.balance-summary__cap {
  position: relative;
  z-index: 1;
  font-size: 16rpx;
  line-height: 22rpx;
  color: #a2a8b0;
}
.balance-summary__col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}
.balance-summary__line {
  font-size: 23rpx;
  line-height: 34rpx;
  color: #8a909a;
}
.balance-summary__strong {
  color: #3b3e44;
  font-weight: 500;
}
.balance-summary__weak {
  color: #3b3e44;
  font-weight: 500;
}
.balance-stack {
  display: none;
}
.balance-list {
  margin-top: 14rpx;
}
.balance-row {
  padding: $smallPadding 0;
  border-bottom: none;
}
.balance-row + .balance-row {
  margin-top: 4rpx;
}
.balance-row--zero {
  opacity: 1;
}
.balance-row--zero .balance-row__name {
  font-weight: 400;
  color: #5f646d;
}
.balance-row--zero .balance-row__meta {
  color: #a2a8b0;
}
.balance-row__head {
  display: flex;
  align-items: center;
  gap: 10rpx;
}
.balance-row__name {
  font-size: 26rpx;
  line-height: 36rpx;
  font-weight: 500;
  color: #18191c;
}
.balance-row__meta {
  margin-left: auto;
  font-size: 22rpx;
  line-height: 32rpx;
  color: #8a909a;
  font-variant-numeric: tabular-nums;
}
.balance-row__chev {
  width: 24rpx;
  font-size: 22rpx;
  line-height: 30rpx;
  color: #bfc4cc;
  text-align: right;
}
.balance-row__track {
  height: 10rpx;
  margin-top: 12rpx;
  border-radius: 999rpx;
  background: #e6e9ed;
  overflow: hidden;
}
.balance-row__fill {
  height: 100%;
  border-radius: 999rpx;
  background: #3478f6;
}
.balance-detail {
  margin-top: 14rpx;
  padding: $smallPadding;
  border-radius: 20rpx;
  background: #ffffff;
}
.balance-detail__title {
  font-size: 22rpx;
  line-height: 32rpx;
  color: #2f6ee8;
}
.balance-child {
  padding: $smallPadding 0;
  border-bottom: 1px solid #f1f3f5;
}
.balance-child__track {
  background: #eef0f3;
}
.balance-child__fill {
  background: #3478f6;
}

/* ---------- 动作表现 ---------- */
.perf-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 4rpx;
}
.perf-toolbar .card-sub {
  margin-top: 0;
}
.perf-action {
  flex-shrink: 0;
  font-size: 23rpx;
  line-height: 34rpx;
  font-weight: 400;
  color: #2f6ee8;
  white-space: nowrap;
}
.perf-tabs {
  display: flex;
  align-items: center;
  gap: 2rpx;
  margin-top: 24rpx;
  padding: $smallPadding;
  border-radius: 20rpx;
  background: #eef0f3;
}
.perf-tabs__item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 0;
  height: 56rpx;
  padding: 0;
  border-radius: 16rpx;
  font-size: 24rpx;
  line-height: 56rpx;
  font-weight: 400;
  color: #8a909a;
  background: transparent;
  box-shadow: none;
}
.perf-tabs__item--on {
  background: #ffffff;
  color: #2f6ee8;
  font-weight: 500;
  box-shadow: 0 2rpx 6rpx rgba(20, 30, 50, 0.08);
}
.perf-rank-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  margin-top: 20rpx;
}
.perf-rank,
.perf-rank--open {
  margin-bottom: 0;
  border: none;
  border-radius: 24rpx;
  background: #ffffff;
  box-shadow: none;
  overflow: hidden;
}
.perf-tile.perf-rank__head {
  width: 100%;
  box-sizing: border-box;
  min-height: 0;
  margin-bottom: 0;
  padding: $smallPadding;
  border: none;
  border-radius: 0;
  background: transparent;
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.perf-rank--open .perf-tile.perf-rank__head {
  background: transparent;
}
.perf-rank__no {
  width: 24rpx;
  flex-shrink: 0;
  text-align: center;
  font-size: 22rpx;
  line-height: 32rpx;
  font-weight: 400;
  color: #a2a8b0;
}
.perf-rank:first-child .perf-rank__no {
  color: #2f6ee8;
  font-weight: 500;
}
.avatar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: #e9f1ff;
  border-radius: 18rpx;
}
.avatar--32 {
  width: 64rpx;
  height: 64rpx;
}
.avatar__img {
  width: 100%;
  height: 100%;
  display: block;
}
.avatar__initial {
  font-size: 26rpx;
  line-height: 36rpx;
  font-weight: 500;
  color: #2f6ee8;
}
.perf-rank__main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2rpx;
}
.perf-rank__name-row {
  display: flex;
  align-items: center;
  gap: 8rpx;
  min-width: 0;
}
.perf-rank__name {
  font-size: 27rpx;
  line-height: 38rpx;
  font-weight: 500;
  color: #18191c;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.perf-badge {
  flex-shrink: 0;
  padding: $smallPadding;
  border-radius: 999rpx;
  background: #eef8f2;
  color: #2e9e6b;
  font-size: 18rpx;
  line-height: 26rpx;
  font-weight: 500;
}
.perf-rank__detail {
  font-size: 22rpx;
  line-height: 32rpx;
  color: #8a909a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-variant-numeric: tabular-nums;
}
.perf-rank__score {
  display: flex;
  align-items: baseline;
  justify-content: flex-end;
  gap: 4rpx;
  min-width: auto;
  flex-shrink: 0;
}
.perf-rank__big {
  font-size: 38rpx;
  line-height: 48rpx;
  font-weight: 500;
  letter-spacing: -0.4rpx;
  color: #18191c;
  font-variant-numeric: tabular-nums;
}
.perf-rank__unit {
  margin-left: 0;
  font-size: 21rpx;
  line-height: 30rpx;
  color: #8a909a;
}
.perf-rank__chev {
  width: 20rpx;
  flex-shrink: 0;
  text-align: right;
  font-size: 22rpx;
  line-height: 30rpx;
  color: #bfc4cc;
}
.perf-inline {
  padding: $smallPadding;
  background: #ffffff;
}
.perf-inline__chart {
  padding: $smallPadding;
  border-radius: 16rpx;
  background: #f7f8fa;
}
.perf-inline__meta,
.perf-inline__latest,
.perf-inline__link {
  font-size: 22rpx;
}

/* ---------- 训练战报 ---------- */
.report-poster {
  position: relative;
  overflow: hidden;
  margin-top: 24rpx;
  padding: $commonPadding;
  border-radius: 28rpx;
  border: none;
  background: #ffffff;
}
.report-poster::after {
  display: none;
}
.report-poster__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}
.report-poster__kicker {
  font-size: 17rpx;
  line-height: 24rpx;
  font-weight: 500;
  letter-spacing: 2.4rpx;
  color: #2f6ee8;
}
.report-poster__badge {
  padding: $smallPadding;
  border-radius: 999rpx;
  background: #eaf1ff;
  color: #2f6ee8;
  font-size: 20rpx;
  line-height: 32rpx;
  font-weight: 400;
  white-space: nowrap;
}
.report-poster__title {
  display: block;
  margin-top: 12rpx;
  font-size: 30rpx;
  line-height: 42rpx;
  font-weight: 500;
  color: #18191c;
}
.report-poster__headline {
  display: block;
  margin-top: 4rpx;
  font-size: 22rpx;
  line-height: 32rpx;
  color: #8a909a;
}
.report-poster__hero {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0;
  margin-top: 20rpx;
}
.report-poster__volume {
  font-size: 72rpx;
  line-height: 84rpx;
  font-weight: 500;
  letter-spacing: -2rpx;
  color: #18191c;
  font-variant-numeric: tabular-nums;
}
.report-poster__unit {
  margin-left: 10rpx;
  font-size: 23rpx;
  line-height: 32rpx;
  color: #8a909a;
}
.report-poster__stats {
  display: flex;
  align-items: stretch;
  gap: 0;
  margin-top: 20rpx;
  padding-top: $smallPadding;
  border-top: 1px solid rgba(24, 25, 28, 0.06);
}
.report-poster__stat {
  flex: 1;
  min-width: 0;
  padding: 0 0 0 $smallPadding;
  border-radius: 0;
  border-left: 1px solid rgba(24, 25, 28, 0.06);
  background: transparent;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
.report-poster__stat:first-child {
  padding-left: 0;
  border-left: none;
}
.report-poster__stat-value {
  font-size: 34rpx;
  line-height: 44rpx;
  font-weight: 500;
  letter-spacing: -0.4rpx;
  color: #18191c;
  font-variant-numeric: tabular-nums;
}
.report-poster__stat-label {
  margin-top: 2rpx;
  font-size: 20rpx;
  line-height: 28rpx;
  color: #a2a8b0;
}
.report-poster__highlights {
  display: flex;
  gap: 0;
  margin-top: 20rpx;
  padding-top: $smallPadding;
  border-top: 1px solid rgba(24, 25, 28, 0.06);
}
.report-poster__highlight {
  flex: 1;
  min-width: 0;
  padding: 0;
  border-radius: 0;
  background: transparent;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}
.report-poster__highlight + .report-poster__highlight {
  padding-left: $smallPadding;
  border-left: 1px solid rgba(24, 25, 28, 0.06);
}
.report-poster__highlight-cap {
  font-size: 20rpx;
  line-height: 28rpx;
  color: #a2a8b0;
}
.report-poster__highlight-value {
  font-size: 23rpx;
  line-height: 34rpx;
  font-weight: 500;
  color: #3b3e44;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.report-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 22rpx;
}
.report-actions__hint {
  font-size: 21rpx;
  line-height: 32rpx;
  color: #a2a8b0;
}
.report-actions__btn {
  padding: 0 $commonPadding;
  border-radius: 999rpx;
  background: #3478f6;
  color: #ffffff;
  font-size: 24rpx;
  line-height: 60rpx;
  font-weight: 500;
  white-space: nowrap;
  box-shadow: none;
}
.stats-footnote {
  margin-top: 2rpx;
  padding: $smallPadding;
  text-align: center;
  font-size: 21rpx;
  line-height: 32rpx;
  color: #a2a8b0;
}

/* ---------- 字号整体收紧：层级保留，尺寸更克制 ---------- */
.scope-tab__text {
  font-size: 30rpx;
  line-height: 42rpx;
}
.segmented__item {
  min-width: 54rpx;
  height: 46rpx;
  line-height: 46rpx;
  padding: 0 $smallPadding;
  font-size: 22rpx;
}
.nav-title {
  font-size: 32rpx;
  line-height: 44rpx;
  letter-spacing: 0.2rpx;
}
.nav-range {
  font-size: 21rpx;
  line-height: 30rpx;
}
.nav-offset {
  font-size: 20rpx;
  line-height: 28rpx;
}
.card-title {
  font-size: 32rpx;
  line-height: 44rpx;
  letter-spacing: 0;
}
.card-sub {
  font-size: 22rpx;
  line-height: 32rpx;
}
.collapse-btn,
.overview-card .collapse-btn {
  font-size: 21rpx;
  line-height: 32rpx;
}
.collapse-btn__caret {
  font-size: 20rpx;
}
.eyebrow {
  font-size: 22rpx;
  line-height: 32rpx;
}
.review-title {
  display: block;
  margin-top: 10rpx;
  font-size: 36rpx;
  line-height: 50rpx;
  letter-spacing: -0.2rpx;
}
.review-sub {
  font-size: 22rpx;
  line-height: 32rpx;
}
.overview-card .compare-toolbar .dropdown-trigger {
  font-size: 24rpx;
  line-height: 34rpx;
}
.overview-card .compare-toolbar .dropdown-trigger--baseline {
  font-size: 22rpx;
  line-height: 34rpx;
}
.avg-value {
  font-size: 60rpx;
  line-height: 70rpx;
  letter-spacing: -1.2rpx;
}
.avg-unit {
  font-size: 24rpx;
  line-height: 34rpx;
}
.compare-foot.hero-foot,
.hero-base,
.compare-foot__label,
.compare-foot__verdict {
  font-size: 22rpx;
  line-height: 32rpx;
}
.summary-label,
.summary-card--on .summary-label {
  font-size: 22rpx;
  line-height: 32rpx;
}
.summary-icon {
  font-size: 30rpx;
  line-height: 34rpx;
}
.summary-value-row {
  min-height: 54rpx;
}
.summary-value {
  font-size: 42rpx;
  line-height: 52rpx;
  letter-spacing: -0.8rpx;
}
.summary-unit {
  font-size: 20rpx;
  line-height: 28rpx;
}
.comparison-line,
.cmp-cap,
.cmp-val {
  font-size: 20rpx;
  line-height: 30rpx;
}
.summary-card__trend-tag {
  margin-top: 8rpx;
  font-size: 19rpx;
  line-height: 28rpx;
}
.trend-mini-btn,
.trend-mini-btn--on,
.trend-card .dropdown-trigger,
.trend-foot .dropdown-trigger {
  font-size: 21rpx;
  line-height: 32rpx;
}
.trend-read__label {
  font-size: 21rpx;
  line-height: 30rpx;
}
.trend-eye {
  font-size: 19rpx;
  line-height: 28rpx;
}
.trend-read__value {
  font-size: 40rpx;
  line-height: 50rpx;
  letter-spacing: -0.6rpx;
}
.trend-read__value--avg {
  font-size: 25rpx;
  line-height: 36rpx;
}
.trend-read__unit {
  font-size: 20rpx;
  line-height: 28rpx;
}
.trend-read__off-text {
  font-size: 20rpx;
  line-height: 32rpx;
}
.trend-brush-tip {
  font-size: 20rpx;
  line-height: 28rpx;
}
.trend-tooltip__date {
  font-size: 20rpx;
  line-height: 28rpx;
}
.trend-tooltip__row {
  font-size: 19rpx;
  line-height: 28rpx;
}
.trend-tooltip__link {
  font-size: 19rpx;
  line-height: 28rpx;
}
.trend-axis {
  font-size: 20rpx;
  line-height: 28rpx;
}
.trend-compare,
.trend-compare__cap,
.trend-compare__body {
  font-size: 21rpx;
  line-height: 32rpx;
}
.role-seg__item {
  height: 38rpx;
  line-height: 38rpx;
  padding: 0 $smallPadding;
  font-size: 20rpx;
}
.body-labels,
.body-labels__item {
  font-size: 21rpx;
  line-height: 30rpx;
}
.legend__text {
  font-size: 20rpx;
  line-height: 28rpx;
}
.body-missing,
.body-missing__link {
  font-size: 21rpx;
  line-height: 32rpx;
}
.breakdown__title {
  font-size: 25rpx;
  line-height: 36rpx;
}
.family-card__name,
.family-card--three .family-card__name {
  font-size: 23rpx;
  line-height: 34rpx;
}
.family-card:not(.family-card--three) .family-card__name {
  font-size: 22rpx;
  line-height: 32rpx;
}
.family-card__state,
.family-card--three .family-card__state,
.family-card:not(.family-card--three) .family-card__state {
  font-size: 20rpx;
  line-height: 28rpx;
}
.heat-month,
.heat-weekday {
  font-size: 18rpx;
  line-height: 26rpx;
}
.heat-legend__text {
  font-size: 19rpx;
  line-height: 26rpx;
}
.heat-detail__date {
  font-size: 21rpx;
  line-height: 32rpx;
}
.heat-detail__title,
.heat-detail__empty,
.heat-detail__link {
  font-size: 21rpx;
  line-height: 32rpx;
}
.balance-summary__pct {
  font-size: 24rpx;
  line-height: 30rpx;
}
.balance-summary__cap {
  font-size: 15rpx;
  line-height: 20rpx;
}
.balance-summary__line {
  font-size: 21rpx;
  line-height: 32rpx;
}
.balance-row__name {
  font-size: 24rpx;
  line-height: 34rpx;
}
.balance-row__meta {
  font-size: 21rpx;
  line-height: 30rpx;
}
.balance-row__chev {
  font-size: 20rpx;
  line-height: 28rpx;
}
.balance-detail__title {
  font-size: 21rpx;
  line-height: 30rpx;
}
.perf-action {
  font-size: 21rpx;
  line-height: 32rpx;
}
.perf-tabs__item {
  height: 52rpx;
  line-height: 52rpx;
  font-size: 22rpx;
}
.perf-rank__no {
  font-size: 21rpx;
  line-height: 30rpx;
}
.avatar__initial {
  font-size: 24rpx;
  line-height: 34rpx;
}
.perf-rank__name {
  font-size: 25rpx;
  line-height: 36rpx;
}
.perf-rank__detail {
  font-size: 21rpx;
  line-height: 30rpx;
}
.perf-badge {
  padding: $smallPadding;
  font-size: 17rpx;
  line-height: 24rpx;
}
.perf-rank__big {
  font-size: 34rpx;
  line-height: 44rpx;
}
.perf-rank__unit {
  font-size: 20rpx;
  line-height: 28rpx;
}
.perf-rank__chev {
  font-size: 20rpx;
  line-height: 28rpx;
}
.report-poster__kicker {
  font-size: 16rpx;
  line-height: 22rpx;
  letter-spacing: 2rpx;
}
.report-poster__badge {
  font-size: 19rpx;
  line-height: 30rpx;
}
.report-poster__title {
  font-size: 28rpx;
  line-height: 40rpx;
}
.report-poster__headline {
  font-size: 21rpx;
  line-height: 30rpx;
}
.report-poster__volume {
  font-size: 58rpx;
  line-height: 70rpx;
  letter-spacing: -1.2rpx;
}
.report-poster__unit {
  font-size: 21rpx;
  line-height: 30rpx;
}
.report-poster__stat-value {
  font-size: 30rpx;
  line-height: 40rpx;
}
.report-poster__stat-label {
  font-size: 19rpx;
  line-height: 26rpx;
}
.report-poster__highlight-cap {
  font-size: 19rpx;
  line-height: 26rpx;
}
.report-poster__highlight-value {
  font-size: 21rpx;
  line-height: 32rpx;
}
.report-actions__hint {
  font-size: 20rpx;
  line-height: 30rpx;
}
.report-actions__btn {
  font-size: 22rpx;
  line-height: 58rpx;
}
.stats-footnote {
  font-size: 20rpx;
  line-height: 30rpx;
}

</style>
