/**
 * 训练模板数据源：训记导入的内置种子 + 本地覆盖 + Gitee 备份。
 * 存取方式与 historySource 保持一致。
 */
import { TEMPLATE_SEED, type WorkoutTemplateSeed } from '../constant/templateSeed'
import { exportToRepo, fetchRepoFile } from './repoBackup'
import { syncTemplateColorToHistory } from './historySource'

export const TEMPLATE_FILE_PATH = 'willpower-templates.json'
const STORAGE_KEY = 'wp_templates_v1'
const FOLDER_KEY = 'wp_template_folders_v1'

export type WorkoutTemplate = WorkoutTemplateSeed

export interface TemplateFolder {
  id: string
  name: string
}

export interface TemplateFile {
  version: number
  /** 固定为 templates，用于识别文件类型 */
  scope: 'templates'
  exportedAt?: string
  count: number
  folders: TemplateFolder[]
  templates: WorkoutTemplate[]
}

let memory: WorkoutTemplate[] | null = null
let folderMemory: TemplateFolder[] | null = null

const readStorage = (): WorkoutTemplate[] | null => {
  try {
    const raw = uni.getStorageSync(STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(String(raw))
    return Array.isArray(data) ? (data as WorkoutTemplate[]) : null
  } catch {
    return null
  }
}

/** 当前模板：本地覆盖优先，否则使用训记导入种子 */
export const getTemplates = (): WorkoutTemplate[] => {
  if (!memory) memory = readStorage() || TEMPLATE_SEED.map((item) => ({ ...item }))
  return memory
}

export const getTemplate = (id: string): WorkoutTemplate | undefined =>
  getTemplates().find((item) => item.id === String(id))

const readFolders = (): TemplateFolder[] => {
  try {
    const raw = uni.getStorageSync(FOLDER_KEY)
    const data = raw ? JSON.parse(String(raw)) : []
    return Array.isArray(data) ? (data as TemplateFolder[]) : []
  } catch {
    return []
  }
}

const getStoredFolders = (): TemplateFolder[] => {
  if (!folderMemory) folderMemory = readFolders()
  return folderMemory
}

const persistFolders = (folders: TemplateFolder[]) => {
  folderMemory = folders
  uni.setStorageSync(FOLDER_KEY, JSON.stringify(folders))
}

/** 文件夹：先放用户新建的顺序，再补模板里出现但没登记的（未分组不放进文件夹列表） */
export const getTemplateFolders = (templates: WorkoutTemplate[] = getTemplates()): TemplateFolder[] => {
  const list: TemplateFolder[] = []
  const seen = new Set<string>()
  getStoredFolders().forEach((folder) => {
    if (!folder?.id || seen.has(folder.id)) return
    seen.add(folder.id)
    list.push({ id: folder.id, name: folder.name || '未命名文件夹' })
  })
  templates.forEach((template) => {
    if (template.folderId && !seen.has(template.folderId)) {
      seen.add(template.folderId)
      list.push({ id: template.folderId, name: template.folderName || '未命名文件夹' })
    }
  })
  return list
}

export const countTemplateSets = (template: WorkoutTemplate) =>
  template.movements.reduce((sum, movement) => sum + movement.sets.length, 0)

/** 模板容量：力量动作 weight × reps 求和（有氧动作的距离不计入） */
export const templateVolume = (template: WorkoutTemplate) =>
  template.movements.reduce((sum, movement) => {
    if (movement.cardio || movement.exetype === 'cardio') return sum
    return (
      sum +
      movement.sets.reduce((setSum, set) => {
        const weight = Number(set.weight) || 0
        const reps = Number(set.reps) || 0
        return setSum + weight * reps
      }, 0)
    )
  }, 0)

const persist = (templates: WorkoutTemplate[]) => {
  memory = templates
  uni.setStorageSync(STORAGE_KEY, JSON.stringify(templates))
}

/** 整份覆盖本地模板（备份恢复 / 后续编辑共用） */
export const saveTemplates = (templates: WorkoutTemplate[]) => {
  persist(templates)
  return templates
}

/** 新增或更新一个模板（按 id 覆盖） */
export const saveTemplate = (template: WorkoutTemplate) => {
  const list = getTemplates().slice()
  const index = list.findIndex((item) => item.id === template.id)
  const prev = index >= 0 ? list[index] : null
  if (index >= 0) list[index] = template
  else list.push(template)
  persist(list)
  // 修改已有模版配色时，历史训练里由该模版产生的记录同步换色
  if (prev && prev.color !== template.color) syncTemplateColorToHistory(template)
  return template
}

/** 新建空白模板 */
export const createTemplate = (input: {
  name: string
  folderId?: string
  folderName?: string
  color?: string
}): WorkoutTemplate => {
  const template: WorkoutTemplate = {
    id: String(Date.now()),
    name: input.name.trim() || '未命名模版',
    color: input.color || '#4c8bf5',
    folderId: input.folderId || '',
    folderName: input.folderName || '',
    order: 99,
    version: 1,
    movements: [],
  }
  return saveTemplate(template)
}

export const deleteTemplate = (id: string) => {
  const list = getTemplates().filter((item) => item.id !== String(id))
  persist(list)
  return list
}

/** 复制模板：插在原模板后面，名字加「副本」 */
export const duplicateTemplate = (id: string) => {
  const list = getTemplates().slice()
  const index = list.findIndex((item) => item.id === String(id))
  if (index < 0) return null
  const source = list[index]
  const copy: WorkoutTemplate = JSON.parse(JSON.stringify(source))
  copy.id = String(Date.now())
  copy.name = `${source.name} 副本`
  copy.version = 1
  list.splice(index + 1, 0, copy)
  persist(list)
  return copy
}

export const moveTemplate = (id: string, folderId: string, folderName: string) => {
  const template = getTemplate(id)
  if (!template) return null
  return saveTemplate({ ...template, folderId: folderId || '', folderName: folderName || '' })
}

export const createFolder = (name: string): TemplateFolder => {
  const folder: TemplateFolder = { id: `folder-${Date.now()}`, name: name.trim() || '新文件夹' }
  persistFolders([...getTemplateFolders(), folder])
  return folder
}

export const renameFolder = (id: string, name: string) => {
  const nextName = name.trim() || '未命名文件夹'
  persistFolders(getTemplateFolders().map((folder) => (folder.id === id ? { ...folder, name: nextName } : folder)))
  const list = getTemplates().map((template) =>
    template.folderId === id ? { ...template, folderName: nextName } : template
  )
  persist(list)
}

/** 删除文件夹：里面的模板回到「我的模版集」（未分组） */
export const deleteFolder = (id: string) => {
  persistFolders(getTemplateFolders().filter((folder) => folder.id !== id))
  const list = getTemplates().map((template) =>
    template.folderId === id ? { ...template, folderId: '', folderName: '' } : template
  )
  persist(list)
}

const parse = (text: string): WorkoutTemplate[] => {
  const data = JSON.parse(text) as TemplateFile | WorkoutTemplate[]
  const templates = Array.isArray(data) ? data : data.templates
  if (!Array.isArray(templates)) throw new Error('模板数据格式不正确')
  if (!Array.isArray(data) && Array.isArray(data.folders)) persistFolders(data.folders)
  return templates
}

/** 从仓库拉取 willpower-templates.json 覆盖本地 */
export const pullTemplates = async () => {
  const templates = parse(await fetchRepoFile(TEMPLATE_FILE_PATH))
  persist(templates)
  return templates
}

export const getTemplatesJson = () => {
  const templates = getTemplates()
  const data: TemplateFile = {
    version: 1,
    scope: 'templates',
    exportedAt: new Date().toISOString(),
    count: templates.length,
    folders: getTemplateFolders(templates),
    templates,
  }
  return JSON.stringify(data)
}

export const pushTemplates = () => exportToRepo(getTemplatesJson(), TEMPLATE_FILE_PATH)

export const restoreTemplates = (text: string) => {
  const templates = parse(text)
  persist(templates)
  return templates
}