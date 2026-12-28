# 爪印 · 宠物综合服务微信小程序（框架版）

爪印（Pawlink）是一个面向宠物主人、服务人员和管理员的宠物服务平台原型。项目包含微信原生小程序、Vue 3 管理台、Spring Boot 后端和 PySpark 分析框架。

当前版本可预览页面与导航，管理台支持本地演示登录。小程序使用模拟数据，尚未接通真实订单。

![爪印管理台业务总览](docs/管理台预览.png)

## 查看管理台

在 Windows 上准备 JDK 17 或更高版本、Maven 3.9、Node.js 22.12 或更高版本和 npm。首次构建需要联网下载依赖。

```powershell
git clone https://github.com/suweib/pawlink.git
cd pawlink
.\启动预览.cmd
```

1. 启动窗口显示 `Started PawlinkApplication` 后打开 http://127.0.0.1:18765/ 。按 Ctrl+C 结束前台预览。
2. 点击“仅预览页面框架”，或者用本地演示账号 admin 和密码 PawDemo!26 进入。请勿部署到公网。默认绑定回环地址，演示账号仅用于开发。
3. 当前界面见 [管理台预览](docs/管理台预览.png)。点击业务总览的卡片可查看各模块规划。

## 查看小程序

用微信开发者工具导入 miniapp，选择测试号，编译后点“进入界面预览”。首页、任务、大厅、我的共四个底栏入口，包含登录页共 14 页。任务详情等二级页用来确认字段和跳转。详见 [小程序说明](miniapp/README.md)。

## 各目录的职责

| 目录 | 当前内容 |
|---|---|
| miniapp | 微信原生页面、插画、示例及后续接口封装 |
| admin | Vue 3 + Element Plus，含管理台导航和 10 个规划页面 |
| server | Spring Boot 3 + Spring JDBC，已实现演示登录、退出、当前用户、服务分类、管理员申请列表、配置与健康检查 |
| server/src/main/resources/schema.sql | 15 张表的初版建表脚本，包含业务、行为、推荐及系统设置 |
| analytics | Python 模拟数据生成、可选 Spark 预览入口和评估辅助函数。见 [使用说明](analytics/README.md) |
| docs | [规划接口](docs/api.md)，文档中未在上面列出的接口暂未实现 |
| tests | preview.py 可用 Python Playwright 和本机 Edge 验证后台导航及登录 |

## 运行和开发说明

预览默认在 .runtime 下使用 H2 本地文件库。MySQL 8 的建表脚本已在专用实例验证，未改动已有 MySQL 服务。需要单独开发时，在项目根目录的 PowerShell 会话中执行 `. ./scripts/db.ps1` 后在同一会话执行 `java -jar server/target/pawlink-1.0.jar`，先确保预览已停止。此脚本为 Windows 本机 MySQL 8 安装准备，启动独立 13316 端口，数据与随机密码文件仅存 .runtime，不要分享该目录。仅查看界面不需要使用该脚本。

修改源代码后，前端在 admin 目录执行 npm run build，后端在项目根目录执行 mvn -f server/pom.xml package，然后重新启动预览。启动脚本仅在构建产物缺失时自动构建。

## 下一步

优先完成宠物档案、服务人员入驻与审核、任务发布和接单。随后接通进度、确认和评价，再做清洗、统计和推荐。微信身份验证、真实订单、Yelp 数据导入、完整 Spark 作业、算法实验和性能测试均未完成。模拟记录不能作为实际业务或实验结论。