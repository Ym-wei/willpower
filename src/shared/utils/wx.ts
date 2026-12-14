export const jumpService = () => {
  // #ifdef  MP-WEIXIN
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  wx.openCustomerServiceChat({
    extInfo: { url: 'https://work.weixin.qq.com/kfid/kfcbd0c5c08fa3ca34d' },
    corpId: 'wwa46c109193f676e0',
    success(res: any) {
      console.log(res, 'res ')
    },
  })
  // #endif
}

// 微信代理
export const wxProxy = (url: string, baseUrl: string) => {
  // #ifdef  MP-WEIXIN
  // const flag = false // false 才代理
  const flag = true // false 才代理
  if (flag) return url
  const obj = {
    // 代理的前缀
    proxyUrl: '/api/app/miniapp/order/driver/sign',
    // 地址
    target: 'http://192.168.1.116:8080/',
    pathRewrite: '/miniapp/order/driver/sign',
  }

  if (url.indexOf(obj.proxyUrl) > -1 && url.indexOf('sit') > -1) {
    const newUrl = url.replace(baseUrl, obj.target).replace(obj.proxyUrl, obj.pathRewrite)
    return newUrl
  } else {
    return url
  }
  // #endif
  return url
}
