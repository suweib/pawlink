import { ref } from 'vue'
import {
  LayoutDashboard, UserRoundCheck, ClipboardList, Users, PawPrint, Shapes,
  MessagesSquare, BookOpenText, ChartNoAxesCombined, Database, FlaskConical
} from '@lucide/vue'

export const groups = [
  { title:'工作台', items:[
    ['home','业务总览',LayoutDashboard],
    ['applications','入驻审核',UserRoundCheck],
    ['tasks','任务与订单',ClipboardList],
  ]},
  { title:'平台管理', items:[
    ['users','账号管理',Users], ['pets','宠物档案',PawPrint],
    ['categories','服务类别',Shapes], ['reviews','评价管理',MessagesSquare],
    ['articles','养护知识',BookOpenText],
  ]},
  { title:'数据中心', items:[
    ['local','本地业务统计',ChartNoAxesCombined], ['sample','公开样本分析',Database],
    ['experiment','推荐实验',FlaskConical],
  ]},
]
export const taskStatus = {
  OPEN:'待接单', ACCEPTED:'已接单', ACTIVE:'服务中', CONFIRM:'待确认', DONE:'已完成', CANCELLED:'已取消'
}
export const reviewStatus = { PENDING:'待审核', APPROVED:'已通过', REJECTED:'已驳回' }
export const events = {
  VIEW:'浏览', FAVORITE:'收藏', UNFAVORITE:'取消收藏', PUBLISH:'发布', ACCEPT:'接单',
  START:'开始服务', FINISH:'提交完成', CONFIRM:'确认完成', CANCEL:'取消', REVIEW:'评价'
}
export const account = ref(null)
export const pending = ref(null)
export const lastUpdate = ref('')
export const loading = ref(false)
export const number = n => n == null ? '—' : Number(n).toLocaleString('zh-CN')
export const percent = n => n == null ? '—' : (n * 100).toFixed(2) + '%'
export function clearSession() {
  account.value = null
  pending.value = null
  lastUpdate.value = ''
  loading.value = false
  sessionStorage.removeItem('pawToken')
}
export async function request(path, body) {
  const token = sessionStorage.getItem('pawToken')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 20000)
  try {
    const response = await fetch('/api/' + path, {
      headers: {
        ...(token && { Authorization:'Bearer ' + token }),
        ...(body && { 'Content-Type':'application/json' })
      },
      ...(body && { method:'POST', body:JSON.stringify(body) }),
      cache:'no-store', signal:controller.signal
    })
    const result = await response.json().catch(() => null)
    if (response.status === 401 && token && token === sessionStorage.getItem('pawToken')) clearSession()
    if (!response.ok) throw new Error(result?.message || '请求失败，请检查服务连接后重试')
    if (result == null) throw new Error('未收到有效数据，请检查服务连接')
    return result
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('请求超时，请刷新页面核对操作结果')
    if (err instanceof TypeError) throw new Error('无法连接服务器，请检查网络后重试')
    throw err
  } finally {
    clearTimeout(timer)
  }
}
export function updated() {
  lastUpdate.value = new Date().toLocaleTimeString('zh-CN', { hour12:false })
}
