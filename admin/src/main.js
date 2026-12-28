import { createApp } from 'vue'
import { createWebHashHistory, createRouter } from 'vue-router'
import 'element-plus/dist/index.css'
import './style.css'
import App from './App.vue'
import { groups } from './model'

const routes = groups.flatMap(group => group.items.map(([name, title]) => ({
  path: '/' + name, name, meta: { title, group: group.title },
  component: () => import('./Outline.vue')
})))
routes.push({ path:'/:pathMatch(.*)*', redirect:'/home' })
const router = createRouter({history:createWebHashHistory(), routes})
createApp(App).use(router).mount('#app')
