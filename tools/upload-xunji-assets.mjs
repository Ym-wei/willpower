#!/usr/bin/env node
/**
 * 把本地 xunji-assets 目录里的动作动图上传到 Gitee 私有仓库。
 *
 * 用法：
 *   node tools/upload-xunji-assets.mjs <token> [owner] [repo]
 *   环境变量：GITEE_TOKEN / GITEE_OWNER / GITEE_REPO
 *
 * 说明：
 *  - 走 Gitee contents API（和 App 里备份数据用的是同一套接口），不需要装 git
 *  - 只上传新增或内容变化的文件，已上传过的一次都不用重传
 *  - manifest.json 最后上传，保证 App 只有在图片都传完后才会切到新版本
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import readline from 'node:readline/promises'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ASSET_DIR = path.join(ROOT, 'xunji-assets')
const MARK = path.join(ROOT, '.xunji-assets-uploaded.json')
const API = 'https://gitee.com/api/v5'

const ask = async (q) => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  const v = await rl.question(q)
  rl.close()
  return v.trim()
}

const token = process.argv[2] || process.env.GITEE_TOKEN || (await ask('请输入 Gitee 私人令牌（token）：'))
const owner = process.argv[3] || process.env.GITEE_OWNER || 'ym-wei'
const repo = process.argv[4] || process.env.GITEE_REPO || 'willpower'

if (!token) {
  console.error('缺少 token')
  process.exit(1)
}

const sha1 = (buf) => crypto.createHash('sha1').update(buf).digest('hex')

const listFiles = (dir, rel = '') => {
  const out = []
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    const r = rel ? `${rel}/${e.name}` : e.name
    if (e.isDirectory()) out.push(...listFiles(p, r))
    else if (e.name !== 'manifest.json') out.push(r)
  }
  return out
}

const upload = async (rel, buf, sha) => {
  const url = `${API}/repos/${owner}/${repo}/contents/${encodeURIComponent(`xunji-assets/${rel}`)}?access_token=${encodeURIComponent(token)}`
  const body = new URLSearchParams({
    access_token: token,
    message: `chore(assets): ${rel}`,
    content: buf.toString('base64'),
    branch: 'master',
  })
  if (sha) body.set('sha', sha)
  const res = await fetch(url, { method: sha ? 'PUT' : 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body })
  return res
}

const remoteSha = async (rel) => {
  const url = `${API}/repos/${owner}/${repo}/contents/${encodeURIComponent(`xunji-assets/${rel}`)}?access_token=${encodeURIComponent(token)}`
  const res = await fetch(url)
  if (res.status === 404) return ''
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  return data?.sha || ''
}

const done = fs.existsSync(MARK) ? JSON.parse(fs.readFileSync(MARK, 'utf8')) : {}
const files = listFiles(ASSET_DIR).sort()
console.log(`仓库 ${owner}/${repo}，待检查 ${files.length} 个文件`)

let idx = 0
let ok = 0
let skip = 0
let fail = 0
const queue = files.slice()

const worker = async () => {
  for (;;) {
    const i = idx++
    if (i >= queue.length) return
    const rel = queue[i]
    const buf = fs.readFileSync(path.join(ASSET_DIR, rel))
    const hash = sha1(buf)
    if (done[rel] === hash) {
      skip++
      continue
    }
    try {
      let res = await upload(rel, buf)
      if (!res.ok) {
        const text = await res.text().catch(() => '')
        // 已存在 → 取 sha 后更新
        if (/exists|已存在|400|409/.test(text) || res.status === 400) {
          const sha = await remoteSha(rel)
          if (!sha) throw new Error(text.slice(0, 120))
          res = await upload(rel, buf, sha)
        }
        if (!res.ok) throw new Error((await res.text().catch(() => '')).slice(0, 160))
      }
      done[rel] = hash
      ok++
      if (ok % 50 === 0) {
        fs.writeFileSync(MARK, JSON.stringify(done, null, 1))
        console.log(`  已上传 ${ok}，跳过 ${skip}`)
      }
    } catch (e) {
      fail++
      console.log(`  失败 ${rel}: ${String(e.message || e).slice(0, 120)}`)
    }
  }
}

const started = Date.now()
await Promise.all(Array.from({ length: 4 }, worker))

// 最后传 manifest，App 检测到版本变化才会清旧缓存
try {
  const buf = fs.readFileSync(path.join(ASSET_DIR, 'manifest.json'))
  const rel = 'manifest.json'
  const sha = await remoteSha(rel)
  const res = await upload(rel, buf, sha || undefined)
  if (res.ok) {
    done[rel] = sha1(buf)
    console.log('manifest.json 已更新')
  } else {
    console.log('manifest 上传失败', await res.text().catch(() => ''))
  }
} catch (e) {
  console.log('manifest 上传失败', e.message)
}

fs.writeFileSync(MARK, JSON.stringify(done, null, 1))
console.log(`完成：新增/更新 ${ok}，跳过 ${skip}，失败 ${fail}，用时 ${Math.round((Date.now() - started) / 1000)}s`)
if (fail) {
  console.log('有失败项：重新运行本命令即可续传，只会补传失败的文件')
  process.exit(2)
}
