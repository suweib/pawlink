"""按时间留出，在相同候选池上评估两种排序。"""
from collections import defaultdict


def rank(history, seeds, neighbors, popularity, m, k):
    score = defaultdict(float)
    for item in sorted(seeds):
        for candidate, similarity in neighbors.get(item, ())[:m]:
            if candidate not in history:
                score[candidate] += similarity
    head = sorted(score, key=lambda key: (-score[key], key))[:k]
    for key in popularity:
        if len(head) == k:
            break
        if key not in history and key not in score:
            head.append(key)
    return head


def measure(profiles, neighbors, popularity, m, stage, k):
    catalog = set(popularity)
    covered = set()
    precision = recall = 0.0
    eligible = total = 0
    for history, seeds, validation, test in profiles:
        positive = validation if stage == "validation" else test
        if not positive:
            continue
        total += 1
        truth = positive.intersection(catalog) - history
        if not seeds or not truth:
            continue
        eligible += 1
        top = rank(history, seeds, neighbors, popularity, m, k)
        covered.update(top)
        hits = len(truth.intersection(top))
        precision += hits / k
        recall += hits / len(truth)
    if not eligible:
        return None
    return dict(algorithm="ItemCF" if m else "热门推荐", k=k,
                precision=round(precision / eligible, 8), recall=round(recall / eligible, 8),
                coverage=round(len(covered) / len(catalog), 8),
                eligible_users=eligible, total_users=total, eligible_ratio=round(eligible / total, 8))


def evaluate(rows, neighbors, popularity):
    profiles = [tuple(set(field) for field in row) for row in rows]
    validation = []
    for m in (5, 10, 20):
        result = measure(profiles, neighbors, popularity, m, "validation", 5)
        if result:
            validation.append(dict(m=m, recall=result["recall"], k=5))
    best = max(validation, key=lambda row: row["recall"])["m"] if validation else 10
    metrics = []
    for k in (5, 10):
        for m in (0, best):
            row = measure(profiles, neighbors, popularity, m, "test", k)
            if row:
                metrics.append(row)
    return dict(selected_m=best, validation=validation, metrics=metrics)
