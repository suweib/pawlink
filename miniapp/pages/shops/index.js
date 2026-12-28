Page({
  data: {
    "links": [
      {
        "icon": "wash",
        "name": "晴天宠物馆",
        "note": "模拟样本 · 查看商家",
        "path": "shop/index"
      }
    ],
    "icon": "store",
    "title": "发现服务",
    "fields": [
      "按宠物种类和服务类别筛选",
      "展示样本来源与推荐理由"
    ]
  },
  onLoad({category}) {
    const title={wash:'洗护',style:'美容',stay:'寄养',saved:'我的收藏'}[category]
    if(title) this.setData({title})
  }
})
