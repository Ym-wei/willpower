/**
 * 官方动作素材映射（自动生成，请勿手动编辑）
 * 来源：训记 RN Bundle 动作模块 + 官方素材 CDN + APK hash 精确匹配。
 * 生成脚本：%TEMP%/xunji/gen-official-media.js
 */

export interface OfficialMediaItem {
  /** 官方演示视频，可能是 xunjipro 相对资源补全后的地址，也可能是绝对 CDN 地址 */
  mp4?: string
  /** 官方 CDN 可直接访问的 gif（仅包含已探测 200/206 的地址） */
  gif?: string
  /** 当目录 key 是未入库变体时，承接素材的官方 key */
  fallbackKey?: string
}

export const OFFICIAL_MEDIA: Record<string, OfficialMediaItem> = {
  benchpress: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00251201-Barbell-Bench-Press_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00251301-Barbell-Bench-Press_Chest_180.gif',
    fallbackKey: undefined,
  },
  'Pause-Barbell-Bench-Press_Chest': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/Pause-Barbell-Bench-Press_Chest_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Barbell-Wide-Bench-Press': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01221201-Barbell-Wide-Bench-Press_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01221301-Barbell-Wide-Bench-Press_Chest_180.gif',
    fallbackKey: undefined,
  },
  'incline-benchpress': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00471201-Barbell-Incline-Bench-Press_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00471301-Barbell-Incline-Bench-Press_Chest_180.gif',
    fallbackKey: undefined,
  },
  'decline-bar-benchpress': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00331201-Barbell-Decline-Bench-Press_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00331301-Barbell-Decline-Bench-Press_Chest_180.gif',
    fallbackKey: undefined,
  },
  '08561201-Weighted-Svend-Press_Chest_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/08561201-Weighted-Svend-Press_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/08561301-Weighted-Svend-Press_Chest_180.gif',
    fallbackKey: undefined,
  },
  '62701201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/62701201-Barbell-Larsen-Press-(male)_Chest__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  dumbellpress: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02891201-Dumbbell-Bench-Press_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02891301-Dumbbell-Bench-Press_Chest_180.gif',
    fallbackKey: undefined,
  },
  '36681201-Dumbbell-Lying-on-Floor-Chest-Press_Chest': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/36681201-Dumbbell-Lying-on-Floor-Chest-Press_Chest_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  upperdumbellpress: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03141201-Dumbbell-Incline-Bench-Press_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03141301-Dumbbell-Incline-Bench-Press_Chest_180.gif',
    fallbackKey: undefined,
  },
  decline_dumble_press: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03011201-Dumbbell-Decline-Bench-Press_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03011301-Dumbbell-Decline-Bench-Press_Chest_180.gif',
    fallbackKey: undefined,
  },
  '17311201-Dumbbell-Close-Grip-Press_Upper-Arms': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/17311201-Dumbbell-Close-Grip-Press_Upper-Arms_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  fly: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03081201-Dumbbell-Fly_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03081301-Dumbbell-Fly_Chest-FIX_180.gif',
    fallbackKey: undefined,
  },
  '41491201-Dumbbell-Floor-Fly_Chest.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/41491201-Dumbbell-Floor-Fly_Chest_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  bench_pullover: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03751201-Dumbbell-Pullover_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03751301-Dumbbell-Pullover_Chest_180.gif',
    fallbackKey: undefined,
  },
  '02881201-Dumbbell-Around-Pullover_Chest_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02881201-Dumbbell-Around-Pullover_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02881301-Dumbbell-Around-Pullover_Chest_180.gif',
    fallbackKey: undefined,
  },
  '03161201-Dumbbell-Incline-Breeding_Chest_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03161201-Dumbbell-Incline-Breeding_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03161301-Dumbbell-Incline-Breeding_Chest_180.gif',
    fallbackKey: undefined,
  },
  '03191201-Dumbbell-Incline-Fly_Chest_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03191201-Dumbbell-Incline-Fly_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03191301-Dumbbell-Incline-Fly_Chest-FIX_180.gif',
    fallbackKey: undefined,
  },
  '03241201-Dumbbell-Incline-Palm-in-Press_Chest_': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03241201-Dumbbell-Incline-Palm-in-Press_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03241301-Dumbbell-Incline-Palm-in-Press_Chest_180.gif',
    fallbackKey: undefined,
  },
  '16241301-Dumbbell-Reverse-Bench-Press_Chest_180': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/16241201-Dumbbell-Reverse-Bench-Press_Chest__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '62751201-Dumbbell-Reverse-Press-on-Floor_Chest_': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/62751201-Dumbbell-Reverse-Press-on-Floor_Chest__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '33191201-Dumbbell-Lying-on-Floor-Hammer-Press_Chest_withnewxunji': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/33191201-Dumbbell-Lying-on-Floor-Hammer-Press_Chest_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '03241201-Dumbbell-Incline-Palm-in-Press_Chest_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03401201-Dumbbell-Lying-Hammer-Press_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/11771301-Dumbbell-Lying-Hammer-Press-(version-2)_Chest_180.gif',
    fallbackKey: undefined,
  },
  f_s_f89: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763206571546_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f163: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764200645960_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f223: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765186176696_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f225: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765254670906_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f230: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765283122740_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f295: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767083257683_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f304: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767355097533_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f406: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770368999350_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f463: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1774494926644_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_0519: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_0519_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_1298: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_1298_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_3580: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_3580_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_4845: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_4845_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_5858: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_5858_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_6274: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_6274_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_6276: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_6276_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  cablefly: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02271201-Cable-Standing-Fly_Chest_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  front_cablefly: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01881201-Cable-Middle-Fly_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01881301-Cable-Middle-Fly_Chest_180.gif',
    fallbackKey: undefined,
  },
  'Cable-Bench-Press_Chest_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01511201-Cable-Bench-Press_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01511301-Cable-Bench-Press_Chest_180.gif',
    fallbackKey: undefined,
  },
  'Cable-Incline-Fly-on-stability-ball_Chest_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01701201-Cable-Incline-Fly-(on-stability-ball)_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01701301-Cable-Incline-Fly-(on-stability-ball)_Chest_180.gif',
    fallbackKey: undefined,
  },
  '01791201-Cable-Low-Fly_Chest_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01791201-Cable-Low-Fly_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01791301-Cable-Low-Fly_Chest_180.gif',
    fallbackKey: undefined,
  },
  f_s_f316: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767396847790_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'cable-seated-upward-fly': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/30501201-Cable-Incline-Fly-female-seated-upward-v1_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  hammermachine_press: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05761201-Lever-Chest-Press-(plate-loaded)_Chest_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '26591208': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/26591208-Lever-Incline-Chest-Press_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '10411201-Lever-Lying-Chest-Press-plate-loaded_Chest_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/10411201-Lever-Lying-Chest-Press-(plate-loaded)_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/10411301-Lever-Lying-Chest-Press-(plate-loaded)_Chest_180.gif',
    fallbackKey: undefined,
  },
  '13001201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/13001201-Lever-Decline-Chest-Press_Chest__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '58431201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/58431201-Lever-Incline-Fly_Chest__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '55761201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/55761201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '57361201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/57361201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '22781201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/22781201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '22771201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/22771201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '05761201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05761201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '99651205.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/%E7%9B%B4%E7%AB%8B%E5%99%A8%E6%A2%B0%E6%8E%A8%E8%83%B8(%E7%89%88%E6%9C%AC2)-99651205_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '99651201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/99651201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '103051201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/103051201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '103061201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/103061201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '105021201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/105021201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f19: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762295142957_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  smithpress: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/07481201-Smith-Bench-Press_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/07481301-Smith-Bench-Press_Chest_180.gif',
    fallbackKey: undefined,
  },
  '07531201-Smith-Decline-Bench-Press_Chest_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/07531201-Smith-Decline-Bench-Press_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/07531301-Smith-Decline-Bench-Press_Chest_180.gif',
    fallbackKey: undefined,
  },
  '07571201-Smith-Incline-Bench-Press_Chest_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/07571201-Smith-Incline-Bench-Press_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/07571301-Smith-Incline-Bench-Press_Chest_180.gif',
    fallbackKey: undefined,
  },
  '29191201-Smith-Hex-Press_Chest_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/29191201-Smith-Hex-Press_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/29191301-Smith-Hex-Press_Chest_180.gif',
    fallbackKey: undefined,
  },
  machinepress: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05771201-Lever-Chest-Press_Chest_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'converging-machine-chest-press': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/converging-machine-chest-press-weights_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  machinefly: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05961201-Lever-Seated-Fly_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/05961301-Lever-Seated-Fly_Chest_180.gif',
    fallbackKey: undefined,
  },
  '10301301-Lever-Pec-Deck-Fly_Chest_180.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/10301201-Lever-Pec-Deck-Fly_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/10301301-Lever-Pec-Deck-Fly_Chest_180.gif',
    fallbackKey: undefined,
  },
  'Assisted-Chest-Dip-kneeling': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00091201-Assisted-Chest-Dip-(kneeling)_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00091301-Assisted-Chest-Dip-(kneeling)_Chest_180.gif',
    fallbackKey: undefined,
  },
  'assisted-chest-pressdown': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/assisted-chest-pressdown-b73f23bc_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '33441201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/33441201-Lever-Crossovers_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '93981201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/93981201-Lever-Standing-Pec-Fly_Chest__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '21951201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/21951201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '23191201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/23191201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '10291201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/10291201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '70821201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/70821201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '88511201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/88511201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f5: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762073644620_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f190: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764665094447_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f198: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764684624781_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f193: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764665841958_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f345: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768536105139_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f548: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1779078928413_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '08981301-Band-high-fly_Chest_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '09081301-Band-low-fly_Chest_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '09131301-Band-middle-fly_Chest_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '09151301-Band-push_Chest-up_Chest_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '09231301-Band-standing-incline-chest-press_Chest_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '12541301-Band-Bench-Press_Chest_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '31241301-Resistance-Band-Seated-Chest-Press_Upper-Arms_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f10: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762078325548_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f29: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762327783993_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  bardips: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02511201-Chest-Dip_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02511301-Chest-Dip_Chest_180.gif',
    fallbackKey: undefined,
  },
  bardips_weighted: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02511201-Chest-Dip_Chest_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02511301-Chest-Dip_Chest_180.gif',
    fallbackKey: undefined,
  },
  'pushup-xunji': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/06621201-Push-up-m_Chest.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/06621301-Push-up-m_Chest-FIX_180.gif',
    fallbackKey: undefined,
  },
  'dip-grip-push-up-fz': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00001_dips_push_up_small_withicon.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'dip-harder-grip-push-up-fz': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00001_dips_push_up_small_withicon.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'floor-fly-fz': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '14861301-Push-up-(With-push-up-handles)_Chest_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '18511301-Incline-Push-Press_Chest_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  'Decline-Push-Up_Chest_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00001_lower_push_up_small_withicon.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Decline-harder-Push-Up_Chest_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00001_lower_push_up_small_withicon.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '06631201-Push-Up-Medicine-Ball_Chest_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/06631201-Push-Up-Medicine-Ball_Chest_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '07251201-Single-Arm-Push-up_Chest_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/07251201-Single-Arm-Push-up_Chest_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '12731201-Clap-Push-Up_Plyometrics_Chest_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/12731201-Clap-Push-Up_Plyometrics_Chest_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f6: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762074981988_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f42: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762575351089_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f54: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762859056018_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f93: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763209428300_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f141: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763889406085_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f140: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763888660453_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f231: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765283419580_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f298: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767350063687_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f358: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769156876696_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f387: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770127097808_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f409: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770370602126_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f514: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776431358914_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f513: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776430800800_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f520: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776580441194_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f519: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776579541545_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f541: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1778545564715_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f561: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1780681650371_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f573: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1780722625540_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f129: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763695981512_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f224: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765192561536_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f262: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765799607764_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f342: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768534494799_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f340: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768532138619_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f423: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771419084091_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f425: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771471437947_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f429: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771479752823_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f450: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1772671135806_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f455: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1772681788841_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f461: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1774490394535_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  barbellrow: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00271201-Barbell-Bent-Over-Row_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00271301-Barbell-Bent-Over-Row_Back-FIX_180.gif',
    fallbackKey: undefined,
  },
  barbellrow_revseer: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01181201-Barbell-Underhand-Bent-over-Row_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01181301-Barbell-Reverse-Grip-Bent-over-Row_Back-FIX_180.gif',
    fallbackKey: undefined,
  },
  '50341201-Landmine-One-Arm-Bent-Over-Row-VERSION-2_Back': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/50341201-Landmine-One-Arm-Bent-Over-Row-(VERSION-2)_Back__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '30171201-Barbell-Pendlay-Row_Back': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/30171201-Barbell-Pendlay-Row_Back__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '00741301-Barbell-Rack-Pull_Hips_180': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00741201-Barbell-Rack-Pull_Hips__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  linedown_barbell_row: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00491201-Barbell-Incline-Row_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00491301-Barbell-Incline-Row_Back_180.gif',
    fallbackKey: undefined,
  },
  tbar_row_close: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05741201-Lever-Bent-over-Row-(plate-loaded)_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/05741301-Lever-Bent-over-Row-(plate-loaded)_Back_180.gif',
    fallbackKey: undefined,
  },
  '36541201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/36541201-Barbell-Lying-Row-on-Rack_Back__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f222: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765185928934_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f236: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765340575587_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f388: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770127869153_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '53301201-Dumbbell-Pullover-(VERSION-2)_Back_': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/53301201-Dumbbell-Pullover-(VERSION-2)_Back__4x4-grid_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  dumbellrowbench: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02921201-Dumbbell-Bent-over-Row_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02921301-Dumbbell-Bent-over-Row_back_Back_180.gif',
    fallbackKey: undefined,
  },
  standing_dumbellrowbench: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02931201-Dumbbell-Bent-Over-Row_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02931301-Dumbbell-Bent-Over-Row_Back-FIX_180.gif',
    fallbackKey: undefined,
  },
  '26221201-Dumbbell-Palm-Rotational-Bent-Over-Row-female_Back': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/26221201-Dumbbell-Palm-Rotational-Bent-Over-Row-(female)_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '43181201-Dumbbell-Pullover-on-floor_Back': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/43181201-Dumbbell-Pullover-on-floor_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '33201201-Dumbbell-Hammer-Grip-Incline-Bench-Two-Arm-Row_Back': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/33201201-Dumbbell-Hammer-Grip-Incline-Bench-Two-Arm-Row_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  linedown_dumbel_row: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03271201-Dumbbell-Incline-Row_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03271301-Dumbbell-Incline-Row_Back_180.gif',
    fallbackKey: undefined,
  },
  '12361201-Dumbbell-One-Arm-Row-rack-support_Back_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/12361201-Dumbbell-One-Arm-Row-(rack-support)_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/12361301-Dumbbell-One-Arm-Row-(rack-support)_Back_180.gif',
    fallbackKey: undefined,
  },
  '13281201-Dumbbell-Lying-Rear-Delt-Row_Back_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/13281201-Dumbbell-Lying-Rear-Delt-Row_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/13281301-Dumbbell-Lying-Rear-Delt-Row_Back_180.gif',
    fallbackKey: undefined,
  },
  f_s_f87: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763184854505_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f326: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768187932366_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f400: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770207275477_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f546: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1778590521047_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f63: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762954230896_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_4536: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_4536_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_5867: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_5867_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_6156: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_6156_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_6188: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_6188_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_3522: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_3522_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_3735: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_3735_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_0521: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_0521_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_0522: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_0522_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_1345: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_1345_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  pulldown: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01501201-Cable-Bar-Lateral-Pulldown_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01501301-Cable-Bar-Lateral-Pulldown_Back_180.gif',
    fallbackKey: undefined,
  },
  closepulldown: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02081201-Cable-Reverse-grip-Straight-Back-Seated-High-Row_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02081301-Cable-Reverse-grip-Straight-Back-Seated-High-Row_Back_180.gif',
    fallbackKey: undefined,
  },
  rollpulldown: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02371201-Cable-Straight-Arm-Pulldown-(with-rope)_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02371301-Cable-Straight-Arm-Pulldown-(with-rope)_Back_180.gif',
    fallbackKey: undefined,
  },
  sit_cable_row: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/08611201-Cable-seated-row_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/08611301-Cable-seated-row_Back_180.gif',
    fallbackKey: undefined,
  },
  wide_sit_cable_row: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02181201-Cable-Seated-Wide-grip-Row_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02181301-Cable-Seated-Wide-grip-Row_Back_180.gif',
    fallbackKey: undefined,
  },
  'seated-neutral-grip-cable-row-medium': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/seated-neutral-grip-cable-row-medium_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  narrowgrip_sit_cable_row: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01801201-Cable-Low-Seated-Row_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01801301-Cable-Low-Seated-Row_Back_180.gif',
    fallbackKey: undefined,
  },
  'seated-reverse-grip-cable-row': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/seated-reverse-grip-cable-row_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '02051201-Cable-Rear-Pulldown_Back_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02051201-Cable-Rear-Pulldown_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02051301-Cable-Rear-Pulldown_Back_180.gif',
    fallbackKey: undefined,
  },
  '02131201-Cable-Seated-High-Row-V-bar_Back_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02131201-Cable-Seated-High-Row-(V-bar)_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02131301-Cable-Seated-High-Row-(V-bar)_Back_180.gif',
    fallbackKey: undefined,
  },
  '02141201-Cable-Seated-One-Arm-Alternate-Row_Back_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02141201-Cable-Seated-One-Arm-Alternate-Row_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02141301-Cable-Seated-One-Arm-Alternate-Row_Back_180.gif',
    fallbackKey: undefined,
  },
  '02381201-Cable-Straight-Arm-Pulldown_Back_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02381201-Cable-Straight-Arm-Pulldown_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02381301-Cable-Straight-Arm-Pulldown_Back_180.gif',
    fallbackKey: undefined,
  },
  'narrow-grip-underhand-pulldown': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/51231201-Cable-Reverse-Grip-Pulldown_Back_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '02451201-Cable-Underhand-Pulldown_Back_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02451201-Cable-Underhand-Pulldown_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02451301-Cable-Underhand-Pulldown_Back_180.gif',
    fallbackKey: undefined,
  },
  '12041201-Cable-one-arm-lat-pulldown_back_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/12041201-Cable-one-arm-lat-pulldown_back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/12041301-Cable-one-arm-lat-pulldown_back_180.gif',
    fallbackKey: undefined,
  },
  'seated-single-arm-underhand-pulldown': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/seated-single-arm-underhand-pulldown-back_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '12051201-Cable-one-arm-twisting-seated-row_back_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/12051201-Cable-one-arm-twisting-seated-row_back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/09901301-Band-One-Arm-Twisting-Seated-Row_Back_180.gif',
    fallbackKey: undefined,
  },
  '13191201-Cable-Palm-Rotational-Row_Back_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/13191201-Cable-Palm-Rotational-Row_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/13191301-Cable-Palm-Rotational-Row_Back_180.gif',
    fallbackKey: undefined,
  },
  '26611201-Cable-Seated-Row-with-V-bar_Back_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/26611201-Cable-Seated-Row-with-V-bar_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/26611301-Cable-Seated-Row-with-V-bar_Back_180.gif',
    fallbackKey: undefined,
  },
  '01631201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01631201-Cable-Front-Seated-Row_Back_single-arm_seedance2.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '08181201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/08181201-Cable-Twin-Handle-Parallel-Grip-Lat-Pulldown_Back__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '63921201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/63921201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '55801201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/55801201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '01891201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01891201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f104: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763379353312_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f103: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763379078690_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f234: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765284058875_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f228: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765282531217_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f502: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776089729517_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f503: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776089914823_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f331: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768287233693_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  machinerowling: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/26641201-Lever-Seated-Row-(plate-loaded)_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  hammermachine_pulldown: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05811201-Lever-High-Row-(plate-loaded)_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/05811301-Lever-High-Row-(plate-loaded)_Back_180.gif',
    fallbackKey: undefined,
  },
  '42141201-Lever-Low-Row-plate-loaded_Back__withicon.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/42141201-Lever-Low-Row-(plate-loaded)_Back__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '18701201-Lever-Lateral-Pulldown-plate-loaded_Back_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/18701201-Lever-Lateral-Pulldown-(plate-loaded)_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/18701301-Lever-Lateral-Pulldown-(plate-loaded)_Back_180.gif',
    fallbackKey: undefined,
  },
  '86461201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/86461201-Lever-Seated-Wide-Lat-Pulldown-(male)_Back__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '22851301-Lever-Pullover-(plate-loaded)_Back.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/22851201-Lever-Pullover-_Back__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '96891201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/96891201-Lever-Linear-Delt-Row_Back__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '2887625.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/2887625_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '27361201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/27361201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '0571120.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/0571120_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '13471201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/13471201-Lever-One-Arm-Lateral-Wide-Pulldown-(plate-loaded)_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '42141201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/423141201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '65151201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/65151201-Lever-Bent-Over-Single-Arm-Neutral-Grip-Row-(with-_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '86921201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/86921201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '79351201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/79351201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '88481201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/88481201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '54471201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/54471201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '64951201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/64951201-Lever-Bent-Over-Low-Row-(male)_Back__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '65131201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/65131201-__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '12371201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/12371201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '07611201-Smith-Narrow-Row_Back_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/07611201-Smith-Narrow-Row_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/07611301-Smith-Narrow-Row_Back-FIX_180.gif',
    fallbackKey: undefined,
  },
  '26651201-Lever-Lateral-Wide-Pulldown_Back_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/26651201-Lever-Lateral-Wide-Pulldown_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  machine_pulldown: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05791201-Lever-Front-Pulldown_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/05791301-Lever-Front-Pulldown_Back_180.gif',
    fallbackKey: undefined,
  },
  tbar_row: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/06061201-Lever-T-bar-Row-(plate-loaded)_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/06061301-Lever-T-bar-Row-(plate-loaded)_Back_180.gif',
    fallbackKey: undefined,
  },
  weight_reverse_pullup_heping: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00171201-Assisted-Pull-up_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00171301-Assisted-Pull-up_Back_180.gif',
    fallbackKey: undefined,
  },
  weight_reverse_pullup_heping_closegrip: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00151201-Assisted-Parallel-Close-Grip-Pull-up_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00151301-Assisted-Parallel-Close-Grip-Pull-up_Back_180.gif',
    fallbackKey: undefined,
  },
  '11941201-Lever-Lying-T-bar-Row_Back_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/11941201-Lever-Lying-T-bar-Row_Back_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/11941301-Lever-Lying-T-bar-Row_Back_180.gif',
    fallbackKey: undefined,
  },
  '13501201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/13501201-Lever-Seated-Row_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '22651201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/22651201-Lever-Seated-Row-(version-2)_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'seal-machine-row': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/seal-machine-row_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'two-arm-eagle-row': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '05731201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05731201-Lever-Back-Extension_Waist_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'horizontal-scissor-row': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/horizontal-scissor-row_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '68811201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/68811201-Lever-Cross-Lat-Pulldown-(male)_Back__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '13131201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/13131201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f139: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763797890002_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f196: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764669146482_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f217: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765072201572_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f487: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775744361550_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f560: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1780510316227_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'band-reverse-hyper': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/86981201-Resistance-Band-Incline-Reverse-Hyperextension_Lower-Back_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'trx-lat-pull-down-fz': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  'trx-row-fz': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  'trx-intermid-row-fz': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '08921201-Band-Bent-over-Row-female': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/08921201-Band-Bent-over-Row-(female)_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '09291201-Band-straight-back-seated-row-female_Back.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '38421201-Band-Kneeling-One-Arm-Pulldown-female_Back_withicon': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '38431201-Band-One-Arm-Twisting-Seated-Row-female_Back_withicon': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '09051301-Band-kneeling-pulldown_Back_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '09281301-Band-straight_Back-arm-pulldown_Back_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '09291301-Band-straight_Back-back-seated-row_Back_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '31161301-Band-Fixed-Back-Underhand-Pulldown_Back_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f8: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762078442964_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f25: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762313504944_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f72: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762999832206_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f114: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763559398311_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f399: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770206714396_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'reverse-hyper-45': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/reverse-hyper-45_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'reverse-hyper': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/68761201-Incline-Reverse-Hyperextension_Lower-Back_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'muscle-up': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/muscle-up_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  weight_pullup: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/06521201-Pull-up_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  weight_pullup_weighted: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/06521201-Pull-up_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  weight_reverse_pullup: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/06741201-Reverse-grip-Pull-up_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  weight_reverse_pullup_weight: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/06741201-Reverse-grip-Pull-up_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '04991201-Inverted-Row_Back_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/04991201-Inverted-Row_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '08771201-45-degree-hyperextension-arms-in-front-of-chest_Back_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/08771201-45-degree-hyperextension-(arms-in-front-of-chest)_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '11981201-Jumping-Pull-up_Back_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/11981201-Jumping-Pull-up_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '17721301-Elbow-Lift---Reverse-Push-Up_Back_180.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/17721201-Elbow-Lift---Reverse-Push-Up_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '18651201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/18651201-Hammer-Grip-Pull-up-on-Dip-Cage_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '93171201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/93171201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f120: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763593428214_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f216: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765072010147_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f218: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765075598920_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f380: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769862687639_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f379: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769862281377_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f420: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770994471747_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f495: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775961163091_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f506: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776112865577_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f508: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776115575383_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f544: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1778553840932_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f557: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1779721454114_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f571: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1780721961129_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f155: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764115365198_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f185: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764472455143_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f324: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767506426648_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f397: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770201807575_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f396: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770201296829_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f424: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771419597332_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f428: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771475330192_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f430: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771480039613_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f431: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771481896144_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f437: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771907519954_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f453: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1772672437724_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f452: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1772672148202_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f447: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1772629401099_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f462: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1774490688382_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f494: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775925775196_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f525: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776584297357_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f523: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776582940732_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f524: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776583595884_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  squat: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00431201-Barbell-Full-Squat_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00431301-Barbell-Full-Squat_Thighs_180.gif',
    fallbackKey: undefined,
  },
  '15451201-Barbell-full-Zercher-Squat_Thighs.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/15451201-Barbell-full-Zercher-Squat_Thighs_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '00461301-Barbell-Hack-Squat_Hips_180.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00461201-Barbell-Hack-Squat_Hips_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Barbell-Front-Squat': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00421201-Barbell-Front-Squat_Hips_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00421301-Barbell-Front-Squat_Hips-FIX_180.gif',
    fallbackKey: undefined,
  },
  deadlift: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00321201-Barbell-Deadlift_Hips-FIX_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00321301-Barbell-Deadlift_Hips-FIX_180.gif',
    fallbackKey: undefined,
  },
  'Sumo-Deadlift': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01171201-Barbell-Sumo-Deadlift_Hips_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01171301-Barbell-Sumo-Deadlift_Hips_180.gif',
    fallbackKey: undefined,
  },
  '37311201-Barbell-Sumo-Romanian-Deadlift_Hips_': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/37311201-Barbell-Sumo-Romanian-Deadlift_Hips__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Power-Clean_Thighs_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/06481201-Power-Clean_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/06481301-Power-Clean_Thighs_180.gif',
    fallbackKey: undefined,
  },
  'Barbell-Jefferson-Squat': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00511201-Barbell-Jefferson-Squat_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00511301-Barbell-Jefferson-Squat_Thighs_180.gif',
    fallbackKey: undefined,
  },
  'Barbell-Stiff-Legged-Deadlift': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/15431201-Barbell-Stiff-Legged-Deadlift_Hips_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/15431301-Barbell-Stiff-Legged-Deadlift_Hips_180.gif',
    fallbackKey: undefined,
  },
  bench_squat: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00681201-Barbell-One-Leg-Squat_thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00681301-Barbell-One-Leg-Squat_thighs_180.gif',
    fallbackKey: undefined,
  },
  langes: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00541201-Barbell-Lunge_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00541301-Barbell-Lunge_Thighs_180.gif',
    fallbackKey: undefined,
  },
  '15331201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/15331201-Barbell-Snatch_Weightlifts__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '33051201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/33051201-Barbell-Thruster_Weightlifting__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  Safety: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/Safety-Bar-Front-Squat_Thighs__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f110: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763468753737_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f109: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763468279263_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f475: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775356823801_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '16551301-Dumbbell-Biceps-Curl-Squat_Upper-Arms_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  romaniadeadlift: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/14591201-Dumbbell-Romanian-Deadlift_Hips_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/14591301-Dumbbell-Romanian-Deadlift_Hips_180.gif',
    fallbackKey: undefined,
  },
  '15551201-Dumbbell-Squat_Thighs_withicon': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/15551201-Dumbbell-Squat_Thighs_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '17601201-Dumbbell-Goblet-Squat_Thighs': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/17601201-Dumbbell-Goblet-Squat_Thighs_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '29661201-Dumbbell-Front-Squat_Thighs': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/29661201-Dumbbell-Front-Squat_Thighs_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '42921201-Dumbbell-Lying-Hamstring-Curl_Thighs': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/42921201-Dumbbell-Lying-Hamstring-Curl_Thighs_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Dumbbell-Stiff-Leg-Deadlift': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/04321201-Dumbbell-Stiff-Leg-Deadlift_Waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/04321301-Dumbbell-Stiff-Leg-Deadlift_Waist_180.gif',
    fallbackKey: undefined,
  },
  dumbelllanges: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03361201-Dumbbell-Lunge_Hips_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03361301-Dumbbell-Lunge_Hips_180.gif',
    fallbackKey: undefined,
  },
  '03811201-Dumbbell-Rear-Lunge_Thighs_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03811201-Dumbbell-Rear-Lunge_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03811301-Dumbbell-Rear-Lunge_Thighs_180.gif',
    fallbackKey: undefined,
  },
  dumbbell_bench_squat: {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '03711201-Dumbbell-Plyo-Squat_thighs_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03711201-Dumbbell-Plyo-Squat_thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03711301-Dumbbell-Plyo-Squat_thighs_180.gif',
    fallbackKey: undefined,
  },
  '29681201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/29681201-Dumbbell-Thruster_Thighs_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f85: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763184182921_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f293: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767068793149_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f322: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767503268780_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f401: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770208061746_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f403: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770359371142_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f405: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770366981645_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f471: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775133869212_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f496: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775965940049_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f504: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776110062180_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f296: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767089174022_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f349: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768928051730_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f348: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768925822290_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_5880: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_5880_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_6122: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_6122_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_6177: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_6177_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_6193: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_6193_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_2993: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_2993_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_3574: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_3574_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_3575: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_3575_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_4045: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_4045_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_4059: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_4059_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_0536: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_0536_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_4440: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_4440_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_5069: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_5069_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_5071: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_5071_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_1566: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_1566_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f381: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769929426971_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '23131201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/23131201-Cable-Hip-Adduction-(female)_Hips_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '18751201-Lever-Squat-plate-loaded_Thighs_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/18751201-Lever-Squat-(plate-loaded)_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/18751301-Lever-Squat-(plate-loaded)_Thighs_180.gif',
    fallbackKey: undefined,
  },
  '49511201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/49511201-Lever-Pendulum-Squat-(plate-loaded)_Thighs__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '51781201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/51781201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f197: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764684236365_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  smithsquat: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/14341201-Smith-Low-Bar-Squat_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/14341301-Smith-Low-Bar-Squat_Thighs_180.gif',
    fallbackKey: undefined,
  },
  '07691301-Smith-Split-Squat_Thighs-FIX_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '07681301-Smith-Single-Leg-Split-Squat_thighs_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  'Smith-Chair-Squat': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/07501201-Smith-Chair-Squat_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/07501301-Smith-Chair-Squat_Thighs_180.gif',
    fallbackKey: undefined,
  },
  'Smith-Deadlift_Hips_smal': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/07521201-Smith-Deadlift_Hips_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/07521301-Smith-Deadlift_Hips_180.gif',
    fallbackKey: undefined,
  },
  '15831201-Sled-Reverse-Hack-Squat_Thighs-FIX_': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/15831201-Sled-Reverse-Hack-Squat_Thighs-FIX__4x4-grid_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  hackssssquat: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/07431201-Sled-Hack-Squat_Hips_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/07431301-Sled-Hack-Squat_Hips_180.gif',
    fallbackKey: undefined,
  },
  '05781201-Lever-Deadlift-_Thighs_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05781201-Lever-Deadlift-(plate-loaded)_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/05781301-Lever-Deadlift-(plate-loaded)_Thighs_180.gif',
    fallbackKey: undefined,
  },
  leg_curl_linedown: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05861201-Lever-Lying-Leg-Curl_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/05861301-Lever-Lying-Leg-Curl_Thighs_180.gif',
    fallbackKey: undefined,
  },
  'Lever-Seated-Leg': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05991201-Lever-Seated-Leg-Curl_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/05991301-Lever-Seated-Leg-Curl_Thighs-FIX_180.gif',
    fallbackKey: undefined,
  },
  '05821201-Lever-Kneeling-Leg-Curl-_Thighs': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05821201-Lever-Kneeling-Leg-Curl-(plate-loaded)_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/05821301-Lever-Kneeling-Leg-Curl-(plate-loaded)_Thighs_180.gif',
    fallbackKey: undefined,
  },
  legextendtion: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05851201-Lever-Leg-Extension_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/05851301-Lever-Leg-Extension_Thighs_180.gif',
    fallbackKey: undefined,
  },
  legpress_machine: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/15751201-Sled-45-Narrow-Stance-Leg-Press_Thighs_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  legpress: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/22671201-Lever-Seated-Leg-Press_Thighs_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Lever-Horizontal-Leg-Press_Thighs': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '29501201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/29501201-Lever-Belt-Squat_Thighs__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '57261201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/57261201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f194: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764666029903_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f195: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764667538319_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f199: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764684840416_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f300: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767352941867_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f460: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1774448628570_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f486: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775741884994_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f547: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1779077862392_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f551: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1779250123429_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f552: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1779367757180_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f563: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1780717792942_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  leg_press_in: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05981201-Lever-Seated-Hip-Adduction_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/05981301-Lever-Seated-Hip-Adduction_Thighs_180.gif',
    fallbackKey: undefined,
  },
  '25521201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/25521201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'trx-pistol-squats': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00001_pistol_squat_small_withicon.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'trx-pistol-middle-squats': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00001_pistol_squat_small_withicon.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'trx-pistol-harder-squats': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00001_pistol_squat_small_withicon.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '09111301-Band-lying-leg-curl_Thighs_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '09261301-Band-standing-leg-extension_Thighs_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '09001301-Band-hip-adduction_Hips_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '08991301-Band-hip-abduction_Hips_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '21621301-Resistance-Band-Plank-March_Thighs_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '21661301-Resistance-Band-Supine-Hip-Bridge-March_Thighs_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '24221301-Resistance-Band-Leg-Curl_Thighs_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '24241301-Resistance-Band-Lunge_Thighs_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '10041301-Band-squat_Hips_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '10011301-Band-single-leg-split-squat_Hips_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '30051301-Resistance-Band-Seated-Hip-Abduction-(female)_Hips_180.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/30051201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '24601301-Resistance-Band-Lateral-Walk_Hips_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '24211301-Resistance-Band-Lying-Abduction_Hips_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f505: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776110548522_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f21: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762305774600_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f27: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762316419580_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '05141201-Jump-Squat_Thighs_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05141201-Jump-Squat_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/05141301-Jump-Squat_Thighs_180.gif',
    fallbackKey: undefined,
  },
  'tower-ham-curl': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00001_tower_leg_curl_small_withicon.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'tower-harder-ham-curl': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00001_tower_leg_curl_small_withicon.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '11971201-Squat-m_Thighs_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/11971201-Squat-m_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/11971301-Squat-m_Thighs_180.gif',
    fallbackKey: undefined,
  },
  '06761201-Reverse-Lunge-(leg-kick)-(female)_Thighs': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/06761201-Reverse-Lunge-(leg-kick)-(female)_Thighs_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  self_weight_bench_squat: {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  self_weight_harder_bench_squat: {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '17591201-Single-Leg-Squat-pistol-male_Thighs_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/17591201-Single-Leg-Squat-(pistol)-male_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/17591301-Single-Leg-Squat-(pistol)-male_Thighs_180.gif',
    fallbackKey: undefined,
  },
  '24001201-Inverse-Leg-Curl.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/24001201-Inverse-Leg-Curl-(on-pull-up-cable-machine)_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/24001301-Inverse-Leg-Curl-(on-pull-up-cable-machine)_Thighs_180.gif',
    fallbackKey: undefined,
  },
  '11661201-Jump-Split-m_Plyometrics': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/11661201-Jump-Split-m_Plyometrics_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/11661301-Jump-Split-m_Plyometrics_180.gif',
    fallbackKey: undefined,
  },
  f_s_f52: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762856354624_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f70: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762998741850_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f69: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762998499213_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f74: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763000747488_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f125: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763596207559_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f164: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764201031065_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f171: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764206283731_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f172: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764207425771_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f311: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767393668044_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f341: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768532820176_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f371: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769472842223_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f469: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1774878633098_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f473: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775136839020_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f497: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776001330112_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f509: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776261916981_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f510: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776262621391_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f518: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776578593716_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f536: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1777875325028_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f535: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1777817418434_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f408: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770370248983_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  wpg6v6edrrfss: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/wpg6v6edrrfss_4x4-grid_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  xhu7twvmt65qz: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/xhu7twvmt65qz_4x4-grid_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  ag29sqeddnf7e: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/ag29sqeddnf7e_4x4-grid_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  gn6nej5mtejc7: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/gn6nej5mtejc7_4x4-grid_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Trap-Bar-Deadlift': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/08111201-Trap-Bar-Deadlift_Thighs_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '53041201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/53041201-Trap-Bar-Squat_Thighs__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f292: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766906681405_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f418: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770993023655_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f426: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771471799083_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f434: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771517260408_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f474: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775137349536_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f482: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775711104248_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f484: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775716708317_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'landmine-shoulder-press': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/landmine-shoulder-press-split-stance-v2_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Barbell-Front-Raise_Shoulders': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00411101-Barbell-Front-Raise_Shoulders_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00411301-Barbell-Front-Raise_Shoulders_180.gif',
    fallbackKey: undefined,
  },
  'Weighted-Round-Arm': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/08441201-Weighted-Round-Arm_Shoulders_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/08441301-Weighted-Round-Arm_Shoulders_180.gif',
    fallbackKey: undefined,
  },
  'Weighted-Front-Raise': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/08341201-Weighted-Front-Raise_Shoulders_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/08341301-Weighted-Front-Raise_Shoulders_180.gif',
    fallbackKey: undefined,
  },
  barbell_showlderpress: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/11651201-Barbell-Standing-Military-Press-(without-rack)_Shoulders_without-weight_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/11651301-Barbell-Standing-Military-Press-(without-rack)_Shoulders_180.gif',
    fallbackKey: undefined,
  },
  '01051301-Barbell-Standing-Bradford-Press_Shoulders_': {
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01051301-Barbell-Standing-Bradford-Press_Shoulders_180.gif',
    mp4: undefined,
    fallbackKey: undefined,
  },
  seatd_barbell_showlderpress: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/10451201-Barbell-Seated-Military-Press-(inside-squat-cage)_Shoulders_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/10451301-Barbell-Seated-Military-Press-(inside-squat-cage)_Shoulders_180.gif',
    fallbackKey: undefined,
  },
  '37211201-Barbell-Bent-Over-Wide-Grip-Row_Back': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/37211201-Barbell-Bent-Over-Wide-Grip-Row_Back__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f111: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763558331010_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f239: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765368018959_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Barbell-Upright-Row': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01201201-Barbell-Upright-Row_shoulder_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f297: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767094343042_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f301: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767353349799_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f491: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775917467555_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '35411201-Dumbbell-Incline-Y-Raise_Shoulders_': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/35411201-Dumbbell-Incline-Y-Raise_Shoulders__4x4-grid_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '35421201-Dumbbell-Incline-T-Raise_Shoulders_': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/35421201-Dumbbell-Incline-T-Raise_Shoulders__4x4-grid_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '24151201-Dumbbell-Single-arm-Leaning-Lateral-Raise-(female)': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/24151201-Dumbbell-Single-arm-Leaning-Lateral-Raise-(female)_4x4-grid_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '77471201-Dumbbell-Prone-W-Raise-(male)_Shoulders_': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/77471201-Dumbbell-Prone-W-Raise-(male)_Shoulders__4x4-grid_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '36841201-Dumbbell-External-Rotation-Back': {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/36841201-dumbbell-external-rotation-back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '50651201-Dumbbell-Shoulder-External-Rotation-at-90-Abduction': {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/50651201-dumbbell-shoulder-external-rotation-at-90-abduction_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'dumbbell-seated-palms-up-external-rotation': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/dumbbell-seated-palms-up-external-rotation_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '61401201-Dumbbell-Seated-External-Rotation-(male)_Shoulders': {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/61401201-dumbbell-seated-external-rotation-male-shoulders_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '105991201-Dumbbell-Seated-Single-Arm-External-Rotation-(male)_Shoulders': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/105991201-Dumbbell-Seated-Single-Arm-External-Rotation-(male)_Shoulders_4x4-grid_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '03411201-Dumbbell-Lying-One-Arm-Deltoid-Rear_Shoulders_': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03411201-Dumbbell-Lying-One-Arm-Deltoid-Rear_Shoulders_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '66101201-Dumbbell-Incline-Reverse-Raise-With-Chest-Support_Shoulders_': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/66101201-Dumbbell-Incline-Reverse-Raise-With-Chest-Support_Shoulders_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  shoulderpress: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/04051201-Dumbbell-Seated-Shoulder-Press_Shoulders_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/04051301-Dumbbell-Seated-Shoulder-Press_Shoulders_180.gif',
    fallbackKey: undefined,
  },
  '23971201-Dumbbell-Scott-Press_Shoulders_360-degrees.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/23971201-Dumbbell-Scott-Press_Shoulders_360-degrees_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '21361301-Dumbbell-Cuban-Press-(version-2)_Shoulders_180': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/21361201-Dumbbell-Cuban-Press-(version-2)_Shoulders_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  arnold_shoulderpress: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/21371201-Dumbbell-Arnold-Press_Shoulders_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/21371301-Dumbbell-Arnold-Press_Shoulders_180.gif',
    fallbackKey: undefined,
  },
  '30731201-Dumbbell-Alternate-Shoulder-Press-female_Shoulders': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/30731201-Dumbbell-Alternate-Shoulder-Press-(female)_Shoulders_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  laderrow: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03341201-Dumbbell-Lateral-Raise_shoulder_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03341301-Dumbbell-Lateral-Raise_shoulder_180.gif',
    fallbackKey: undefined,
  },
  'dumbbell-overhead-lateral-raise': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/dumbbell-overhead-lateral-raise-shoulders_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '03231201-Dumbbell-Incline-One-Arm-Lateral-Raise_shoulders_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03231201-Dumbbell-Incline-One-Arm-Lateral-Raise_shoulders_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03231301-Dumbbell-Incline-One-Arm-Lateral-Raise_shoulders_180.gif',
    fallbackKey: undefined,
  },
  'Dumbbell-Standing-Bent-Arm-Lateral-raise-_Shoulders': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/23921201-Dumbbell-Rear-Fly-(female)_Shoulders_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  frontraise: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03101201-Dumbbell-Front-Raise_Shoulders_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03101301-Dumbbell-Front-Raise_Shoulders_180.gif',
    fallbackKey: undefined,
  },
  sideladerrow: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03801201-Dumbbell-Rear-Lateral-Raise_Shoulders_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03801301-Dumbbell-Rear-Lateral-Raise_Shoulders_180.gif',
    fallbackKey: undefined,
  },
  'dumbbell-seated-bent-over-rear-delt-row': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/dumbbell-seated-bent-over-rear-delt-row_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'dumbbell-chest-supported-rear-delt-row': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/dumbbell-seated-bent-over-rear-delt-row-chest-supported-v2_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Dumbbell-Rear-Delt-Row_shoulder': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03771201-Dumbbell-Rear-Delt-Row_shoulder_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03771301-Dumbbell-Rear-Delt-Row_shoulder_180.gif',
    fallbackKey: undefined,
  },
  '04371201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/04371201-Dumbbell-Upright-Row_Shoulders-FIX_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f83: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763183264284_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f80: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763181182998_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f88: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763206271298_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f333: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768303369098_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f335: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768447271400_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f343: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768535012742_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f493: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775921911924_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f68: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762998135310_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_5859: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_5859_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_6190: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_6190_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_6192: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_6192_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_2927: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_2927_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_2934: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_2934_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_3736: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_3736_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_3737: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_3737_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_3740: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_3740_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_0520: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_0520_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_0528: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_0528_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_0546: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_0546_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_0553: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_0553_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_1438: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_1438_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_3572: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_3572_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_4408: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_4408_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_0547: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_0547_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_2939: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_2939_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_2942: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_2942_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'kneeling-cable-shoulder-press': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kneeling-cable-shoulder-press_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'cable-lying-upright-row-sz-bar': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/cable-lying-upright-row-sz-bar_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '110411201-Cable-Upright-Row-(SZ-Bar)_Shoulders_': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/110411201-Cable-Upright-Row-(SZ-Bar)_Shoulders__4x4-grid_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '02041201-Cable-Rear-Drive_Upper-Arms_': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02041201-Cable-Rear-Drive_Upper-Arms__4x4-grid_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Cable-Single-Arm-Side-Pull-Supported': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/Cable-Single-Arm-Side-Pull-Supported_4x4-grid_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  benover_lader_row: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01541201-Cable-Cross-over-Revers-Fly_Shoulders_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01541301-Cable-Cross-over-Revers-Fly_Shoulders_180.gif',
    fallbackKey: undefined,
  },
  '01621301-Cable-Front-Raise_Shoulders': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01621201-Cable-Front-Raise_Shoulders_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '02151201-Cable-Seated-Rear-Lateral-Raise_': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02151201-Cable-Seated-Rear-Lateral-Raise_Shoulders_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02151301-Cable-Seated-Rear-Lateral-Raise_Shoulders_180.gif',
    fallbackKey: undefined,
  },
  cable_lader_row: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01781201-Cable-Lateral-Raise_shoulder_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01781301-Cable-Lateral-Raise_shoulder_180.gif',
    fallbackKey: undefined,
  },
  'Lateral-Raise_Shoulders': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01921201-Cable-One-Arm-Lateral-Raise_Shoulders_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01921301-Cable-One-Arm-Lateral-Raise_Shoulders_180.gif',
    fallbackKey: undefined,
  },
  'face-pullingg': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/28821201-Cable-Standing-Rear-Delt-Row-(with-rope)-(female)_shoulder_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '02251201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02251201-Cable-Standing-Cross-over-High-Reverse-Fly_Shoulders__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '38801201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/38801201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f290: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766493779477_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f318: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767445411820_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f500: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776065869259_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f576: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1782658201365_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'cable-lying-face-pull': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/cable-lying-face-pull-exact-v2_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  hammer_machineshoulderpress: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05871201-Lever-Military-Press-(plate-loaded)_shoulder_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/05871301-Lever-Military-Press-shoulder_180.gif',
    fallbackKey: undefined,
  },
  '18761201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/18761201-Lever-Lateral-Raise-hammer_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '55271201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/55271201-Lever-Seated-Bent-Over-Rear-Delt-Fly_Shoulders__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '65171201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/65171201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '65161201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/65161201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Smith-Seated-Shoulder-Press': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/07651201-Smith-Seated-Shoulder-Press_Shoulders_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/07651301-Smith-Seated-Shoulder-Press_Shoulders_180.gif',
    fallbackKey: undefined,
  },
  '05841201-Lever-Lateral-Raise_shoulder_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05841201-Lever-Lateral-Raise_shoulder_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/05841301-Lever-Lateral-Raise_shoulder_180.gif',
    fallbackKey: undefined,
  },
  machineshoulderpress: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/14541201-Lever-Seated-Shoulder-Press_Shoulders_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/14541103-Lever-Seated-Shoulder-Press_Shoulders_180.gif',
    fallbackKey: undefined,
  },
  'Lever-Seated-Reverse-Fly': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/06021201-Lever-Seated-Reverse-Fly_Shoulders_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/06021301-Lever-Seated-Reverse-Fly_Shoulders_180.gif',
    fallbackKey: undefined,
  },
  '33431201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/33431201-Lever-Lateral-Raise-bargrip_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '88471201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/88471201-Lever-Standing-Lateral-Raise-(male)_Shoulders__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f146: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763981353541_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f187: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764662648216_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f244: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765418881257_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f402: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770358936292_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '31331301-Resistance-Band-Seated-Shoulder-Press_Shoulders_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '09071301-Band-lateral-raise_Shoulders_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '09211301-Band-standing-external-shoulder-rotation_Back_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '10061301-Band-rear-delt-row_Shoulders_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  'trx-band-fly': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f11: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762078463523_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f31: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762430553318_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f30: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762419754942_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f118: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763590674854_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f235: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765284294029_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'v-middle-push-up': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  'v-harder-push-up': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  'tower-side-raise': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  'tower-harder-side-raise': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '23831301-Handstand-Push-Up-(female)_Upper-Arms_180.gif': {
    gif: 'https://tupian.xunjiapp.cn/xunjipro/23831301-Handstand-Push-Up-(female)_Upper-Arms_180.gif',
    mp4: undefined,
    fallbackKey: undefined,
  },
  '04711301-Handstand-Push-Up_Shoulders_180.gif': {
    gif: 'https://tupian.xunjiapp.cn/xunjipro/04711301-Handstand-Push-Up_Shoulders_180.gif',
    mp4: undefined,
    fallbackKey: undefined,
  },
  f_s_f99: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763375805041_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f100: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763376047815_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f364: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769345901620_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f363: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769345520916_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f365: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769346316298_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f366: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769346888037_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f559: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1780506792658_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f558: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1780501297852_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f410: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770796503685_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f442: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771913654873_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f445: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771914421199_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f446: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1772604525131_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f451: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1772671483894_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f456: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1772685161232_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f457: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1772685679786_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '00951301-Barbell-Shrug_Back_180.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00951201-Barbell-Shrug_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '02201301-Cable-Shrug_Back_180.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02201201-Cable-Shrug_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '29281301-Barbell-Overhead-Shrug_Back_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '03051301-Dumbbell-Decline-Shrug_Back_180.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03051201-Dumbbell-Decline-Shrug_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '04061301-Dumbbell-Shrug_Back-FIX_180.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/04061201-Dumbbell-Shrug_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_6194: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_6194_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '07671301-Smith-Shrug_Back_180.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/07671201-Smith-Shrug_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '07461301-Smith-Back-Shrug_Back_180.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/07461201-Smith-Back-Shrug_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '05801301-Lever-Gripless-Shrug_Back_180.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05801201-Lever-Gripless-Shrug_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '06041301-Lever-Shrug-(plate-loaded)_Back_180.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/06041201-Lever-Shrug-(plate-loaded)_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '12211301-Lever-Shrug-(bench-press-machine)_Back_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  prechercurl: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00701201-Barbell-Preacher-Curl_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00701301-Barbell-Preacher-Curl_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  reverse_prechercurl: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/29001201-EZ-Barbell-Standing-Preacher-Curl_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/29001301-EZ-Barbell-Standing-Preacher-Curl_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  barbellcrul: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01131201-Barbell-Standing-Wide-grip-Curl_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01131301-Barbell-Standing-Wide-grip-Curl_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  barbell_consontade_curl: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00891201-Barbell-Seated-Close-grip-Concentration-Curl_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00891301-Barbell-Seated-Close-grip-Concentration-Curl_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  '04471201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/04471201-EZ-Barbell-Curl_Upper-Arms_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f317: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767398008660_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f394: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770198869761_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f566: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1780719204268_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  dumbbellcurl: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02941201-Dumbbell-Biceps-Curl_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02941301-Dumbbell-Biceps-Curl_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  '04281301-Dumbbell-Standing-Preacher-Curl_Upper-Arms_180': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/04281201-Dumbbell-Standing-Preacher-Curl_Upper-Arms_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  dumbonesidebellcurl: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02851201-Dumbbell-Alternate-Biceps-Curl_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02851301-Dumbbell-Alternate-Biceps-Curl_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  dumbbellcurl_seated: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03911201-Dumbbell-Seated-Curl_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03911301-Dumbbell-Seated-Curl_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  '03701201-Dumbbell-Peacher-Hammer-Curl_Forearms_sma': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03701201-Dumbbell-Peacher-Hammer-Curl_Forearms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03701301-Dumbbell-Peacher-Hammer-Curl_Forearms_180.gif',
    fallbackKey: undefined,
  },
  '22941201-Dumbbell-Zottman-Preacher-Curl_Upper-Arms_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/22941201-Dumbbell-Zottman-Preacher-Curl_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03701301-Dumbbell-Peacher-Hammer-Curl_Forearms_180.gif',
    fallbackKey: undefined,
  },
  hammercurl: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03121201-Dumbbell-Hammer-Curl-(version-2)_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03121301-Dumbbell-Hammer-Curl-II_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  consontrade_curl: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02971201-Dumbbell-Concentration-Curl_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02971301-Dumbbell-Concentration-Curl_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  incline_dumbell_curl: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03151201-Dumbbell-Incline-Biceps-Curl_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03151301-Dumbbell-Incline-Biceps-Curl_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  inclinehammer_dumbell_curl: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03201201-Dumbbell-Incline-Hammer-Curl_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03201301-Dumbbell-Incline-Hammer-Curl_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  linedown_bench_curl: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03741201-Dumbbell-Prone-Incline-Curl_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03741301-Dumbbell-Prone-Incline-Curl_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  '52011201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/52011201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f90: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763207027012_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f158: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764119065719_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f160: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764119843344_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f161: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764120677394_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f232: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765283727406_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f332: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768288489605_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f339: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768467749204_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f492: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775918867613_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_5856: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_5856_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_5857: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_5857_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_6185: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_6185_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  cablecurl: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01661201-Cable-Hammer-Curl_Forearm_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01661301-Cable-Hammer-Curl_Forearm_180.gif',
    fallbackKey: undefined,
  },
  'Cable-Reverse-Curl_Forearm_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02061201-Cable-Reverse-Curl_Forearm_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02061301-Cable-Reverse-Curl_Forearm_180.gif',
    fallbackKey: undefined,
  },
  '01561201-Cable-Curl_Upper-Arms_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01561201-Cable-Curl_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01561301-Cable-Curl_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  'seated-cable-straight-bar-curl': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/seated-cable-straight-bar-curl-biceps_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '26561201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/26561201-Cable-One-Arm-Biceps-Curl-(VERSION-2)_Upper-Arms__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f162: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764199703610_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f307: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767356350818_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f308: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767391397303_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f564: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1780718273923_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '05751201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05751201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  machine_curl: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/16141201-Lever-Preacher-Curl-v2_Upper-Arms_small.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/16141301-Lever-Preacher-Curl-(version-2)_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  preter_machine_curl: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05921201-Lever-Preacher-Curl_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/05921301-Lever-Preacher-Curl_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  '43361201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/43361201-Lever-Biceps-Curl_Upper-Arms__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f246: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765547806528_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'trx-bicep-curl': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  'trx-bicep-middle-curl': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  'trx-harder-bicep-curl': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '09861301-Band-one-arm-overhead-biceps-curl_Upper-Arms_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '00051301-Alternate-Biceps-Curl-(with-band)_Upper-Arms_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '31341301-Resistance-Band-Seated-Biceps-Curl-(female)_Upper-Arms_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f233: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765283904532_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'tower-bicep-curl': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  'tower-harder-curl.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f154: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764114882899_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f555: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1779375828864_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f159: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764119337302_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f264: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765801637770_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f433: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771482964637_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f436: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771904715229_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f522: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776582471326_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  sitbarbell_backpull: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00921201-Barbell-Seated-Overhead-Triceps-Extension_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00921301-Barbell-Seated-Overhead-Triceps-Extension_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  'Barbell-Lying-extension_Upper-arms': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00571201-Barbell-Lying-extension_Upper-arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00571301-Barbell-Lying-extension_Upper-arms_180.gif',
    fallbackKey: undefined,
  },
  closegrip_barbell_press: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00551201-Barbell-Lying-Close-grip-Press_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00551301-Barbell-Lying-Close-grip-Press_Triceps_180.gif',
    fallbackKey: undefined,
  },
  '00521201-Barbell-JM-Bench-Press_Upper-Arms': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00521201-Barbell-JM-Bench-Press_Upper-Arms_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f416: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770816791792_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  dumbbellbackpull: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/04301201-Dumbbell-Standing-Triceps-Extension_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/04301301-Dumbbell-Standing-Triceps-Extension_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  bar_scullcrash: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03061201-Dumbbell-Decline-Triceps-Extension_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03061301-Dumbbell-Decline-Triceps-Extension_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  '41511201-Dumbbell-Lying-Floor-Skullcrusher_Upper-Arms': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/41511201-Dumbbell-Lying-Floor-Skullcrusher_Upper-Arms_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  twohand_kickback: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/04201201-Dumbbell-Standing-Kickback_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/04201301-Dumbbell-Standing-Kickback_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  kickback: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03331201-Dumbbell-Kickback_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03331301-Dumbbell-Kickback_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  f_s_f86: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763184666723_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f84: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763183572598_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f81: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763181645483_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f156: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764117106514_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f192: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764665562515_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f302: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767353685403_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f305: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767355513177_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f319: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767500201185_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f478: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775360417730_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_5860: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_5860_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_5861: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_5861_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_5863: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_5863_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  cablepulldowntrp: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02001201-Cable-Pushdown-(with-rope-attachment)_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02001301-Cable-Pushdown-(with-rope-attachment)_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  knee_pulldown: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01761201-Cable-Kneeling-Triceps-Extension_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01761301-Cable-Kneeling-Triceps-Extension_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  calble_overhead_pullup: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01941201-Cable-Overhead-Triceps-Extension-(rope-attachment)_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01941301-Cable-Overhead-Triceps-Extension-(rope-attachment)_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  kneeling_calble_overhead_pullup: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/18591201-Cable-Kneeling-Triceps-Extension-(VERSION-2)_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/18591301-Cable-Kneeling-Triceps-Extension-(VERSION-2)_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  vbar_pulldown: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02411201-Cable-Triceps-Pushdown-(V-bar-attachment)_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02411301-Cable-Triceps-Pushdown-(V-bar-attachment)_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  stragthhand_pulldown: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02011201-Cable-Pushdown_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02011301-Cable-Pushdown_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  one_arm_pull: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/10681201-Cable-kickback-II_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/10681301-Cable-kickback-II_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  reverse_grip_pushdown: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/16061201-Cable-Reverse-Grip-Triceps-Pushdown-(SZ-bar)_Upper-arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/16061301-Cable-Reverse-Grip-Triceps-Pushdown-(SZ-bar)_Upper-arms_180.gif',
    fallbackKey: undefined,
  },
  '30471301-Cable-High-Pulley-Overhead-Tricep-Extension-(female)_Upper-Arms_180.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/30471201-Cable-High-Pulley-Overhead-Tricep-Extension-(female)_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/30471301-Cable-High-Pulley-Overhead-Tricep-Extension-(female)_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  '50331201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/50331201-Cable-Single-Arm-Triceps-Pushdown-(rope-attachment_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f153: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764071564438_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f157: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764118669434_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f166: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764201682923_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f188: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764664447287_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f289: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766493316505_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f404: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770365271541_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f567: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1780719633533_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f565: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1780718945883_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  machine_tricep_press: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/18711201-Lever-Triceps-Dip-(plate-loaded)_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/18711301-Lever-Triceps-Dip-(plate-loaded)_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  'machine_tricep_press14511103-Lever-Seated-Dip_Upper-Arms_180.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/14511201-Lever-Seated-Dip_Upper-Arms_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  machine_tricep_extendsion: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/06071201-Lever-Triceps-Extension_Upper-Arms_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  machine_tricep_extendsionv2: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/10331201-Lever-Triceps-Extension_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/10331301-Lever-Triceps-Extension_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  f_s_f245: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765419426786_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f330: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768224115101_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f191: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764665333522_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f414: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770803466052_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f550: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1779179219612_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f570: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1780721500190_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'trx-tricep-extension': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00001_trx_tricep_push_small_withicon.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'trx-tricep-midlle-extension': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00001_trx_tricep_push_small_withicon.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'trx-tricep-harder-extension': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00001_trx_tricep_push_small_withicon.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '15041301-Band-Skull-Crusher_Upper-Arms_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '09141301-Band-overhead-triceps-extension_Upper-Arms_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '09981301-Band-side-triceps-extension_Upper-Arms_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '15021301-Band-Pushdown-(Male)_Upper-Arms_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f24: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762313102650_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f26: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762314535342_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f176: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764389250208_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  reverse_grip_pushup: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02591201-Close-Grip-Push-up_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02591301-Close-Grip-Push-up_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  bench_dip_man: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/13991201-Bench-dip-on-floor_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/13991301-Bench-dip-on-floor_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  '08121301-Triceps-Dip-(bench-leg)_Upper-Arms_180.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/08121201-Triceps-Dip-(bench-leg)_Upper-Arms__withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/08121301-Triceps-Dip-(bench-leg)_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  '11911301-Triceps-Press-(Head-Below-Bench)_Upper-Arms_180.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/11911201-Triceps-Press-(Head-Below-Bench)_Upper-Arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/11911301-Triceps-Press-(Head-Below-Bench)_Upper-Arms_180.gif',
    fallbackKey: undefined,
  },
  'Bench-Dipknees_Upper-arms': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/23761201-Bench-Dip-(knees-bent)-(female)_Upper-arms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/23761301-Bench-Dip-(knees-bent)-(female)_Upper-arms_180.gif',
    fallbackKey: undefined,
  },
  f_s_f152: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764061580312_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f263: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765801268934_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f312: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767394362792_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f435: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771517882418_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Barbell-Seated-Calf-Raise_Calves': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00881201-Barbell-Seated-Calf-Raise_Calves_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00881301-Barbell-Seated-Calf-Raise_Calves_180.gif',
    fallbackKey: undefined,
  },
  f_s_f213: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764921770386_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Dumbbell-Standing-Calf-Raise': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/04171201-Dumbbell-Standing-Calf-Raise_Calves_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/04171301-Dumbbell-Standing-Calf-Raise_Calf_180.gif',
    fallbackKey: undefined,
  },
  f_s_f79: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763169890509_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f78: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763169065239_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f210: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764920429097_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_5854: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_5854_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Smith-Calf-Raise-v2_Calves': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/11641201-Smith-Calf-Raise-(version-2)_Calves_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/11641301-Smith-Calf-Raise-(version-2)_Calves_180.gif',
    fallbackKey: undefined,
  },
  'Lever-Seated-Calf-Raise': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05941201-Lever-Seated-Calf-Raise-(plate-loaded)_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Lever-Rotary-Calf_Calves_': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/23151201-Lever-Rotary-Calf_Calves_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/23151301-Lever-Rotary-Calf_Calves_180.gif',
    fallbackKey: undefined,
  },
  'Lever-Standing-Calf-Raise_Calves': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/06051201-Lever-Standing-Calf-Raise_Calves_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/06051301-Lever-Standing-Calf-Raise_Calf_180.gif',
    fallbackKey: undefined,
  },
  'Sled-45-Calf-Press_Calves': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/07381201-Sled-45-Calf-Press_Calves_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f206: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764916758758_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f325: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767514428550_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f553: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1779374924522_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f562: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1780682594596_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f214: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764922435247_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f211: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764920692579_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f92: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763209129881_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f212: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764921031065_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f209: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764920189050_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f207: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764917011168_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f208: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764919873919_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f375: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769476999950_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f374: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769476712352_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f376: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769861151864_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '65591201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/65591201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f258: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765703968546_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f257: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765703378253_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f259: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765768264074_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f260: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765769824798_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f261: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765770744141_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f291: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766494101278_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f299: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767351712985_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f467: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1774876962144_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '00791201-Barbell-Revers-Wrist-Curl-II_Forearms_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00791201-Barbell-Revers-Wrist-Curl-II_Forearms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00791301-Barbell-Revers-Wrist-Curl-II_Forearms_180.gif',
    fallbackKey: undefined,
  },
  '00801201-Barbell-Reverse-Curl_Forearm_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00801201-Barbell-Reverse-Curl_Forearm_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00801301-Barbell-Reverse-Curl_Forearm_180.gif',
    fallbackKey: undefined,
  },
  '04511201-EZ-Barbell-Reverse-Grip-Curl_Forearms_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/04511201-EZ-Barbell-Reverse-Grip-Curl_Forearms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/04511301-EZ-Barbell-Reverse-Grip-Curl_Forearms_180.gif',
    fallbackKey: undefined,
  },
  '00821201-Barbell-Reverse-Wrist-Curl_Forearm_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00821201-Barbell-Reverse-Wrist-Curl_Forearm_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00821301-Barbell-Reverse-Wrist-Curl_Forearm_180.gif',
    fallbackKey: undefined,
  },
  '14111201-Barbell-Palms-Down-Wrist-Curl-Over-A-Bench_Forearms_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/14111201-Barbell-Palms-Down-Wrist-Curl-Over-A-Bench_Forearms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/14111301-Barbell-Palms-Down-Wrist-Curl-Over-A-Bench_Forearms_180.gif',
    fallbackKey: undefined,
  },
  '01041201-Barbell-Standing-Back-Wrist-Curl_Forearms_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01041201-Barbell-Standing-Back-Wrist-Curl_Forearms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01041301-Barbell-Standing-Back-Wrist-Curl_Forearms_180.gif',
    fallbackKey: undefined,
  },
  '08531201-Weighted-Standing-Curl_Forearms_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/08531201-Weighted-Standing-Curl_Forearms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/08531301-Weighted-Standing-Curl_Forearms_180.gif',
    fallbackKey: undefined,
  },
  f_s_f112: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763558661537_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f390: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770129531287_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '03641201-Dumbbell-One-arm-Wrist-Curl_Forearm_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03641201-Dumbbell-One-arm-Wrist-Curl_Forearm_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03641301-Dumbbell-One-arm-Wrist-Curl_Forearm_180.gif',
    fallbackKey: undefined,
  },
  '03581201-Dumbbell-One-arm-Revers-Wrist-Curl_Forearms_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03581201-Dumbbell-One-arm-Revers-Wrist-Curl_Forearms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03581301-Dumbbell-One-arm-Revers-Wrist-Curl_Forearms_180.gif',
    fallbackKey: undefined,
  },
  '03971201-Dumbbell-Seated-Neutral-Wrist-Curl_Forearms_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/03971201-Dumbbell-Seated-Neutral-Wrist-Curl_Forearms_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/03971301-Dumbbell-Seated-Neutral-Wrist-Curl_Forearms_180.gif',
    fallbackKey: undefined,
  },
  f_s_f82: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763183042207_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f165: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764201289855_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_5862: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_5862_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_6186: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_6186_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '02471201-Cable-Wrist-Curl_Forearm_small.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02471201-Cable-Wrist-Curl_Forearm_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02471301-Cable-Wrist-Curl_Forearm_180.gif',
    fallbackKey: undefined,
  },
  f_s_f391: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770131646860_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f183: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764471829413_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f545: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1778590334289_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f200: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764685023870_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f201: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764685474814_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'posture-chin-tuck': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/seated-chin-tuck_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f203: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764760716139_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f481: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775362490766_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '24081201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/24081201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '24091201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/24091201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '08481201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/08481201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '50611201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/50611201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '51621201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/51621201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '24101201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/24101201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '24111201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/24111201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '24121201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/24121201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '10431201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/10431201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '50581201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/50581201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f35: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762484008587_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f119: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763593010966_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f265: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765931781174_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  good_morning: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00441201-Barbell-Good-Morning_Thighs_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00441301-Barbell-Good-Morning_Thighs_180.gif',
    fallbackKey: undefined,
  },
  hiptrust: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/10601201-Barbell-Hip-Thrust_Hips_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/10601301-Barbell-Hip-Thrust_Hips_180.gif',
    fallbackKey: undefined,
  },
  bottombridge: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/29651201-Barbell-Glute-Bridge-hands-on-barfemale_Hips_small.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/29651301-Barbell-Glute-Bridge-(hands-on-bar)-(female)_Hips_180.gif',
    fallbackKey: undefined,
  },
  '40901201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/40901201-Landmine-Sumo-Squat-(male)_Hips__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '42471201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/42471201-Landmine-Romanian-Deadlift-(VERSION-2)_Hips__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '25011201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/25011201-Barbell-Step-up-(female)_Hips__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '99111201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/99111201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f124: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763595884000_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f186: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764664504969_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f459: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1774409174559_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '33351201-Dumbbell-Glute-Bridge_Hip.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/33351201-Dumbbell-Glute-Bridge_Hip_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '42911201-Dumbbell-Single-Leg-Glute-Bridge_Hip_withicon': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/42911201-Dumbbell-Single-Leg-Glute-Bridge_Hip_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '26351201-Dumbbell-Single-Leg-Deadlift-female_Hips': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/26351201-Dumbbell-Single-Leg-Deadlift-(female)_Hips_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '22211201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/22211201-Dumbbell-Step-Up-(female)_Thighs__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '87221201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/87221201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '97521201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/97521201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '33681201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/33681201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f91: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763207996645_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f472: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775136324816_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f542: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1778547818575_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '36801201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/36801201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f170: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764205666649_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_4861: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_4861_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_5305: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_5305_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_5886: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_5886_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_3733: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_3733_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_3734: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_3734_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_4046: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_4046_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_4089: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_4089_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_4132: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_4132_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_4133: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_4133_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_4817: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_4817_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_4963: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_4963_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_1568: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_1568_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '12061201-Cable-pull-through_hips_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/12061201-Cable-pull-through_hips_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '44211201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/44211201-Cable-Donkey-Kickback_Hips_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '08801201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/08801201-Cable-standing-hip-extension-(version-2)_Hips_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '08791201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/08791201-Cable-hip-abduction_Hips_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '27441201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/27441201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f243: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765416936942_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f242: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765416592940_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '35491201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/35491201-Lever-Hip-Thrust-(plate-loaded)-(female)_Hips__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '66171201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/66171201-Lever-Glute-Abductors-Press-(female)_Hips__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '67331201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/67331201-Lever-Good-Morning-on-the-Hack-Squat-Machine-(fema_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '31771201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/31771201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '87121201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/87121201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '98481201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/98481201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '27461201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/27461201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  smith_hiptrust: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/31101201-Smith-Hip-Thrust_Hips_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/31101301-Smith-Hip-Thrust_Hips_180.gif',
    fallbackKey: undefined,
  },
  'Smith-kneeling-rear-kick_Hips_': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/11831201-Smith-kneeling-rear-kick_Hips_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/11831301-Smith-kneeling-rear-kick_Hips_180.gif',
    fallbackKey: undefined,
  },
  '07491201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/07491201-Smith-Bent-Knee-Good-morning_Hips__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '15971201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/15971201-Smith-Stiff-Legged-Deadlift_Hips__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '60391201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/60391201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'machine-back-extension-straight-leg': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/machine-back-extension-straight-leg_seedance25-proportions_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'machine-back-extension-bent-knee': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/machine-back-extension-bent-knee_seedance25-proportions_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  leg_spred: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05971201-Lever-Seated-Hip-Abduction_Hips_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/05971301-Lever-Seated-Hip-Abduction_Hips_180.gif',
    fallbackKey: undefined,
  },
  '55161201-Lever-Reverse-Vertical-Hack-Squat_Hips': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/55161201-Lever-Reverse-Vertical-Hack-Squat_Hips__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '10311301-Lever-Standing-Hip-Extension_Hips': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/10311201-Lever-Standing-Hip-Extension_Hips_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Lever-Standing-Rear-Kick_Hips_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/10371201-Lever-Standing-Rear-Kick_Hips_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/10371301-Lever-Standing-Rear-Kick_Hips_180.gif',
    fallbackKey: undefined,
  },
  '21461201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/21461201-Lever-Hip-Thrust_Hips_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '22861201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/22861201-Lever-Hip-Extension-(VERSION-2)_Hips__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '27591201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/27591201-Lever-Side-Hip-Abduction-(female)_Hips__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '66011201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/66011201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '25531201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/25531201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '99041201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/99041201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '101131201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/101131201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f184: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764472066843_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f384: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769942270606_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f412: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770803123143_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f411: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770803030066_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f415: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770814069386_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '09801301-Band-bent-over-hip-extension_Hips': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '21501201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/21501201-Resistance-Band-Clam_Hips__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '30051201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/30051201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '58371201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/58371201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '57801201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/57801201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '67441201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/67441201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '32361201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/32361201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '21571201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/21571201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '40501201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/40501201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f9: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762078408961_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f23: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762312329264_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f28: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762326480714_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f115: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763560803238_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f334: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768387836795_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f385: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770114730947_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f395: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770199350755_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Bent-Leg-Kickback-kneeling_Hips': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/14741201-Bent-Leg-Kickback-(kneeling)_Hips_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/14741301-Bent-Leg-Kickback-(kneeling)_Hips_180.gif',
    fallbackKey: undefined,
  },
  '47651301-Glute-Ham-Single-Leg-Hyperextension_Hips_180': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/18601201-Hyperextension-(VERSION-2)_Hips_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '76821201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/76821201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f13: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1761912895101_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f40: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765107674362_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f45: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763213683821_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f50: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762854458800_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f181: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764471230433_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f204: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764840478417_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f323: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767505115037_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f383: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769941893350_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f417: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770817729129_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f531: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1777361284527_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f537: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1778076803537_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f554: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1779375374736_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '95151201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/95151201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f179: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764470399770_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f256: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765701908908_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f247: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765626067292_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f286: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766120074319_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f413: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770803195933_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f448: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1772629553603_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f454: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1772674782484_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f458: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1772685971329_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f476: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775359135188_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f61: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762950122360_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f62: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762953654723_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f65: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762996807992_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f67: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762997310319_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f66: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762997081000_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '02351201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02351201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f572: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1780722298713_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f574: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1782388817432_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  danlidai_celagongbu: {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  kaoqiangjingdun: {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  dantuikuabuceya: {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  dunzizhuankua: {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  frogtaitui: {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  dongtaitianeshi: {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  zuozidantuihuayuan: {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  guizecekuayue: {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  dantuicehouya: {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  guizexigaihuayuan: {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '78981201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/78981201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '02561201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02561201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '02541201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02541201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '09361201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/09361201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '67031201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/67031201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '31481201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/31481201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '58701201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/58701201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '38161201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/38161201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '62021201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/62021201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '25711201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/25711201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '48001201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/48001201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '48811201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/48811201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f59: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762948928668_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f64: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762956332016_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f287: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766400862679_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f344: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768535313044_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f367: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769347172561_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f512: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776264349550_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f511: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776263632992_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f575: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1782657273287_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '06681201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/06681201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '53681201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/53681201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '25221201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/25221201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f288: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766407333460_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f327: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768188489690_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '05621201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05621201-Landmine-180_waist_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f43: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762577716428_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f303: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767354303345_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f60: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762949514239_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '12021201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/12021201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f73: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763000405473_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f180: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764470810004_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f189: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764664798174_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f549: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1779082069542_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f17: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762155178448_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f177: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764389459924_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '48111201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/48111201-Side-Plank-_Waist__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '55401201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/55401201-Bear-Walk_Plyometrics__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '50291201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/50291201-Kneeling-Back-Rotation_Back__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f38: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762486598209_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f33: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762434507365_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f49: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762847538603_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f53: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762858453316_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f58: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762945127796_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f75: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763001343568_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f76: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763213254840_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f77: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763107627143_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f137: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763780909571_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f136: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763780361753_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f182: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764471456756_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f202: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764686033467_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f238: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765354741600_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f226: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765281725149_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f240: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765372645251_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f241: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765372987342_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f310: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767393072291_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f314: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767396123341_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f315: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767396427578_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f313: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767395734801_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f320: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767502408267_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f347: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768925011511_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f346: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768917142671_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f361: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769158867335_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f356: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769156335240_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f360: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769158374852_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f357: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769156640698_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f355: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769155653114_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f359: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769157985303_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f368: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769414759175_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f378: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769861877976_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f386: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770126746387_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f392: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770184843371_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f470: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1774879077742_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f480: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775361892816_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f477: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775359832702_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f479: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775360994241_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f498: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776004611387_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f507: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776114811711_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f517: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776433557479_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f516: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776432580539_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f515: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776431752271_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f532: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1777361917448_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f539: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1778086988826_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f538: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1778084841838_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f540: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1778089185275_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f543: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1778548456266_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '49271201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/49271201-Plank-Feet-Tap_Waist__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '51821201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/51821201-Bird-Dog-v2_Back__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '35861201_.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/35861201__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '00061201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00061201-_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '29791201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/29791201-Elbow_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f56: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762907530820_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f221: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765165821853_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f220: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765164944289_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f277: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766117018435_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f422: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770995176775_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f427: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771472426970_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f432: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771482657742_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f444: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771914191728_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f443: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771913864684_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f441: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771913354599_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f449: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1772670823241_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f466: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1774876596276_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f468: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1774877397330_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f499: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776005123884_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_5879: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_5879_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_6189: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_6189_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_0517: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_0517_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_2654: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_2654_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_5072: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_5072_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Cable-Kneeling-Crunch_Waist_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01751201-Cable-Kneeling-Crunch_Waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01751301-Cable-Kneeling-Crunch_Waist-FIX_180.gif',
    fallbackKey: undefined,
  },
  'Cable-Standing-Lift_waist_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02301201-Cable-Standing-Lift_waist_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Cable-twist-up-downWaist_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/08621201-Cable-twist-(up-down)_Waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/08621301-Cable-twist-(up-down)_Waist_180.gif',
    fallbackKey: undefined,
  },
  'Cable-Standing-Crunch-with-rope-attachment_waist_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/08741201-Cable-Standing-Crunch-(with-rope-attachment)_waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/08741301-Cable-Standing-Crunch-(with-rope-attachment)_waist_180.gif',
    fallbackKey: undefined,
  },
  f_s_f18: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762235513175_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'Smith-Hip-Raise_waist_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/07561201-Smith-Hip-Raise_waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/07561301-Smith-Hip-Raise_waist_180.gif',
    fallbackKey: undefined,
  },
  'Lever-Seated-Crunch-hands-pad_Waist_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/22681201-Lever-Seated-Crunch-(hands-pad)_Waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/05951301-Lever-Seated-Crunch-(chest-pad)_Waist_180.gif',
    fallbackKey: undefined,
  },
  '05831201-Lever-Kneeling-Twist_Waist': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05831201-Lever-Kneeling-Twist_Waist_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '55831201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/55831201-Lever-Ab-Coaster-Crunch-(female)_Waist__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '18571201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/18571201-Lever-Total-Abdominal-Crunch_Waist_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f34: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762434739136_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f229: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765282863130_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f556: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1779719027657_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '09041301-Band-kneeling-crunch_Waist_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '09101301-Band-lying-leg-and-hip-raise_Waist_180': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '09311301-Band-twist_Waist_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '09321301-Band-twist_Waist_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '09331301-Band-twist_Waist_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f12: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762078498049_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f20: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762305095430_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f117: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763590224033_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f116: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763590014681_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'reverse-roman-chair-ab-crunch': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/reverse-roman-chair-ab-crunch_waist-fixed_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '3-4-Sit-up_Waist': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00011201-3-4-Sit-up_Waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00011301-3-4-Sit-up_Waist_180.gif',
    fallbackKey: undefined,
  },
  '02761201-Dead-Bug_Waist': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02761201-Dead-Bug_Waist__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'water-bottle-russia-twist.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  'Captains-Chair-Straight-Leg-Raise_Waist_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/29631201-Captains-Chair-Straight-Leg-Raise_Waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/29631301-Captains-Chair-Straight-Leg-Raise_Waist_180.gif',
    fallbackKey: undefined,
  },
  'floor-butterfly-abs-curl': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  'Seated-Leg-Raise_waist_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/06891201-Seated-Leg-Raise_waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/06891301-Seated-Leg-Raise_waist_180.gif',
    fallbackKey: undefined,
  },
  'air-bike-m_waist_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00031201-air-bike-m_waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00031301-air-bike-m_waist_FIX_180.gif',
    fallbackKey: undefined,
  },
  '02601201-Cocoons_waist_smallmp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02601201-Cocoons_waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02601301-Cocoons_waist_180.gif',
    fallbackKey: undefined,
  },
  'Alternate-Lying-Floor-Leg-Raise_Waist_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/00081201-Alternate-Lying-Floor-Leg-Raise_Waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/00081301-Alternate-Lying-Floor-Leg-Raise_waist_180.gif',
    fallbackKey: undefined,
  },
  '04741201-Hanging-Straight-Leg-Hip-Raise_Waist': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/04741201-Hanging-Straight-Leg-Hip-Raise_Waist_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'abs-curl': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/02741201-Crunch-Floor-m_waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/02741301-Crunch-Floor-m_waist_180.gif',
    fallbackKey: undefined,
  },
  'plan-king': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '05051201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/05051201-Jack-Split-Crunches_Waist_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f16: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762154426208_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f32: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762433313457_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f37: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762485128541_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f51: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762855897204_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f57: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762907874337_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f94: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763209922750_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f95: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763210186021_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f108: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763467783695_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f106: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763467132554_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f113: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763559044539_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f362: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769344978180_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f407: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770369490402_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f419: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770993926147_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f465: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1774495609345_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f483: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775711936722_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f490: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1775916052832_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f526: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776737252708_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f529: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1777359855906_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f530: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1777360716850_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '12471301-Russian-Twist-(with-medicine-ball)_Waist_180': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/12471201-Russian-Twist-(with-medicine-ball)_Waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/12471301-Russian-Twist-(with-medicine-ball)_Waist_180.gif',
    fallbackKey: undefined,
  },
  weightabscurl: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/21301201-Weighted-decline-crunch_Waist_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  'leg-rise': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/04911201-Incline-Leg-Hip-Raise-(leg-straight)_waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/04911301-Incline-Leg-Hip-Raise-(leg-straight)_waist_180.gif',
    fallbackKey: undefined,
  },
  'Twisted-Leg-Raise-female_Waist_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/28011201-Twisted-Leg-Raise-(female)_Waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/28011301-Twisted-Leg-Raise-(female)_Waist_180.gif',
    fallbackKey: undefined,
  },
  'Bycicle-Twisting-Crunch_Waist_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01471201-Bycicle-Twisting-Crunch_Waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01471301-Bycicle-Twisting-Crunch_waist_180.gif',
    fallbackKey: undefined,
  },
  'Bent-knee-Lying-Twist_Waist_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01321201-Bent-knee-Lying-Twist_Waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/01321301-Bent-knee-Lying-Twist_Waist_180.gif',
    fallbackKey: undefined,
  },
  '08571201-Wheel-Rollout_Waist_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/08571201-Wheel-Rollout_Waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/08571301-Wheel-Rollout_Waist-FIX_180.gif',
    fallbackKey: undefined,
  },
  'Weighted-Hanging-leg-hip-raise_Waist_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/08661201-Weighted-Hanging-leg-hip-raise_Waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/08661301-Weighted-Hanging-leg-hip-raise_Waist_180.gif',
    fallbackKey: undefined,
  },
  'Incline-Twisting-Sit-up-version-2_Waist_small': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/11901201-Incline-Twisting-Sit-up-(version-2)_Waist_withnewxunji.mp4',
    gif: 'https://tupian.xunjiapp.cn/xunjipro/11901301-Incline-Twisting-Sit-up-(version-2)_Waist_180.gif',
    fallbackKey: undefined,
  },
  '65081201.mp4': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/65081201_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f36: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762484553520_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f39: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762487944487_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f96: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763211803364_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f227: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765282256114_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f253: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765629896262_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f321: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1767502733072_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f438: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771907904338_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f439: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771912736576_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f440: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1771912955480_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f464: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1774495360293_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f143: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763980646274_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f144: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763980887342_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f142: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763973168089_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_4244: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_4244_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  kb_5099: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/kb_5099_4x4-grid-light_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f329: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768212283626_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '36661201221': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/36661201-Walking-on-Incline-Treadmill_Cardio_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '22621301-Rowing-machine': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/22701201-Rowing-Straight-Back-Cardio_small.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  bike: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/22791201-Stationary-Bike-Run-(version-4)_Cardio_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '21421201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/21421201-Ski-Ergometer_Cardio__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f569: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1780720845185_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '23111201-Walking-on-Stepmill_Cardio_time': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/23111201-Walking-on-Stepmill_Cardio_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f131: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763696862061_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f173: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764330896839_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f167: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764202252318_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '24711201-Glute-Bridge-Two-Legs-on-Floor-(female)_Hips': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/24711201-Glute-Bridge-Two-Legs-on-Floor-(female)_Hips_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '36391201-Bent-knee-Lying-Twist-(male)_Waist_withnewxunji': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/36391201-Bent-knee-Lying-Twist-(male)_Waist_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '52121201-Cobra-Side-Ab-Stretch-(female)_Waist_': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/52121201-Cobra-Side-Ab-Stretch-(female)_Waist__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '52791201-Chest-Raise-and-Rotate_Shoulders_.gif': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/52791201-Chest-Raise-and-Rotate_Shoulders__withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '27841201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/27841201-Shoulder---Transverse-Flexion_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '27801201-Shoulder---Medial-Rotation': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/27801201-Shoulder---Medial-Rotation-(Internal-Rotation)_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '13461201': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/13461201-Kneeling-Lat-Stretch_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '14051201-Back-Pec-Stretch_Back_withnewxunji': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/14051201-Back-Pec-Stretch_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '17961201-Standing-reach-up-back-rotation-stretch_Back': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/17961201-Standing-reach-up-back-rotation-stretch_Back_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f48: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762784234804_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f352: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769152272936_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f351: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769150539745_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f354: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769155015364_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f353: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769152818576_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f501: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776066015750_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f533: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1777362308272_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f534: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1777531234648_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f389: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770128532427_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f105: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763466281278_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f398: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770205652887_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f138: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763796264699_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  berbbeee: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/27941201-Burpee-(female)_Cardio_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f528: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776912441816_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f527: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1776911247439_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f123: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763594871486_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f151: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764057837682_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f147: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763983292085_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f148: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764054109198_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f150: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764054705673_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f121: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763593850762_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f41: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762574857189_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '06431301-Overhead-Triceps-Stretch_Upper-Arms': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f337: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768447898017_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f135: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763780166671_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '50531201-Child-Pose-(male)_Stretching_': {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/50531201-Child-Pose-(male)_Stretching__4x4-grid_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f132: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763776318150_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f237: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765342539873_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f130: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763696299516_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f350: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769129182878_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f338: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768448400003_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '10531301-Kneeling-Hip-Flexor-Stretch': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f44: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762589116384_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f55: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762906773610_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f174: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764332803077_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '06461301-Plyo-Side-Lunge-Stretch_Thighs': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f372: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769473192773_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '07451301-Slopes-Towards-Stretch_Back': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f169: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764204891809_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f382: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769929821568_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f15: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762153381824_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f71: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762999597839_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  battlerope_recorder: {
    mp4: 'https://tupian.xunjiapp.cn/xunjipro/01281201-Battling-Ropes_withnewxunji.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f421: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1770994850940_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f271: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766065246620_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f266: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765967060096_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f252: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765629240945_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f284: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766119538769_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f282: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766118794911_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f254: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765630112379_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f272: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766067431661_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f279: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766117935204_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f276: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766116703679_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f273: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766070062938_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f270: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766042235682_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f274: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766111874802_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f269: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766041955888_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f268: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766041576450_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f278: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766117661014_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f281: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766118502214_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f248: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765626497460_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f251: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765628885219_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f255: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765630409801_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f280: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766118230878_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f249: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765628303902_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f267: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766041281542_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f250: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1765628561623_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '12711301-Chest-and-Front-of-Shoulder-Stretch': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f215: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764993263983_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f14: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762152513105_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f46: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762745506848_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f47: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1762748470566_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f97: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763212787847_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f98: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763277357153_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f101: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763378012108_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f102: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763378266280_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f107: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763467376347_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f122: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763594213384_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f127: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763691198986_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f126: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763690932438_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f134: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763778245865_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f133: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1763778069128_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f149: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764054476047_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f168: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764204015507_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f175: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764388711930_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f178: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764469841270_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f336: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1768447633826_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f373: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769476320161_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f377: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1769861375245_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  '06921301-Seated-Single-Leg-Hamstring-Stretch': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '07941301-Standing-Lateral-Stretch_Back': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '10521301-Fixed-Bar-Back-Stretch': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '10591301-Standing-Quadriceps-Stretch': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '14051301-Back-Pec-Stretch_Back': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '14881301-Shoulder-Stretch-Behind-the-Back': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '19111301-Raised-Leg-Knee-Flexor-Stretch': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '19801301-Across-Chest-Shoulder-Stretch_Back': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '22001301-Roll-Hip-Thrust_Hips_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '02491301-Cat-Stretch_Waist_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  '22011301-Roll-Recumbent-Hip-External-Rotator-and-Hip-Extensor-Stretch-(CrossedLeg)_Hips_180.gif': {
    mp4: undefined,
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f205: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1764843280042_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f285: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766119763959_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f283: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766119250764_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
  f_s_f275: {
    mp4: 'https://tupian.xunjiapp.cn/xunji_bunny/1766115355550_bunny.mp4',
    gif: undefined,
    fallbackKey: undefined,
  },
}
