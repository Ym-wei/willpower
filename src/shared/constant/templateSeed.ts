/**
 * 训记个人训练模板种子（自动生成，请勿手改）
 * 来源：Xunji.db templates 表（13 条）+ folders 表（2 个文件夹）。
 * 生成脚本：%TEMP%/xunji/gen-template-seed.js
 */

export interface TemplateSetSeed {
  /** 重量（有氧类为距离，单位见 unit） */
  weight: number
  /** 次数 */
  reps: number
  unit: string
  /** 计时组秒数 */
  time?: number
  /** 组类型，如「热」表示热身组，「递」表示递减组 */
  setType?: string
  /** RPE 用力程度，如 8 / 8.5 */
  rpe?: string
}

export interface TemplateMovementSeed {
  /** 训记官方动作 key；自建动作可能是数字 id 字符串 */
  key: string
  name: string
  /** 是否有氧/计时类 */
  cardio?: boolean
  exetype?: string
  /** 该动作组间休息秒数 */
  restTime?: number
  singleSide?: boolean
  /** 动作备注 */
  note?: string
  sets: TemplateSetSeed[]
}

export interface WorkoutTemplateSeed {
  id: string
  name: string
  color: string
  /** 所属文件夹 id，空串表示未分组 */
  folderId: string
  folderName: string
  order: number
  version: number
  movements: TemplateMovementSeed[]
}

