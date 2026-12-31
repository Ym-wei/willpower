/*
 * @Author: zhongzhixin
 * @Date: 2023-06-14 14:47:04
 * @LastEditors: zhongzhixin
 * @LastEditTime: 2025-02-24 11:17:35
 */
const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

// 读取项目根目录 .env（不提交），已存在的环境变量优先
const envPath = path.join(__dirname, '../.env')
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .forEach((line) => {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)$/)
      if (!match || line.trim().startsWith('#')) return
      if (!process.env[match[1]]) {
        process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '')
      }
    })
}

const app = require('../src/app.json')
const manifest = require('../src/manifest.json')
const isProd = process.env.NODE_ENV === 'production'
const buildTypeName = isProd ? 'release' : 'test'

if (app.versionName !== manifest.versionName) {
  console.log('manifest.json和app.json的versionName不一致，请检查')
  return
}

if (app.versionCode !== manifest.versionCode) {
  console.log('manifest.json和app.json的versionCode不一致，请检查')
  return
}

// 修改版本名
let appVersionName = app.versionName.split('.')
let appVersion = Number(appVersionName.join(''))

appVersion += 1

app.versionName = `${appVersion}`.split('').join('.')
app.versionCode = appVersion
manifest.versionName = `${appVersion}`.split('').join('.')
manifest.versionCode = appVersion

console.log('====================');
console.log('newVersion：' + app.versionName + "." + app.versionCode);
console.log('====================');

const appJSON = JSON.stringify(app, null, 2)
const manifestJSON = JSON.stringify(manifest, null, 2)

// 替换项目版本名
const replaceFiles = [
  {
    path: 'app.json',
    content: appJSON,
  },
  {
    path: 'manifest.json',
    content: manifestJSON,
  },
]

replaceFiles.forEach((file) => {
  fs.writeFileSync(`${__dirname}/../src/${file.path}`, file.content, {
    encoding: 'utf-8',
  })
  console.log(`${file.path}: 替换成功`)
})

// 同步 Android 工程的 versionName / versionCode，否则 APK 实际版本号不会变化
const gradlePath = path.join(__dirname, '../platforms/android/zpmall/build.gradle')
if (fs.existsSync(gradlePath)) {
  const gradleText = fs
    .readFileSync(gradlePath, 'utf8')
    .replace(/versionCode\s+\d+/, `versionCode ${app.versionCode}`)
    .replace(/versionName\s+"[^"]*"/, `versionName "${app.versionName}"`)
  fs.writeFileSync(gradlePath, gradleText, 'utf8')
  console.log('build.gradle: 版本号同步成功')
}

// 打包资源前先清理上次的中间资源目录，避免 Windows 下旧文件被占用导致
// Gradle mergeReleaseAssets 删除目录失败（Unable to delete directory）
const cleanDir = (dir) => {
  try {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 })
  } catch (e) {
    console.log(`清理目录失败（继续构建）：${dir} ${e?.message || e}`)
  }
}
cleanDir(
  path.join(__dirname, '../platforms/android/zpmall/build/intermediates/assets/release'),
)

// 打包资源
if (isProd) {
  console.log(execSync('yarn build:app-android', { encoding: 'utf-8', stdio: 'inherit' }))
} else {
  console.log(execSync('yarn build:app-android-test', { encoding: 'utf-8', stdio: 'inherit' }))
}

// 打包APK
console.log(
  execSync('cd platforms/android && gradle assembleRelease', { encoding: 'utf-8', stdio: 'inherit' }),
)

// 上传至 Gitee 仓库（配置来自 .env：GITEE_TOKEN / GITEE_OWNER / GITEE_REPO / GITEE_BRANCH）
const getGiteeConfig = () => ({
  token: process.env.GITEE_TOKEN,
  owner: process.env.GITEE_OWNER,
  repo: process.env.GITEE_REPO,
  branch: process.env.GITEE_BRANCH || 'master',
})

