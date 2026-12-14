/*
 * @Author: zhongzhixin
 * @Date: 2025-06-11 10:59:22
 * @LastEditors: zhongzhixin
 * @LastEditTime: 2025-06-11 14:48:27
 */
// config.upload.js
const { projectName, version, desc, projectCi } = require('./index')
const ci = require('miniprogram-ci')

const { execSync } = require('child_process')

;(async () => {
  try {
    console.log('------开始打包------')
    await execSync(`yarn build:mp-weixin`, { encoding: 'utf-8', stdio: 'inherit' })
    console.log('------打包结束------')
    console.log('------开始上传------')
    const uploadResult = await ci.upload({
      project: projectCi,
      version,
      desc: `${desc}`,
      robot: 2, // 本地部署机器人为 2,Jenkins部署机器人为 1
      setting: {
        minify: true,
      },
    })
    console.log('------上传成功------')
    console.log(uploadResult)
  } catch (error) {
    console.log('------上传失败------')
    console.error(error)
  } finally {
    console.log('------上传完成------')
  }
})()
