# 离线分析框架

在 analytics 目录执行。Python 3.11 即可生成模拟输入。

```powershell
python pipeline.py demo --out demo --size 12000
```

固定随机种子，生成 72 家虚构宠物服务商家和基础评价，每千条额外放入五条异常记录。输出目录为 `demo/raw/simulation/`，重复运行会覆盖其中两个 JSONL 文件。数据仅用于开发，不代表 Yelp 或实际业务。

如果已有 JDK 17 和兼容本机的 Spark 环境，可选用以下入口查看模拟文件的原始数量和字段。

```powershell
python -m pip install -r requirements.txt
python pipeline.py inspect --out demo
```

`evaluate.py` 预留热门推荐与 ItemCF 的排序评估函数。调用方需提供按时间划分的用户记录、训练集邻居及热门榜。当前尚未接通数据清洗、Yelp 导入、本地事件、Parquet、相似度训练及报告发布。预期输出结构见 [接口约定](../docs/api.md)。未执行完整实验。