const putGiteeFile = async (repoPath, contentBase64, message) => {
  const { token, owner, repo, branch } = getGiteeConfig()
  if (!token || !owner || !repo) {
    console.log(`未配置 GITEE_TOKEN / GITEE_OWNER / GITEE_REPO，跳过上传：${repoPath}`)
    return false
  }

  const apiBase = `https://gitee.com/api/v5/repos/${owner}/${repo}/contents/`
  const encodedPath = repoPath.split('/').map(encodeURIComponent).join('/')
  const tokenQuery = `access_token=${encodeURIComponent(token)}`

  // 先查询文件是否已存在，拿到 sha 用于更新
  let sha
  try {
    const existRes = await fetch(
      `${apiBase}${encodedPath}?${tokenQuery}&ref=${encodeURIComponent(branch)}`,
      { method: 'GET' },
    )
    if (existRes.ok) {
      const existData = await existRes.json()
      if (existData && existData.sha) sha = existData.sha
    }
  } catch (e) {
    // 文件不存在，忽略
  }

  const body = {
    access_token: token,
    content: contentBase64,
    message,
    branch,
    ...(sha ? { sha } : {}),
  }
  const res = await fetch(`${apiBase}${encodedPath}?${tokenQuery}`, {
    method: sha ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json;charset=UTF-8' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(`上传到 Gitee 失败（${repoPath}）：${res.status} ${data?.message || JSON.stringify(data)}`)
  }
  return true
}

const findApkFile = () => {
  const fileName = `willpower-${app.versionName}_release.apk`
  const candidates = [
    path.join(__dirname, '../platforms/android/zpmall/build/outputs/apk/release', fileName),
    path.join(__dirname, '../platforms/android/zpmall/outputs/apk/release', fileName),
    path.join(__dirname, '../platforms/android/build-rel/zpmall/outputs/apk/release', fileName),
    path.join(__dirname, '../platforms/android/build-alt/zpmall/outputs/apk/release', fileName),
  ]
    .filter((file) => fs.existsSync(file))
    .map((file) => ({ file, mtime: fs.statSync(file).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime)
  return candidates[0]?.file || ''
}

// 上传 APK 与更新索引 apk/latest.json，设置页「APK 版本更新」直接读取
const uploadApkToGitee = async () => {
  const { token, owner, repo, branch } = getGiteeConfig()
  if (!token || !owner || !repo) {
    console.log('未配置 GITEE_TOKEN / GITEE_OWNER / GITEE_REPO，跳过上传 APK')
    return
  }
  const apkFile = findApkFile()
  if (!apkFile) {
    console.log(`未找到 APK 产物：willpower-${app.versionName}_release.apk，跳过上传`)
    return
  }
  const apkSize = fs.statSync(apkFile).size
  if (apkSize > 50 * 1024 * 1024) {
    console.log(`APK 大小 ${(apkSize / 1024 / 1024).toFixed(2)} MB 超过 Gitee 单文件 50MB 限制，跳过上传`)
    return
  }

  const repoPath = `apk/${app.versionName}/willpower-${app.versionCode}_${buildTypeName}.apk`
  console.log(`正在上传 APK（${(apkSize / 1024 / 1024).toFixed(2)} MB）：${repoPath}`)
  const contentBase64 = fs.readFileSync(apkFile).toString('base64')
  const uploaded = await putGiteeFile(
    repoPath,
    contentBase64,
    `update apk ${app.versionName} (${app.versionCode})`,
  )
  if (!uploaded) return

  const latest = {
    versionName: app.versionName,
    versionCode: app.versionCode,
    apkPath: repoPath,
    apkDesc: process.env.APK_DESC || '',
    size: apkSize,
    updatedAt: new Date().toISOString(),
  }
  await putGiteeFile(
    'apk/latest.json',
    Buffer.from(JSON.stringify(latest, null, 2)).toString('base64'),
    `update apk latest (${app.versionName})`,
  )

  const apiRawBase = `https://gitee.com/api/v5/repos/${owner}/${repo}/raw`
  console.log(`APK 上传成功：${repoPath}`)
  console.log(`更新索引：apk/latest.json（${apiRawBase}/apk/latest.json?ref=${branch}）`)
}

uploadApkToGitee().catch((err) => {
  console.error(err?.message || err)
  process.exitCode = 1
})
