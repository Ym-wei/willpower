/**
 * Gitee 私有仓库云端备份
 * 用仓库 API 直接写 JSON 文件，比代码片段（Gist）限制大得多：
 *   - 单文件最大 50MB，单仓库最大 500MB
 *   - 每次写入生成一个 commit，天然带版本历史
 * 文档: https://gitee.com/api/v5/swagger
 */

const TOKEN_KEY = 'gitee_repo_token'
const OWNER_KEY = 'gitee_repo_owner'
const REPO_KEY = 'gitee_repo_name'
const FILE_PATH = 'willpower-data.json'

const GITEE_API = 'https://gitee.com/api/v5'

const getToken = () => String(uni.getStorageSync(TOKEN_KEY) || '').trim()
const getOwner = () => String(uni.getStorageSync(OWNER_KEY) || '').trim()
const getRepo = () => String(uni.getStorageSync(REPO_KEY) || '').trim()

export const hasRepoBound = () => !!getToken() && !!getOwner() && !!getRepo()

export interface RepoConfig {
  token: string
  owner: string
  repo: string
}

export const getRepoConfig = (): RepoConfig => ({
  token: getToken(),
  owner: getOwner(),
  repo: getRepo(),
})

export const saveRepoConfig = (cfg: Partial<RepoConfig>) => {
  if (cfg.token) uni.setStorageSync(TOKEN_KEY, cfg.token.trim())
  if (cfg.owner) uni.setStorageSync(OWNER_KEY, cfg.owner.trim())
  if (cfg.repo) uni.setStorageSync(REPO_KEY, cfg.repo.trim())
}

export const clearRepoConfig = () => {
  uni.removeStorageSync(TOKEN_KEY)
  uni.removeStorageSync(OWNER_KEY)
  uni.removeStorageSync(REPO_KEY)
}

/** uni.request Promise 封装 */
type UniMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
const http = <T = any>(
  url: string,
  method: UniMethod = 'GET',
  header?: Record<string, string>,
  data?: any,
): Promise<{ statusCode: number; data: T }> =>
  new Promise((resolve, reject) => {
    uni.request({
      url,
      method,
      header,
      data,
      timeout: 15000,
      success: (res: any) => resolve(res),
      fail: (err: any) => {
        const msg = String(err?.errMsg || err || '')
        if (/fail|error|timeout/i.test(msg)) {
          reject(new Error(`网络请求失败：${msg}`))
        } else {
          reject(new Error(msg))
        }
      },
    })
  })

const parseData = (raw: any) => {
  if (raw == null) return null
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw)
    } catch {
      return raw
    }
  }
  return raw
}

/** Gitee token 拼到 query */
const withToken = (url: string, token: string) => {
  const sep = url.includes('?') ? '&' : '?'
  return `${url}${sep}access_token=${encodeURIComponent(token)}`
}

/** 错误处理 */
const handleRes = (res: { statusCode: number; data: any }) => {
  if (res.statusCode === 401) throw new Error('token 无效或已过期')
  if (res.statusCode === 403) throw new Error('token 无权限访问该仓库')
  if (res.statusCode === 404) throw new Error('仓库或文件不存在，请检查 owner 和仓库名')
  if (res.statusCode === 204) return null
  if (res.statusCode >= 500) {
    const text = typeof res.data === 'string' ? res.data : JSON.stringify(res.data || {})
    throw new Error(`Gitee 服务异常 ${res.statusCode}：${text.slice(0, 120)}`)
  }
  if (res.statusCode < 200 || res.statusCode >= 300) {
    const text = typeof res.data === 'string' ? res.data : JSON.stringify(res.data || {})
    throw new Error(`Gitee 返回 ${res.statusCode}：${text.slice(0, 200)}`)
  }
  return parseData(res.data)
}

/** base64 编码 JSON 字符串（兼容 Android 低版本，不用 TextEncoder） */
const toBase64 = (str: string) => {
  // 把字符串转成 ArrayBuffer（UTF-8 手动编码）
  const bytes: number[] = []
  for (let i = 0; i < str.length; i++) {
    let code = str.charCodeAt(i)
    if (code <= 0x7f) {
      bytes.push(code)
    } else if (code <= 0x7ff) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f))
    } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
      const next = str.charCodeAt(i + 1)
      if (next >= 0xdc00 && next <= 0xdfff) {
        code = 0x10000 + ((code - 0xd800) << 10) + (next - 0xdc00)
        bytes.push(
          0xf0 | (code >> 18),
          0x80 | ((code >> 12) & 0x3f),
          0x80 | ((code >> 6) & 0x3f),
          0x80 | (code & 0x3f),
        )
        i++
        continue
      }
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f))
    } else {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f))
    }
  }
  const arr = new Uint8Array(bytes.length)
  for (let i = 0; i < bytes.length; i++) arr[i] = bytes[i]
  return uni.arrayBufferToBase64(arr.buffer).replace(/\s+/g, '')
}

