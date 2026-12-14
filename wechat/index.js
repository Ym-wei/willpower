/*
 * @Author: zhongzhixin
 * @Date: 2025-06-11 10:56:49
 * @LastEditors: zhongzhixin
 * @LastEditTime: 2025-06-11 14:37:58
 */
// index.js
const ci = require('miniprogram-ci')
const appid = require('./project.config.json').appid
const pkg = require('../package.json')

const desc = '小程序上传'
const NODE_ENV = process.env.NODE_ENV === 'production' ? 'release' : 'test'
console.log('------小程序环境------', NODE_ENV)
const path = process.cwd() + `/dist/${NODE_ENV === 'release' ? 'build' : 'dev'}/mp-weixin`
const projectCi = new ci.Project({
  appid,
  type: 'miniProgram',
  projectPath: path,
  privateKeyPath: process.cwd() + '/wechat/private.wx4a16d4c51cae38e7.key',
  ignores: ['node_modules/**/*'],
})

module.exports = {
  projectName: pkg.name, // 项目名，用于后台设置的账号密码匹配
  version: pkg.version, // 本次发布的版本号
  desc: `小程序环境：${NODE_ENV}`, // 上传备注信息
  projectCi,
}
