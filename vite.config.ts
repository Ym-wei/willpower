/*
 * @Author: zhongzhixin
 * @Date: 2023-04-17 09:54:00
 * @LastEditors: zhongzhixin
 * @LastEditTime: 2025-06-07 23:49:54
 */
import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
import { V3_URL, SIT_URL } from './src/shared/api/config'

// const target = V3_URL
const target = SIT_URL
const path = require('path')

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [uni()],
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `
          @import "@/uni.scss";
          @import "@/style/var/index.scss";
        `,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.join(__dirname, 'src'),
    },
  },
  server: {
    port: 8090,
    host: true,
    open: false,
    proxy: {
      '/api': {
        target,
        changeOrigin: true,
        rewrite: (p: any) => p.replace(/^\/api/, ''),
      },
      // 天气接口代理：浏览器不允许自定义 Referer，由 dev server 补上
      '/weather-api': {
        target: 'http://d1.weather.com.cn',
        changeOrigin: true,
        headers: {
          Referer: 'http://www.weather.com.cn/',
        },
        rewrite: (p: any) => p.replace(/^\/weather-api/, ''),
      },
      // 彩云天气代理：浏览器直连会被 CORS 拦截
      '/caiyun-api': {
        target: 'https://api.caiyunapp.com',
        changeOrigin: true,
        rewrite: (p: any) => p.replace(/^\/caiyun-api/, ''),
      },
    },
  },
})
