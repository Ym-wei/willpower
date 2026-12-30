const fs = require('fs')
const path = require('path')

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

const { execSync } = require('child_process')

const app = require('../src/app.json')
const manifest = require('../src/manifest.json')
const isProd = process.env.NODE_ENV === 'production'
const buildTypeName = isProd ? 'release' : 'test'

// uni build 需要 Node 18+，提前给出明确提示，避免 ??= 语法报错
const nodeMajor = Number(process.versions.node.split('.')[0])
if (nodeMajor < 18) {
  console.error(`当前 Node 版本为 ${process.versions.node}，请先切换到 Node 18+（例如 nvm use 18）`)
  process.exit(1)
}

if (app.versionName !== manifest.versionName) {
  console.log('manifest.json和app.json的versionName不一致，请检查')
  return
}

if (app.versionCode !== manifest.versionCode) {
  console.log('manifest.json和app.json的versionCode不一致，请检查')
  return
}


// 修改版本名
let wgtVersion = app.wgtVersion

wgtVersion += 1

app.wgtVersion = wgtVersion
manifest.wgtVersion = wgtVersion

console.log('====================');
console.log('newWgtVersion：' + app.wgtVersion);
console.log('====================');

const appJSON = JSON.stringify(app, null, 2)
const manifestJSON = JSON.stringify(manifest, null, 2)

// 替换项目版本名
const replaceFiles = [{
  path: '../src/app.json',
  name: 'app.json',
  content: appJSON
}, {
  path: '../src/manifest.json',
  name: 'manifest.json',
  content: manifestJSON
}]

replaceFiles.forEach(file => {
  fs.writeFileSync(__dirname + '/' + file.path, file.content, {
    encoding: 'utf-8'
  })
  console.log(file.name + ': 替换成功');
})

// 打包资源
if (isProd){
  console.log(execSync(`yarn build:app-android`, { encoding: 'utf-8', stdio: 'inherit'}))
} else {
  console.log(execSync(`yarn build:app-android-test`, { encoding: 'utf-8', stdio: 'inherit'}))
}

// wgt
const compressing = require('compressing');

const tarStream = new compressing.zip.Stream();
const targetPath = path.join(__dirname, '../platforms/android/zpmall/src/main/assets/apps/__UNI__C7231BC/www')
const targetFile = path.join(__dirname, '../www.wgt')

// tarStream.addEntry(targetPath);
let paths = fs.readdirSync(targetPath);
paths.forEach(function (item) {
  let fPath = path.join(targetPath, item);
  tarStream.addEntry(fPath);
});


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
    const existRes = await fetch(`${apiBase}${encodedPath}?${tokenQuery}`, { method: 'GET' })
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

// 上传当前 wgt 与更新索引 wgt/latest.json，App 启动时直接读它判断版本
const uploadWgtToGitee = async () => {
  const { token, owner, repo, branch } = getGiteeConfig()
  const repoPath = `wgt/${app.versionName}/willpower-${app.wgtVersion}_${buildTypeName}.wgt`
  const contentBase64 = fs.readFileSync(targetFile).toString('base64')
  const uploaded = await putGiteeFile(
    repoPath,
    contentBase64,
    `update wgt ${app.versionName} (${app.wgtVersion})`,
  )
  if (!uploaded) return

  const latest = {
    versionName: app.versionName,
    wgtVersion: app.wgtVersion,
    wgtPath: repoPath,
    wgtDesc: '',
    updatedAt: new Date().toISOString(),
  }
  await putGiteeFile(
    'wgt/latest.json',
    Buffer.from(JSON.stringify(latest, null, 2)).toString('base64'),
    `update wgt latest (${app.wgtVersion})`,
  )

  const apiRawBase = `https://gitee.com/api/v5/repos/${owner}/${repo}/raw`
  console.log(`wgt 上传成功：${apiRawBase}/${repoPath}?ref=${branch}&access_token=${token}`)
  console.log(`更新索引：${apiRawBase}/wgt/latest.json?ref=${branch}&access_token=${token}`)
}

tarStream
  .pipe(fs.createWriteStream(targetFile))
  .on('finish', () => {
    uploadWgtToGitee().catch((err) => {
      console.error(err?.message || err)
      process.exitCode = 1
    })
  })

