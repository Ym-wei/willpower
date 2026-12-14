const fs = require('fs')
const { platform } = process
const package = require('../package.json')

const modifyKeys = (obj, modifyFunction) => {
  const keys = Object.keys(obj);
  const newKeys = keys.map(key => modifyFunction(key));

  const newObj = {};
  keys.forEach((key, index) => {
    const newKey = newKeys[index];
    newObj[newKey] = obj[key];
    delete obj[key]; // 删除旧的键值对以避免重复
  });

  return Object.assign(obj, newObj); // 合并新旧对象
}
const dependenciesKeys = modifyKeys(package.dependencies, key => {
  const platformMap = {
    win32: 'esbuild-windows-64',
    darwin: 'esbuild-darwin-64'
  }
  if (['esbuild-linux-64', 'esbuild-darwin-64', 'esbuild-windows-64'].includes(key)){
    return platformMap[platform] || 'esbuild-linux-64'
  } else {
     return key
  }
})
package.dependencies = dependenciesKeys
const packageJSON = JSON.stringify(package, null, 2)
 // 写入文件
 fs.writeFileSync(__dirname + '/../package.json', packageJSON, {
  encoding: 'utf-8'
})
