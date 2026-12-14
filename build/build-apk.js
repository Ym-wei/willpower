/*
 * @Author: zhongzhixin
 * @Date: 2023-06-14 14:47:04
 * @LastEditors: zhongzhixin
 * @LastEditTime: 2025-02-24 11:17:35
 */
const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const { putOSS } = require('./upToOss')
 
const app = require('../src/app.json')
const manifest = require('../src/manifest.json')
const isProd = process.env.NODE_ENV === 'production'
const buildTypeName = isProd ? 'release' : 'test'
const apkPath = path.join(__dirname, '../', `platforms/android/zpmall/build/outputs/apk/release/`)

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
 
// 打包apk
console.log(execSync(`cd platforms/android && gradle assembleRelease`, { encoding: 'utf-8', stdio: 'inherit'}))
 
// 上传至OSS
const ossBasePath = `zpApk`

putOSS(`${ossBasePath}/zpmall/${app.versionName}/zp-mall-${app.versionName}_${buildTypeName}.apk`, `${apkPath}zp-mall-${app.versionName}_release.apk`)
putOSS(`${ossBasePath}/zpmall/${app.versionName}/output_${buildTypeName}.json`, `${apkPath}output-metadata.json`)

