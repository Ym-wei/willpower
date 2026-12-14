/*
 * @Author: zhongzhixin
 * @Date: 2023-06-15 15:37:07
 * @LastEditors: zhongzhixin
 * @LastEditTime: 2023-06-15 16:06:59
 */
const OSS = require('ali-oss')

const accessKeyId = process.env.OSS_ACCESS_KEY_ID
const accessKeySecret = process.env.OSS_ACCESS_KEY_SECRET
const region = process.env.OSS_REGION || 'oss-cn-shenzhen'
const bucket = process.env.OSS_BUCKET || 'zp-test'

const client = new OSS({
  region,
  accessKeyId,
  accessKeySecret,
  bucket
})

const ossUrl = `https://${bucket}.${region}.aliyuncs.com`

const putOSS = async (ossPath, localFile) => {
  if (!accessKeyId || !accessKeySecret) {
    console.log(`未配置 OSS_ACCESS_KEY_ID / OSS_ACCESS_KEY_SECRET，跳过上传：${localFile}`)
    return
  }
  try {
    await client.put(ossPath, localFile)
    console.log(`${localFile}上传成功：${ossUrl}/${ossPath}`)
  } catch (err) {
    console.log(err)
  }
}

module.exports = {
  putOSS
}