/** base64 解码回 JSON 字符串 */
const fromBase64 = (b64: string) => {
  const arr = uni.base64ToArrayBuffer(b64)
  const bytes = new Uint8Array(arr)
  // UTF-8 手动解码回字符串
  let str = ''
  let i = 0
  while (i < bytes.length) {
    const b = bytes[i++]
    if (b <= 0x7f) {
      str += String.fromCharCode(b)
    } else if (b <= 0xdf) {
      str += String.fromCharCode(((b & 0x1f) << 6) | (bytes[i++] & 0x3f))
    } else if (b <= 0xef) {
      str += String.fromCharCode(((b & 0x0f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f))
    } else {
      // 4 字节 UTF-8 → surrogate pair
      const code = ((b & 0x07) << 18) | ((bytes[i++] & 0x3f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f)
      const u = code - 0x10000
      str += String.fromCharCode(0xd800 | (u >> 10), 0xdc00 | (u & 0x3ff))
    }
  }
  return str
}

const fmtTime = (iso: string) => {
  try {
    const d = new Date(iso)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  } catch {
    return iso
  }
}

/** 验证 token 并解析 owner（调用 /user 接口） */
export const verifyRepoToken = async (token?: string): Promise<string> => {
  const t = (token ?? getToken()).trim()
  if (!t) throw new Error('token 为空')
  try {
    const res = await http(withToken(`${GITEE_API}/user`, t), 'GET')
    if (res.statusCode !== 200) throw new Error(`token 无效（HTTP ${res.statusCode}）`)
    const data: any = parseData(res.data)
    if (!data?.login) throw new Error('返回数据异常')
    return data.login as string
  } catch (e: any) {
    if (/网络请求失败|timeout/i.test(e?.message || '')) {
      throw new Error('无法连接 Gitee，请检查网络或 Clash 代理')
    }
    throw e
  }
}

/** 验证仓库是否存在（GET 一次看有没有 404） */
export const verifyRepo = async (owner: string, repo: string, token?: string) => {
  const t = (token ?? getToken()).trim()
  const res = await http(withToken(`${GITEE_API}/repos/${owner}/${repo}`, t), 'GET')
  if (res.statusCode === 404) throw new Error(`仓库 ${owner}/${repo} 不存在`)
  if (res.statusCode !== 200) throw new Error(`仓库访问失败 HTTP ${res.statusCode}`)
  return true
}

/**
 * 导出备份到私有仓库
 * - 文件不存在 → 创建（PUT 不带 sha）
 * - 文件已存在 → 更新（PUT 带 sha，生成新 commit）
 */
export const exportToRepo = async (json: string) => {
  const { token, owner, repo } = getRepoConfig()
  if (!token) throw new Error('请先绑定 Gitee token')
  if (!owner || !repo) throw new Error('请先填写仓库信息')

  // 先检查文件是否存在（拿 sha）
  let sha: string | undefined
  try {
    const existRes = await http(
      withToken(`${GITEE_API}/repos/${owner}/${repo}/contents/${FILE_PATH}`, token),
      'GET',
    )
    if (existRes.statusCode === 200) {
      const f: any = parseData(existRes.data)
      sha = f?.sha
    } else if (existRes.statusCode !== 404) {
      handleRes(existRes)
    }
  } catch (e: any) {
    // 仓库不存在直接报错
    if (/仓库不存在|404/i.test(e?.message || '')) throw e
    // 网络错误透传
    throw e
  }

  const pad = (n: number) => String(n).padStart(2, '0')
  const d = new Date()
  const ts = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  const message = `willpower-backup ${ts}`

  // Gitee 规则：POST 新建（不带 sha），PUT 更新（必须带 sha）
  const isCreate = !sha
  const method: UniMethod = isCreate ? 'POST' : 'PUT'

  // 用 form body（x-www-form-urlencoded），和 Gitee 官方 blog 一致
  const formParts: string[] = [
    `access_token=${encodeURIComponent(token)}`,
    `message=${encodeURIComponent(message)}`,
    `content=${encodeURIComponent(toBase64(json))}`,
    `branch=master`,
  ]
  if (!isCreate) formParts.push(`sha=${encodeURIComponent(sha!)}`)

  const url = withToken(
    `${GITEE_API}/repos/${owner}/${repo}/contents/${encodeURIComponent(FILE_PATH)}`,
    token,
  )
  const res = await http(url, method, { 'content-type': 'application/x-www-form-urlencoded' }, formParts.join('&'))
  const result = handleRes(res) as any

  const commitSha = result?.commit?.sha || ''
  const htmlUrl = `https://gitee.com/${owner}/${repo}/blob/master/${FILE_PATH}`

  return {
    commitSha,
    message,
    updatedAt: fmtTime(d.toISOString()),
    htmlUrl,
    isUpdate: !!sha,
  }
}

export interface RepoBackupItem {
  commitSha: string
  message: string
  updatedAt: string
}

/** 列出备份历史（查 commits 记录），path 默认 FILE_PATH */
export const listRepoBackups = async (filePath?: string): Promise<RepoBackupItem[]> => {
  const { token, owner, repo } = getRepoConfig()
  if (!token) throw new Error('请先绑定 Gitee token')
  if (!owner || !repo) throw new Error('请先填写仓库信息')

  const path = filePath || FILE_PATH
  const res = await http(
    withToken(
      `${GITEE_API}/repos/${owner}/${repo}/commits?path=${encodeURIComponent(path)}&per_page=10`,
      token,
    ),
    'GET',
  )
  const list = handleRes(res) as any[]
  if (!list || !list.length) return []

  return list.map((c: any) => ({
    commitSha: c.sha,
    message: c.commit?.message || '',
    updatedAt: fmtTime(c.commit?.committer?.date || c.commit?.author?.date || ''),
  }))
}

/** 从仓库读取备份（当前最新版本） */
export const fetchRepoContent = async (): Promise<string> => {
  const { token, owner, repo } = getRepoConfig()
  if (!token) throw new Error('请先绑定 Gitee token')
  if (!owner || !repo) throw new Error('请先填写仓库信息')

  const res = await http(
    withToken(
      `${GITEE_API}/repos/${owner}/${repo}/contents/${encodeURIComponent(FILE_PATH)}`,
      token,
    ),
    'GET',
  )
  if (res.statusCode === 404) throw new Error('云端还没有备份')
  const file = handleRes(res) as any
  if (!file?.content) throw new Error('文件内容为空')
  return fromBase64(String(file.content))
}

/** 从某个历史 commit 恢复（通过 GET /repos/:owner/:repo/raw/:sha/:path） */
export const fetchRepoContentAtCommit = async (commitSha: string): Promise<string> => {
  const { token, owner, repo } = getRepoConfig()
  const res = await http(
    withToken(
      `${GITEE_API}/repos/${owner}/${repo}/raw/${commitSha}/${encodeURIComponent(FILE_PATH)}`,
      token,
    ),
    'GET',
  )
  if (res.statusCode !== 200) throw new Error('读取历史版本失败')
  // raw 接口返回原始文本，不是 base64
  const raw = typeof res.data === 'string' ? res.data : String(res.data || '')
  return raw
}

export interface RepoFileItem {
  name: string   // 文件名，如 willpower-data.json
  path: string   // 完整路径，如 willpower-data.json
  sha: string
  size: number
  updatedAt: string
}

/** 列出仓库根目录所有 JSON 文件（供导入时选文件） */
export const listRepoRoot = async (): Promise<RepoFileItem[]> => {
  const { token, owner, repo } = getRepoConfig()
  if (!token) throw new Error('请先绑定 Gitee token')
  if (!owner || !repo) throw new Error('请先填写仓库信息')

  const res = await http(
    withToken(`${GITEE_API}/repos/${owner}/${repo}/contents/`, token),
    'GET',
  )
  if (res.statusCode === 404) return []
  const list = handleRes(res) as any[]
  if (!Array.isArray(list)) return []

  // 只留 JSON 文件
  return list
    .filter((f: any) => f?.type === 'file' && /\.json$/i.test(f?.name || ''))
    .map((f: any) => ({
      name: f.name,
      path: f.path || f.name,
      sha: f.sha || '',
      size: f.size || 0,
      updatedAt: f.updated_at ? fmtTime(f.updated_at) : '',
    }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

/** 读取仓库里任意文件的最新内容（base64 解码返回文本） */
export const fetchRepoFile = async (filePath: string): Promise<string> => {
  const { token, owner, repo } = getRepoConfig()
  if (!token) throw new Error('请先绑定 Gitee token')
  if (!owner || !repo) throw new Error('请先填写仓库信息')

  const res = await http(
    withToken(
      `${GITEE_API}/repos/${owner}/${repo}/contents/${encodeURIComponent(filePath)}`,
      token,
    ),
    'GET',
  )
  if (res.statusCode === 404) throw new Error(`文件 ${filePath} 不存在`)
  const file = handleRes(res) as any
  if (!file?.content) throw new Error('文件内容为空')
  return fromBase64(String(file.content))
}
