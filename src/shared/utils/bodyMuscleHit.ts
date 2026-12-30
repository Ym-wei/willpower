import { BODY_PATHS } from '@/shared/constant/bodyMusclePaths'

/**
 * App 端人体图使用 v-html 渲染 SVG（renderjs 的 change 绑定在 App 运行时会导致页面卡死）。
 * 点击人体时拿不到内部 <path> 事件目标，这里按 SVG 路径做几何命中，返回肌群区域 key。
 */

type Point = [number, number]

interface HitPoly {
  pts: Point[]
  minX: number
  minY: number
  maxX: number
  maxY: number
}

interface HitPath {
  region: string
  polys: HitPoly[]
}

interface FigureRect {
  left: number
  top: number
  width: number
  height: number
}

const NON_CLICKABLE = new Set(['Border', 'st0', 'unpainted', 'default'])
const VIEW_BOXES = [
  { x: 133, y: 0, width: 366, height: 702 },
  { x: 745, y: 0, width: 366, height: 702 },
]
const CURVE_STEPS = 8

let cachedPaths: HitPath[] | null = null

const pushPoly = (polys: Point[][], cur: Point[]) => {
  if (cur.length >= 2) polys.push(cur)
}

const flattenPath = (d: string): HitPoly[] => {
  const tokens = d.match(/[A-Za-z]|[+-]?(?:\d*\.\d+|\d+\.?)(?:[eE][+-]?\d+)?/g) || []
  let i = 0
  let cmd = ''
  let lastCmd = ''
  let cx = 0
  let cy = 0
  let sx = 0
  let sy = 0
  let lastCtrlX = 0
  let lastCtrlY = 0
  const polys: Point[][] = []
  let cur: Point[] = []

  const num = () => Number(tokens[i++])

  const ensureSubpath = () => {
    if (!cur.length) cur = [[cx, cy]]
  }

  const addCubic = (x1: number, y1: number, x2: number, y2: number, x: number, y: number) => {
    ensureSubpath()
    for (let k = 1; k <= CURVE_STEPS; k++) {
      const t = k / CURVE_STEPS
      const mt = 1 - t
      const px = mt * mt * mt * cx + 3 * mt * mt * t * x1 + 3 * mt * t * t * x2 + t * t * t * x
      const py = mt * mt * mt * cy + 3 * mt * mt * t * y1 + 3 * mt * t * t * y2 + t * t * t * y
      cur.push([px, py])
    }
    cx = x
    cy = y
  }

  while (i < tokens.length) {
    const tk = tokens[i]
    if (/^[A-Za-z]$/.test(tk)) {
      cmd = tk
      i++
    } else if (cmd === 'M') {
      cmd = 'L'
    } else if (cmd === 'm') {
      cmd = 'l'
    }

    if (cmd === 'M' || cmd === 'm') {
      let x = num()
      let y = num()
      if (cmd === 'm') {
        x += cx
        y += cy
      }
      pushPoly(polys, cur)
      cur = [[x, y]]
      cx = x
      cy = y
      sx = x
      sy = y
    } else if (cmd === 'L' || cmd === 'l') {
      let x = num()
      let y = num()
      if (cmd === 'l') {
        x += cx
        y += cy
      }
      ensureSubpath()
      cur.push([x, y])
      cx = x
      cy = y
    } else if (cmd === 'H' || cmd === 'h') {
      let x = num()
      if (cmd === 'h') x += cx
      ensureSubpath()
      cur.push([x, cy])
      cx = x
    } else if (cmd === 'V' || cmd === 'v') {
      let y = num()
      if (cmd === 'v') y += cy
      ensureSubpath()
      cur.push([cx, y])
      cy = y
    } else if (cmd === 'C' || cmd === 'c') {
      let x1 = num()
      let y1 = num()
      let x2 = num()
      let y2 = num()
      let x = num()
      let y = num()
      if (cmd === 'c') {
        x1 += cx
        y1 += cy
        x2 += cx
        y2 += cy
        x += cx
        y += cy
      }
      addCubic(x1, y1, x2, y2, x, y)
      lastCtrlX = x2
      lastCtrlY = y2
    } else if (cmd === 'S' || cmd === 's') {
      let x2 = num()
      let y2 = num()
      let x = num()
      let y = num()
      if (cmd === 's') {
        x2 += cx
        y2 += cy
        x += cx
        y += cy
      }
      const smooth = lastCmd === 'C' || lastCmd === 'c' || lastCmd === 'S' || lastCmd === 's'
      const x1 = smooth ? 2 * cx - lastCtrlX : cx
      const y1 = smooth ? 2 * cy - lastCtrlY : cy
      addCubic(x1, y1, x2, y2, x, y)
      lastCtrlX = x2
      lastCtrlY = y2
    } else if (cmd === 'Q' || cmd === 'q') {
      let x1 = num()
      let y1 = num()
      let x = num()
      let y = num()
      if (cmd === 'q') {
        x1 += cx
        y1 += cy
        x += cx
        y += cy
      }
      ensureSubpath()
      for (let k = 1; k <= CURVE_STEPS; k++) {
        const t = k / CURVE_STEPS
        const mt = 1 - t
        cur.push([
          mt * mt * cx + 2 * mt * t * x1 + t * t * x,
          mt * mt * cy + 2 * mt * t * y1 + t * t * y,
        ])
      }
      cx = x
      cy = y
      lastCtrlX = x1
      lastCtrlY = y1
    } else if (cmd === 'T' || cmd === 't') {
      let x = num()
      let y = num()
      if (cmd === 't') {
        x += cx
        y += cy
      }
      ensureSubpath()
      cur.push([x, y])
      cx = x
      cy = y
      lastCtrlX = x
      lastCtrlY = y
    } else if (cmd === 'Z' || cmd === 'z') {
      pushPoly(polys, cur)
      cur = []
      cx = sx
      cy = sy
    }
    lastCmd = cmd
  }
  pushPoly(polys, cur)

  const hits: HitPoly[] = []
  for (const pts of polys) {
    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity
    for (const [x, y] of pts) {
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }
    hits.push({ pts, minX, minY, maxX, maxY })
  }
  return hits
}

