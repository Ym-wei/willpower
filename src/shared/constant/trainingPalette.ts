/**
 * 模板与训练记录共用的 48 色调色板
 * 色值参考千通彩色库 RAL 劳尔经典色（K7/K5）：https://www.qtccolor.com/secaiku/dir/7
 * 屏幕显示为模拟色，实际以实物色卡为准；页面内按色系排列，方便选色。
 */
export interface TrainingPaletteColor {
  /** 在 App 中使用的十六进制颜色 */
  value: string
  /** 对应 RAL 色号 */
  code: string
  /** 中文颜色名 */
  name: string
}

export const TRAINING_COLOR_PALETTE: TrainingPaletteColor[] = [
  { value: '#CDBA88', code: 'RAL 1000', name: '绿米色' },
  { value: '#E3D9C6', code: 'RAL 1013', name: '牡蛎白' },
  { value: '#E6D2B5', code: 'RAL 1015', name: '浅象牙色' },
  { value: '#F1DD38', code: 'RAL 1016', name: '硫磺色' },
  { value: '#F6A950', code: 'RAL 1017', name: '橘黄色' },
  { value: '#FACA30', code: 'RAL 1018', name: '锌黄色' },
  { value: '#F67828', code: 'RAL 2003', name: '粉彩橙' },
  { value: '#ED6B21', code: 'RAL 2008', name: '亮红橙' },
  { value: '#D5654D', code: 'RAL 2012', name: '鲑鱼橙' },
  { value: '#FC5500', code: 'RAL 2017', name: '橙' },
  { value: '#C6846D', code: 'RAL 3012', name: '米红色' },
  { value: '#CB7375', code: 'RAL 3014', name: '古旧粉' },
  { value: '#D8A0A6', code: 'RAL 3015', name: '淡粉色' },
  { value: '#CB555D', code: 'RAL 3017', name: '玫瑰色' },
  { value: '#C73F4A', code: 'RAL 3018', name: '草莓红' },
  { value: '#AB273C', code: 'RAL 3027', name: '树莓红' },
  { value: '#CC2C24', code: 'RAL 3028', name: '纯红色' },
  { value: '#C4618C', code: 'RAL 4003', name: '石南紫' },
  { value: '#76689A', code: 'RAL 4005', name: '蓝丁香紫' },
  { value: '#903373', code: 'RAL 4006', name: '交通紫' },
  { value: '#BC4077', code: 'RAL 4010', name: '电信紫' },
  { value: '#00387B', code: 'RAL 5002', name: '群青蓝' },
  { value: '#376B8C', code: 'RAL 5007', name: '亮蓝色' },
  { value: '#0089B6', code: 'RAL 5012', name: '淡蓝色' },
  { value: '#637D96', code: 'RAL 5014', name: '鸽蓝色' },
  { value: '#007CB0', code: 'RAL 5015', name: '天空蓝' },
  { value: '#058B8C', code: 'RAL 5018', name: '绿松石蓝' },
  { value: '#6093AC', code: 'RAL 5024', name: '粉彩蓝' },
  { value: '#366735', code: 'RAL 6001', name: '翠绿色' },
  { value: '#587F40', code: 'RAL 6017', name: '五月绿' },
  { value: '#61993B', code: 'RAL 6018', name: '黄绿色' },
  { value: '#B9CEAC', code: 'RAL 6019', name: '粉彩绿' },
  { value: '#008351', code: 'RAL 6024', name: '交通绿' },
  { value: '#7EBAB5', code: 'RAL 6027', name: '淡绿色' },
  { value: '#B2C43E', code: 'RAL 6039', name: '纤维绿色' },
  { value: '#9D622B', code: 'RAL 8001', name: '赭石棕' },
  { value: '#8D4931', code: 'RAL 8004', name: '铜棕色' },
  { value: '#66332B', code: 'RAL 8012', name: '红棕色' },
  { value: '#A45729', code: 'RAL 8023', name: '橙棕色' },
  { value: '#F1F0EA', code: 'RAL 9016', name: '交通白' },
  { value: '#E9E0D2', code: 'RAL 9001', name: '奶油色' },
  { value: '#C5C7C4', code: 'RAL 7035', name: '淡灰色' },
  { value: '#B5B0A1', code: 'RAL 7032', name: '卵石灰' },
  { value: '#8C969D', code: 'RAL 7001', name: '银灰色' },
  { value: '#808076', code: 'RAL 7023', name: '混凝土灰' },
  { value: '#52595D', code: 'RAL 7011', name: '铁灰色' },
  { value: '#383E42', code: 'RAL 7016', name: '煤灰色' },
  { value: '#0E0E10', code: 'RAL 9005', name: '墨黑色' },
]
