/**
 * Gitee 代码片段（Gist）云端备份
 * token 由用户粘贴绑定（本地存储，不硬编码）
 * Gitee 文档: https://gitee.com/api/v5/swagger
 * 全部用 uni.request 走原生 HTTP，兼容 VPN / 代理
 */

const TOKEN_KEY = 'gitee_gist_token'
const GIST_TAG = 'willpower-backup'
const GIST_FILENAME = 'willpower-data.json'

const getToken = () => String(uni.getStorageSync(TOKEN_KEY) || '').trim()

export const hasGistToken = () => !!getToken()

export const saveGistToken = (token: string) => {
  uni.setStorageSync(TOKEN_KEY, token.trim())
}

export const clearGistToken = () => {
  uni.removeStorageSync(TOKEN_KEY)
}

const GITEE_API = 'https://gitee.com/api/v5'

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

/** 把 uni.request 返回的 data 统一处理 */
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

/** Gitee token 拼到 query，而不是 header Authorization */
const withToken = (url: string, token: string) => {
  const sep = url.includes('?') ? '&' : '?'
  return `${url}${sep}access_token=${encodeURIComponent(token)}`
}

/** 测试 token 是否可用（拉取 /user） */
export const verifyGistToken = async (token?: string): Promise<string> => {
  const t = (token ?? getToken()).trim()
  if (!t) throw new Error('token 为空')
  try {
    const res = await http(withToken(`${GITEE_API}/user`, t), 'GET')
    if (res.statusCode === 401) throw new Error('token 无效，请重新粘贴')
    if (res.statusCode === 403) throw new Error('token 被 Gitee 拒绝')
    if (res.statusCode >= 500) throw new Error(`Gitee 服务异常（${res.statusCode}）`)
    if (res.statusCode !== 200) {
      const text = typeof res.data === 'string' ? res.data : JSON.stringify(res.data || {})
      throw new Error(`请求失败 HTTP ${res.statusCode}：${text.slice(0, 120)}`)
    }
    const data: any = parseData(res.data)
    if (!data?.login) throw new Error('返回数据异常')
    return data.login as string
  } catch (e: any) {
    if (/网络请求失败|NetworkError|timeout|load fail|ENOTFOUND|ECONNREFUSED/i.test(e?.message || '')) {
      throw new Error('无法连接 Gitee，请检查网络')
    }
    throw e
  }
}

interface GistFile {
  filename: string
  content: string
}

interface GistPayload {
  description: string
  public: boolean
  files: Record<string, GistFile>
}

const buildDescription = () => {
  const pad = (n: number) => String(n).padStart(2, '0')
  const d = new Date()
  const ts = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  return `${GIST_TAG}-${ts}`
}

/**
 * Gitee v5 接口：
 * - GET / DELETE: 参数拼 query，access_token 放 query
 * - POST / PATCH: form body (x-www-form-urlencoded)，access_token 既放 query 也放 body
 *   其中 files 字段的值必须是 JSON 字符串
 */
const giteeReq = async (
  path: string,
  token: string,
  method: UniMethod = 'GET',
  body?: any,
) => {
  const base = withToken(`${GITEE_API}${path}`, token)

  if (method === 'GET' || method === 'DELETE') {
    const qs = body != null
      ? Object.entries(body)
          .map(([k, v]) => `&${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
          .join('')
      : ''
    const res = await http(`${base}${qs}`, method)
    return handleGiteeRes(res)
  }

  // POST / PATCH: 把 body 对象转成 form 字符串，其中嵌套对象用 JSON.stringify
  const formParts: string[] = []
  formParts.push(`access_token=${encodeURIComponent(token)}`)
  if (body) {
    Object.entries(body).forEach(([k, v]) => {
      const val = typeof v === 'object' ? JSON.stringify(v) : String(v)
      formParts.push(`${encodeURIComponent(k)}=${encodeURIComponent(val)}`)
    })
  }

  const res = await http(base, method, { 'content-type': 'application/x-www-form-urlencoded' }, formParts.join('&'))
  return handleGiteeRes(res)
}

const handleGiteeRes = (res: { statusCode: number; data: any }) => {
  if (res.statusCode === 401) throw new Error('token 无效或已过期，请重新绑定')
  if (res.statusCode === 403) throw new Error('token 被 Gitee 拒绝')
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

/** 把 ISO 时间转成 "YYYY-MM-DD HH:mm:ss" */
const fmtTime = (iso: string) => {
  try {
    const d = new Date(iso)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  } catch {
    return iso
  }
}

/** 导出备份到 Gitee 代码片段（新建一个私有片段） */
export const exportToGist = async (json: string) => {
  const token = getToken()
  if (!token) throw new Error('请先绑定 Gitee token')
  const payload: GistPayload = {
    description: buildDescription(),
    public: false,
    files: {
      [GIST_FILENAME]: {
        filename: GIST_FILENAME,
        content: json,
      },
    },
  }
  const result: any = await giteeReq('/gists', token, 'POST', payload)
  return {
    id: result.id,
    description: result.description as string,
    updatedAt: fmtTime(result.updated_at || result.created_at),
    htmlUrl: result.html_url as string,
  }
}

export interface GistListItem {
  id: string
  description: string
  updatedAt: string
  html_url: string
}

/** 列出自己的备份片段（按 updated_at 倒序，过滤带 willpower-backup tag 的） */
export const listGistBackups = async (): Promise<GistListItem[]> => {
  const token = getToken()
  if (!token) throw new Error('请先绑定 Gitee token')
  const data: any[] =
    (await giteeReq('/gists', token, 'GET', {
      per_page: '30',
    })) || []
  return data
    .filter(
      (g: any) => typeof g.description === 'string' && g.description.includes(GIST_TAG),
    )
    .sort((a: any, b: any) =>
      String(b.updated_at || b.created_at || '').localeCompare(
        String(a.updated_at || a.created_at || ''),
      ),
    )
    .map((g: any) => ({
      id: g.id,
      description: g.description,
      updatedAt: fmtTime(g.updated_at || g.created_at),
      html_url: g.html_url,
    }))
}

/** 拉取某个片段的备份 JSON 内容 */
export const fetchGistContent = async (gistId: string): Promise<string> => {
  const token = getToken()
  if (!token) throw new Error('请先绑定 Gitee token')
  const result: any = await giteeReq(`/gists/${gistId}`, token, 'GET')
  const files = result?.files || {}
  const file = files[GIST_FILENAME] || Object.values(files)[0] as any
  if (!file?.content) throw new Error('这个片段里没有备份内容')
  return String(file.content)
}

/** 删除一个备份片段 */
export const deleteGistBackup = async (gistId: string) => {
  const token = getToken()
  if (!token) throw new Error('请先绑定 Gitee token')
  await giteeReq(`/gists/${gistId}`, token, 'DELETE')
}
