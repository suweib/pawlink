const {baseURL} = require('../config')
const KEY = 'pawlink.session'
let redirecting = false
function clear() {
  wx.removeStorageSync(KEY)
  Object.assign(getApp().globalData, {user:null, taskRole:'', newPetId:null})
}
function logout() {
  clear()
  if (redirecting) return
  redirecting = true
  wx.reLaunch({url:'/pages/login/index',complete(){ redirecting = false }})
}
function token() { return wx.getStorageSync(KEY) }
function save(result) {
  if (!result.token || result.user.role !== 'USER') throw Error('管理员请使用网页后台')
  wx.setStorageSync(KEY,result.token)
  getApp().globalData.user = result.user
}
function request(path, method='GET', data) {
  const t = token()
  return new Promise((resolve,reject) => wx.request({
    url:baseURL+path, method, data, timeout:15000,
    header: t ? {Authorization:'Bearer '+t} : {},
    success(res) {
      if(t && t !== token()) return reject(Error('账号已切换'))
      if (res.statusCode >= 200 && res.statusCode < 300) return resolve(res.data)
      if (res.statusCode===401 && t) logout()
      const err = Error((res.data && res.data.message) || '请求未完成，请稍后重试')
      err.status = res.statusCode
      reject(err)
    },
    fail() { reject(Error('连接失败，请检查网络和服务地址')) }
  }))
}
async function me() {
  const u = await request('/me')
  if(u.role !== 'USER') { logout(); throw Error('管理员请使用网页后台') }
  getApp().globalData.user = u
  return u
}
module.exports = {get: request, post:(path,body={})=>request(path,'POST',body),
  del:path=>request(path,'DELETE'), me, save, token, logout, clear}
