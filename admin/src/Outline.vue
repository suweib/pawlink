<script setup>
import { useRoute } from 'vue-router'
import { groups } from './model'
const route = useRoute()
const plans = {
  applications:'查看服务人员资料、可服务时段与申请历史，记录审核结论和原因。',
  tasks:'按任务状态检索，查看订单时间线并处理异常取消。',
  users:'查询平台账号，管理账号的启用状态。',
  pets:'按宠物主人查阅宠物品种、年龄和照护说明。',
  categories:'新增或编辑洗护、美容、寄养等服务类别。',
  reviews:'核对订单评分和评价内容，管理评价可见性。',
  articles:'编辑、发布及下架宠物养护文章。',
  local:'查看本地任务发布、接单、确认和取消趋势，核对处理批次。',
  sample:'按来源与批次检查样本质量、评分分布和热门商家。',
  experiment:'对比热门推荐与 ItemCF 的准确率、召回率和覆盖率。'
}
</script>
<template>
  <section class="intro">
    <div><h2>{{ route.name==='home' ? '爪印宠物服务管理台' : '计划功能' }}</h2>
    <p>{{ plans[route.name] || '从服务人员审核到订单监管，在这里查看各模块的建设计划。' }}</p>
    <RouterLink v-if="route.name!=='home'" to="/home">返回业务总览</RouterLink></div>
    <img src="/companions.svg" alt="">
  </section>
  <section v-if="route.name==='home'" class="grid">
    <template v-for="[key,title,icon] in groups.flatMap(g=>g.items).slice(1)" :key="key">
      <RouterLink :to="'/'+key">
        <component :is="icon" :size="23"/><b>{{ title }}</b>
        <p>{{ plans[key] }}</p>
      </RouterLink>
    </template>
  </section>
</template>
