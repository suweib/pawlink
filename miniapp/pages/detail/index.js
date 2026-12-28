Page({
  data: {
    "links": [],
    "icon": "cat",
    "title": "任务详情",
    "fields": [
      "豆包 · 洗护",
      "周六 14:00 – 15:00",
      "待接单 · 主人可取消任务",
      "订单进度、完成说明、确认与评价"
    ]
  },
  onLoad({role}) {
    if(role==='worker') this.setData({icon:'dog',fields:['小麦 · 美容','周日 09:00 – 10:30','已接单 · 等待开始服务','开始服务、提交完成说明、查看主人确认']})
    if(role==='hall') this.setData({fields:['豆包 · 洗护','周六 14:00 – 15:00','待接单 · 审核通过后可接取']})
  }
})
