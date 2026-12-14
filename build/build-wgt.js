/*
 * @Author: zhongzhixin
 * @Date: 2023-06-14 14:47:04
 * @LastEditors: zhongzhixin
 * @LastEditTime: 2025-02-24 14:54:59
 */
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

const { putOSS } = require('./upToOss')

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


// 上传至OSS

tarStream
  .pipe(fs.createWriteStream(targetFile)).on('finish', upToOss)

// 上传至OSS

function upToOss() {

  const ossBasePath = 'zpApk'

  putOSS(`${ossBasePath}/${app.versionName}/will-${app.wgtVersion}_${buildTypeName}.wgt`, targetFile)

}