export const TEMPLATE_SEED: WorkoutTemplateSeed[] = [
  {
    id: '1724834906516',
    name: '2.背',
    color: '#96ace2',
    folderId: '',
    folderName: '',
    order: 1,
    version: 16,
    movements: [
      {
        key: 'barbellrow',
        name: '杠铃划船',
        sets: [
          {
            weight: 28,
            reps: 24,
            unit: 'kg',
          },
          {
            weight: 28,
            reps: 24,
            unit: 'kg',
          },
          {
            weight: 28,
            reps: 24,
            unit: 'kg',
          },
          {
            weight: 28,
            reps: 24,
            unit: 'kg',
          },
          {
            weight: 28,
            reps: 24,
            unit: 'kg',
          },
          {
            weight: 28,
            reps: 24,
            unit: 'kg',
          },
          {
            weight: 28,
            reps: 24,
            unit: 'kg',
          },
        ],
      },
      {
        key: 'pulldown',
        name: '宽距下拉',
        sets: [
          {
            weight: 55,
            reps: 24,
            unit: 'kg',
          },
          {
            weight: 55,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 55,
            reps: 15,
            unit: 'kg',
          },
          {
            weight: 55,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 55,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 55,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 55,
            reps: 15,
            unit: 'kg',
          },
          {
            weight: 55,
            reps: 12,
            unit: 'kg',
          },
        ],
      },
      {
        key: '26611201-Cable-Seated-Row-with-V-bar_Back_small.mp4',
        name: 'V-bar划船',
        sets: [
          {
            weight: 25,
            reps: 15,
            unit: 'kg',
          },
          {
            weight: 25,
            reps: 15,
            unit: 'kg',
          },
          {
            weight: 25,
            reps: 15,
            unit: 'kg',
          },
          {
            weight: 25,
            reps: 15,
            unit: 'kg',
          },
          {
            weight: 25,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 25,
            reps: 15,
            unit: 'kg',
          },
        ],
      },
    ],
  },
  {
    id: '1724828848660',
    name: '3.肩',
    color: '#96ace2',
    folderId: '',
    folderName: '',
    order: 3,
    version: 9,
    movements: [
      {
        key: 'laderrow',
        name: '侧平举',
        sets: [
          {
            weight: 0,
            reps: 0,
            unit: 'kg',
          },
        ],
      },
      {
        key: 'shoulderpress',
        name: '哑铃推肩',
        sets: [
          {
            weight: 0,
            reps: 0,
            unit: 'kg',
          },
        ],
      },
      {
        key: 'sideladerrow',
        name: '俯身飞鸟',
        sets: [
          {
            weight: 0,
            reps: 0,
            unit: 'kg',
          },
        ],
      },
    ],
  },
  {
    id: '1724828988222',
    name: '4.腿',
    color: '#fcb3b7',
    folderId: '',
    folderName: '',
    order: 4,
    version: 12,
    movements: [
      {
        key: 'squat',
        name: '深蹲',
        sets: [
          {
            weight: 40,
            reps: 8,
            unit: 'kg',
          },
          {
            weight: 40,
            reps: 8,
            unit: 'kg',
          },
          {
            weight: 40,
            reps: 8,
            unit: 'kg',
          },
          {
            weight: 50,
            reps: 8,
            unit: 'kg',
          },
          {
            weight: 50,
            reps: 8,
            unit: 'kg',
          },
          {
            weight: 50,
            reps: 8,
            unit: 'kg',
          },
          {
            weight: 50,
            reps: 8,
            unit: 'kg',
          },
          {
            weight: 50,
            reps: 8,
            unit: 'kg',
          },
        ],
      },
      {
        key: 'dumbelllanges',
        name: '哑铃箭步蹲',
        sets: [
          {
            weight: 0,
            reps: 16,
            unit: 'kg',
          },
          {
            weight: 0,
            reps: 30,
            unit: 'kg',
          },
          {
            weight: 0,
            reps: 30,
            unit: 'kg',
          },
          {
            weight: 0,
            reps: 30,
            unit: 'kg',
          },
        ],
      },
      {
        key: 'plan-king',
        name: '平板支撑',
        sets: [
          {
            weight: 0,
            reps: 0,
            unit: 'kg',
          },
        ],
        exetype: 'record',
      },
    ],
  },
  {
    id: '1724829162129',
    name: '5.手臂',
    color: '#fdc5b2',
    folderId: '',
    folderName: '',
    order: 5,
    version: 10,
    movements: [
      {
        key: 'consontrade_curl',
        name: '集中弯举',
        sets: [
          {
            weight: 0,
            reps: 0,
            unit: 'kg',
          },
        ],
      },
      {
        key: 'dumbbellcurl',
        name: '哑铃弯举',
        sets: [
          {
            weight: 0,
            reps: 0,
            unit: 'kg',
          },
        ],
      },
      {
        key: '04471201',
        name: 'EZ杆二头弯举',
        sets: [
          {
            weight: 0,
            reps: 0,
            unit: 'kg',
          },
        ],
      },
      {
        key: 'stragthhand_pulldown',
        name: '直杆绳索下压',
        sets: [
          {
            weight: 0,
            reps: 0,
            unit: 'kg',
          },
        ],
      },
    ],
  },
  {
    id: '1724828184789',
    name: '1.胸',
    color: '#e7fca8',
    folderId: '',
    folderName: '',
    order: 99,
    version: 18,
    movements: [
      {
        key: 'benchpress',
        name: '杠铃卧推',
        sets: [
          {
            weight: 20,
            reps: 24,
            unit: 'kg',
            setType: '热',
          },
          {
            weight: 50,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 50,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 55,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 55,
            reps: 10,
            unit: 'kg',
          },
          {
            weight: 55,
            reps: 8,
            unit: 'kg',
          },
        ],
      },
      {
        key: 'upperdumbellpress',
        name: '上斜哑铃卧推',
        sets: [
          {
            weight: 20,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 20,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 20,
            reps: 9,
            unit: 'kg',
          },
          {
            weight: 20,
            reps: 6,
            unit: 'kg',
          },
          {
            weight: 15,
            reps: 8,
            unit: 'kg',
          },
          {
            weight: 15,
            reps: 12,
            unit: 'kg',
          },
        ],
      },
      {
        key: 'fly',
        name: '哑铃飞鸟',
        sets: [
          {
            weight: 0,
            reps: 0,
            unit: 'kg',
          },
        ],
      },
      {
        key: 'front_cablefly',
        name: '绳索夹胸',
        sets: [
          {
            weight: 7.5,
            reps: 17,
            unit: 'kg',
          },
          {
            weight: 7.5,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 7.5,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 7.5,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 7.5,
            reps: 12,
            unit: 'kg',
          },
        ],
        exetype: 'plus_weight',
      },
    ],
  },
  {
    id: '1731580477902',
    name: '羽毛球',
    color: '#4c8bf5',
    folderId: '1731580472501',
    folderName: '有氧',
    order: 8,
    version: 4,
    movements: [
      {
        key: '1731580508771',
        name: '羽毛球',
        sets: [
          {
            weight: 0,
            reps: 0,
            unit: 'km',
          },
        ],
        cardio: true,
        exetype: 'cardio',
      },
    ],
  },
  {
    id: '1731580524084',
    name: '户外跑',
    color: '#4c8bf5',
    folderId: '1731580472501',
    folderName: '有氧',
    order: 9,
    version: 4,
    movements: [],
  },
  {
    id: '1732540590001',
    name: '摸鱼练',
    color: '#4c8bf5',
    folderId: '1731580472501',
    folderName: '有氧',
    order: 10,
    version: 4,
    movements: [
      {
        key: 'benchpress',
        name: '杠铃卧推',
        sets: [
          {
            weight: 30,
            reps: 20,
            unit: 'kg',
            setType: '热',
          },
          {
            weight: 30,
            reps: 16,
            unit: 'kg',
            setType: '热',
          },
          {
            weight: 40,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 40,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 50,
            reps: 6,
            unit: 'kg',
          },
          {
            weight: 50,
            reps: 6,
            unit: 'kg',
          },
          {
            weight: 45,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 45,
            reps: 7,
            unit: 'kg',
          },
        ],
      },
    ],
  },
  {
    id: '1741181347071',
    name: '🚲',
    color: '#e7fca8',
    folderId: '1731580472501',
    folderName: '有氧',
    order: 13,
    version: 20,
    movements: [
      {
        key: 'bike',
        name: '动感单车（有氧）',
        sets: [
          {
            weight: 0,
            reps: 0,
            unit: 'km',
          },
        ],
        cardio: true,
        exetype: 'cardio',
      },
    ],
  },
  {
    id: '1749900345628',
    name: '2.🐻3️⃣',
    color: '#fdc5b2',
    folderId: '1749899626078',
    folderName: '新版三分',
    order: 1,
    version: 20,
    movements: [
      {
        key: 'benchpress',
        name: '杠铃卧推',
        sets: [
          {
            weight: 50,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 50,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 55,
            reps: 8,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 55,
            reps: 8,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 60,
            reps: 8,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 60,
            reps: 8,
            unit: 'kg',
            time: 60,
          },
        ],
      },
      {
        key: 'dumbellpress',
        name: '哑铃卧推',
        sets: [
          {
            weight: 22.5,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 22.5,
            reps: 8,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 22.5,
            reps: 6,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 20,
            reps: 8,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 20,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
        ],
      },
      {
        key: 'front_cablefly',
        name: '绳索夹胸',
        sets: [
          {
            weight: 12.5,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 12.5,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 12.5,
            reps: 8,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 12.5,
            reps: 10,
            unit: 'kg',
            time: 60,
          },
        ],
        exetype: 'plus_weight',
      },
      {
        key: 'cablepulldowntrp',
        name: '绳索臂屈伸',
        sets: [
          {
            weight: 20,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 20,
            reps: 8,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 20,
            reps: 8,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 20,
            reps: 8,
            unit: 'kg',
            time: 60,
          },
        ],
      },
      {
        key: 'stragthhand_pulldown',
        name: '直杆绳索下压',
        sets: [
          {
            weight: 35,
            reps: 10,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 35,
            reps: 10,
            unit: 'kg',
          },
          {
            weight: 35,
            reps: 8,
            unit: 'kg',
          },
          {
            weight: 35,
            reps: 8,
            unit: 'kg',
          },
        ],
      },
    ],
  },
  {
    id: '1749900694117',
    name: '4.🦵3️⃣',
    color: '#cbb1f0',
    folderId: '1749899626078',
    folderName: '新版三分',
    order: 2,
    version: 14,
    movements: [
      {
        key: 'smithsquat',
        name: '史密斯机深蹲',
        sets: [
          {
            weight: 40,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 45,
            reps: 8,
            unit: 'kg',
          },
          {
            weight: 50,
            reps: 8,
            unit: 'kg',
          },
          {
            weight: 50,
            reps: 8,
            unit: 'kg',
          },
          {
            weight: 50,
            reps: 8,
            unit: 'kg',
          },
          {
            weight: 50,
            reps: 8,
            unit: 'kg',
          },
          {
            weight: 50,
            reps: 8,
            unit: 'kg',
          },
          {
            weight: 50,
            reps: 8,
            unit: 'kg',
          },
        ],
      },
      {
        key: 'cablepulldowntrp',
        name: '绳索臂屈伸',
        sets: [
          {
            weight: 22.5,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 22.5,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 22.5,
            reps: 10,
            unit: 'kg',
          },
          {
            weight: 22.5,
            reps: 620,
            unit: 'kg',
          },
          {
            weight: 22.5,
            reps: 12,
            unit: 'kg',
          },
        ],
      },
      {
        key: 'stragthhand_pulldown',
        name: '直杆绳索下压',
        sets: [
          {
            weight: 35,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 35,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 35,
            reps: 10,
            unit: 'kg',
          },
          {
            weight: 35,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 35,
            reps: 8,
            unit: 'kg',
          },
        ],
      },
    ],
  },
  {
    id: '1769265876041',
    name: '3.肩',
    color: '#96ace2',
    folderId: '1749899626078',
    folderName: '新版三分',
    order: 3,
    version: 6,
    movements: [
      {
        key: 'shoulderpress',
        name: '哑铃推肩',
        sets: [
          {
            weight: 15,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 15,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 15,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 15,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 15,
            reps: 12,
            unit: 'kg',
          },
        ],
      },
      {
        key: 'Dumbbell-Standing-Bent-Arm-Lateral-raise-_Shoulders',
        name: '半俯身侧平举',
        sets: [
          {
            weight: 5,
            reps: 16,
            unit: 'kg',
          },
          {
            weight: 5,
            reps: 16,
            unit: 'kg',
          },
          {
            weight: 5,
            reps: 16,
            unit: 'kg',
          },
          {
            weight: 5,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 5,
            reps: 16,
            unit: 'kg',
          },
        ],
      },
      {
        key: 'sideladerrow',
        name: '俯身飞鸟',
        sets: [
          {
            weight: 5,
            reps: 16,
            unit: 'kg',
          },
          {
            weight: 5,
            reps: 16,
            unit: 'kg',
          },
          {
            weight: 5,
            reps: 16,
            unit: 'kg',
          },
          {
            weight: 5,
            reps: 16,
            unit: 'kg',
          },
        ],
      },
      {
        key: 'face-pullingg',
        name: '面拉',
        sets: [
          {
            weight: 20,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 20,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 20,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 20,
            reps: 12,
            unit: 'kg',
          },
          {
            weight: 20,
            reps: 12,
            unit: 'kg',
          },
        ],
      },
    ],
  },
  {
    id: '1749899648168',
    name: '1.🎒2️⃣',
    color: '#a4ebeb',
    folderId: '1749899626078',
    folderName: '新版三分',
    order: 99,
    version: 13,
    movements: [
      {
        key: 'pulldown',
        name: '宽距下拉',
        sets: [
          {
            weight: 55,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 60,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 62.5,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 62.5,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 62.5,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 60,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
        ],
        restTime: 60,
      },
      {
        key: '26611201-Cable-Seated-Row-with-V-bar_Back_small.mp4',
        name: 'V-bar划船',
        sets: [
          {
            weight: 35,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 40,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 40,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 40,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 40,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 40,
            reps: 12,
            unit: 'kg',
            time: 60,
          },
        ],
      },
      {
        key: 'barbellrow',
        name: '杠铃划船',
        sets: [
          {
            weight: 40,
            reps: 16,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 40,
            reps: 16,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 40,
            reps: 16,
            unit: 'kg',
            time: 60,
          },
          {
            weight: 40,
            reps: 14,
            unit: 'kg',
            time: 60,
          },
        ],
      },
      {
        key: 'barbellcrul',
        name: '杠铃弯举',
        sets: [
          {
            weight: 27,
            reps: 8,
            unit: 'kg',
          },
          {
            weight: 27,
            reps: 8,
            unit: 'kg',
          },
          {
            weight: 27,
            reps: 8,
            unit: 'kg',
          },
        ],
      },
      {
        key: 'dumbbellcurl',
        name: '哑铃弯举',
        sets: [
          {
            weight: 10,
            reps: 24,
            unit: 'kg',
          },
          {
            weight: 10,
            reps: 24,
            unit: 'kg',
          },
          {
            weight: 10,
            reps: 24,
            unit: 'kg',
          },
          {
            weight: 10,
            reps: 16,
            unit: 'kg',
          },
        ],
      },
    ],
  },
]
