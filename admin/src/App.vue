<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElButton, ElConfigProvider, ElInput, ElMessage, ElMessageBox } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { UserRound, KeyRound, LogOut, RefreshCw, Menu, Bell, ChevronRight, CalendarDays } from '@lucide/vue'
import { groups, account, request, clearSession, pending, lastUpdate, loading } from './model'

const route = useRoute()
const router = useRouter()
const checking = ref(true)
const demo = ref(false)
const signingIn = ref(false)
const login = ref('')
const password = ref('')
const error = ref('')
const expanded = ref(false)
const refresh = ref(0)
const date = new Date().toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric',weekday:'long'})
async function start(user) {
  if (user.role !== 'ADMIN' || !user.enabled) {
    await request('logout', {}).catch(() => {})
    clearSession()
    throw new Error('请使用已启用的管理员账号登录')
  }
  account.value = user
  if (!['home','local','sample','experiment','applications'].includes(route.name)) {
    request('admin/applications').then(rows => {
      pending.value = rows.filter(a => a.status === 'PENDING').length
    }).catch(() => {})
  }
}
async function signIn() {
  if (signingIn.value) return
  error.value = ''
  signingIn.value = true
  try {
    const result = await request('login', {account:login.value.trim(), password:password.value})
    sessionStorage.setItem('pawToken',result.token)
    await start(result.user)
    password.value = ''
  } catch(e) { error.value = e.message }
  finally { signingIn.value = false }
}
async function signOut() {
  await ElMessageBox.confirm('确定退出当前管理账号？', '退出登录', {confirmButtonText:'退出登录',cancelButtonText:'返回'})
  try { if (!account.value.preview) await request('logout', {}) }
  catch { ElMessage.warning('已清除本机登录信息，未能确认服务器会话状态') }
  clearSession()
  router.replace('/home')
}
watch(() => route.fullPath, () => {
  expanded.value = false
  lastUpdate.value = ''
  document.title = (route.meta.title || '管理台') + ' · 爪印'
})
onMounted(async () => {
  if (sessionStorage.getItem('pawToken')) request('config').then(config => demo.value = !!config.demo).catch(() => {})
  try {
    if (sessionStorage.getItem('pawToken')) await start(await request('me'))
  } catch(e) { clearSession(); error.value = e.message }
  finally { checking.value = false }
})
</script>

<template>
<ElConfigProvider :locale="zhCn">
  <div v-if="checking" class="boot">正在验证登录信息…</div>
  <section v-else-if="!account" class="login">
    <div class="poster">
      <div class="brand"><img src="/paw.svg" alt="">爪印 <small>Pawlink</small></div>
      <h2>每一只，都值得<br>被用心照顾。</h2>
      <img class="companions" src="/companions.svg" alt="并肩的小狗和猫咪">
    </div>
    <form class="sign" @submit.prevent="signIn">
      <h1>管理员登录</h1>
      <p>爪印宠物综合服务管理台</p>
      <label for="login">账号</label>
      <ElInput id="login" v-model="login" autocomplete="username" size="large" :prefix-icon="UserRound" placeholder="请输入管理员账号" required />
      <label for="password">密码</label>
      <ElInput id="password" v-model="password" type="password" autocomplete="current-password" show-password size="large" :prefix-icon="KeyRound" placeholder="请输入密码" required />
      <p class="error" v-if="error" role="alert">{{ error }}</p>
      <ElButton type="primary" size="large" native-type="submit" :loading="signingIn">登录管理台</ElButton>
      <ElButton size="large" native-type="button" :disabled="signingIn" @click="account={name:'框架预览',preview:true}">仅预览页面框架</ElButton>
    </form>
  </section>
  <div v-else class="workspace" @keydown.esc="expanded=false">
    <div v-if="expanded" class="scrim" @click="expanded=false"></div>
    <aside :class="{expanded}">
      <div class="brand"><img src="/paw.svg" alt="">爪印 <small>Pawlink</small></div>
      <nav>
        <div v-for="group in groups" :key="group.title">
          <strong>{{ group.title }}</strong>
          <RouterLink v-for="[id,title,icon] in group.items" :key="id" :to="'/'+id" @click="expanded=false">
            <component :is="icon" :size="19"/>{{ title }}
            <b v-if="id==='applications' && pending">{{ pending }}</b>
          </RouterLink>
        </div>
      </nav>
      <img class="friends" src="/companions.svg" alt="">
    </aside>
    <main>
      <header>
        <button class="icon hamburger" @click="expanded=true" aria-label="打开菜单"><Menu/></button>
        <span class="crumb">{{ route.meta.group }} <ChevronRight :size="15"/></span>
        <span class="here">{{ route.meta.title }}</span>
        <div class="spacer"></div>
        <span class="date"><CalendarDays :size="16"/>{{ date }}</span>
        <RouterLink class="icon bell" to="/applications?state=PENDING" title="查看待审核申请"><Bell :size="19"/><i v-if="pending"></i></RouterLink>
        <div class="user"><b>{{ account.name?.slice(0,1) || '管' }}</b><span>{{ account.name }}</span></div>
        <button class="icon" title="退出登录" @click="signOut().catch(()=>{})"><LogOut :size="18"/></button>
      </header>
      <article>
        <div class="heading">
          <h1>{{ route.meta.title }}</h1>
          <div class="spacer"></div>
          <small v-if="lastUpdate">更新于 {{ lastUpdate }}</small>
          <small>框架阶段 · 暂无业务数据</small>
        </div>
        <RouterView :key="route.name" :refresh="refresh" />
      </article>
    </main>
  </div>
</ElConfigProvider>
</template>