const getHitPaths = (): HitPath[] => {
  if (cachedPaths) return cachedPaths
  cachedPaths = BODY_PATHS.male
    .filter(([region]) => !NON_CLICKABLE.has(region))
    .map(([region, d]) => ({ region, polys: flattenPath(d) }))
  return cachedPaths
}

const pointInPoly = (x: number, y: number, poly: HitPoly): boolean => {
  if (x < poly.minX || x > poly.maxX || y < poly.minY || y > poly.maxY) return false
  const pts = poly.pts
  let inside = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0]
    const yi = pts[i][1]
    const xj = pts[j][0]
    const yj = pts[j][1]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside
    }
  }
  return inside
}

/**
 * 将页面点击坐标换算到人体 SVG 的 viewBox 坐标并命中肌群。
 * @param clientX 点击点 x（与页面 selector rect 同一坐标系）
 * @param clientY 点击点 y
 * @param rect `.body-figure` 的 boundingClientRect
 */
export const hitTestBodyFigure = (clientX: number, clientY: number, rect: FigureRect): string => {
  if (!rect || !rect.width || !rect.height) return ''
  const rx = clientX - rect.left
  const ry = clientY - rect.top
  if (rx < 0 || ry < 0 || rx > rect.width || ry > rect.height) return ''

  const halfIndex = rx < rect.width / 2 ? 0 : 1
  const slotWidth = rect.width / 2
  const localX = rx - halfIndex * slotWidth
  const vb = VIEW_BOXES[halfIndex]
  const scale = Math.min(slotWidth / vb.width, rect.height / vb.height)
  if (!scale) return ''
  const drawWidth = vb.width * scale
  const drawHeight = vb.height * scale
  const offsetX = (slotWidth - drawWidth) / 2
  const offsetY = (rect.height - drawHeight) / 2
  const vx = vb.x + (localX - offsetX) / scale
  const vy = vb.y + (ry - offsetY) / scale

  const paths = getHitPaths()
  // 后绘制的路径覆盖在先绘制的上面，命中时从后往前查
  for (let p = paths.length - 1; p >= 0; p--) {
    const path = paths[p]
    for (let k = 0; k < path.polys.length; k++) {
      if (pointInPoly(vx, vy, path.polys[k])) return path.region
    }
  }
  return ''
}