"""轻量入口，先生成可核对的模拟输入。可选 Spark 仅做原始数量检查。"""
import argparse
from pathlib import Path
from sample import generate


def main():
    parser = argparse.ArgumentParser(description="爪印 · 离线数据框架")
    parser.add_argument("action", choices=["demo", "inspect"])
    parser.add_argument("--out", type=Path, default=Path("demo"))
    parser.add_argument("--size", type=int, default=12000)
    args = parser.parse_args()
    raw = args.out / "raw" / "simulation"
    if args.action == "demo":
        if args.size < 1:
            parser.error("--size 必须为正整数")
        generate(raw, args.size)
        print(f"模拟数据已生成于 {raw}，含 {args.size} 条基础评价，另加异常样本。")
        return

    from pyspark.sql import SparkSession
    spark = SparkSession.builder.master("local[2]").appName("PawlinkPreview").getOrCreate()
    try:
        for name in ("business", "review"):
            table = spark.read.json((raw / f"{name}.jsonl").resolve().as_uri())
            print(f"模拟数据 {name} 原始行数 {table.count()}")
            table.printSchema()
    finally:
        spark.stop()


if __name__ == "__main__":
    main()
