"""可重复生成的模拟商家及评分，不含真实客户或机构。"""
import json
from datetime import datetime, timedelta
from random import Random

CATEGORIES = {1: "洗护", 2: "美容", 3: "寄养"}


def generate(path, size=12000, seed=2026):
    path.mkdir(parents=True, exist_ok=True)
    rng = Random(seed)
    names = "小满 云朵 跳跳 桃酥 阿福 斑点 毛球 甜筒 杏子 沐光 南风 奶糖".split()
    sites = "松林路 荷塘街 星桥路 南山街 河畔路 青竹巷".split()
    cities = "西安 成都 苏州 杭州 南京 武汉".split()
    businesses = []
    for i in range(72):
        group, idx = divmod(i, 12)
        category = (idx + group) % 3 + 1
        businesses.append(dict(
            business_id=f"demo-{i+1:03}",
            name=f"{names[idx]}宠物{CATEGORIES[category]}（{sites[group]}店）",
            category_id=category, species=("猫", "狗", "通用", "通用", "未知")[i % 5],
            city=cities[group], categories="Pets"))
    with (path / "business.jsonl").open("w", encoding="utf8") as stream:
        for biz in businesses:
            print(json.dumps(biz, ensure_ascii=False), file=stream)

    users = max(6, size // 24)
    start = datetime(2024, 1, 1)
    with (path / "review.jsonl").open("w", encoding="utf8") as stream:
        for i in range(size):
            user = rng.randrange(users)
            group = user % 6 if rng.random() < 0.78 else rng.randrange(6)
            item = 12 * group + rng.randrange(12)
            row = dict(review_id=f"R{i:08}", user_id=f"U{user:07}",
                       business_id=businesses[item]["business_id"],
                       stars=rng.choices([1, 2, 3, 4, 5], [2, 3, 9, 33, 53])[0],
                       date=str(start + timedelta(seconds=rng.randrange(730 * 86400))))
            print(json.dumps(row), file=stream)
            if i % 1000 == 0:
                for edits in ({}, {"user_id": None}, {"date": "2025-02-30"},
                              {"stars": 6}, {"business_id": "outside"}):
                    print(json.dumps(row | edits), file=stream)
