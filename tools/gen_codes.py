"""生成会员激活码并写入前端哈希表。

用法：
    python tools/gen_codes.py          # 生成 10 个
    python tools/gen_codes.py 50       # 生成 50 个

生成的码只在标准输出显示一次，请自行保存并发给买家；
哈希写入 bazi/assets/member-codes.js，issued.json 记录全部已发码。
"""
import hashlib
import json
import secrets
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ISSUED = ROOT / "tools" / "issued.json"
CODES_JS = ROOT / "assets" / "member-codes.js"
ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"


def new_code() -> str:
    raw = "".join(secrets.choice(ALPHABET) for _ in range(12))
    return "BAZI-" + "-".join(raw[i:i + 4] for i in range(0, 12, 4))


def code_hash(code: str) -> str:
    return hashlib.sha256(code.strip().upper().encode("utf-8")).hexdigest()


def main() -> None:
    count = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    issued = json.loads(ISSUED.read_text(encoding="utf-8")) if ISSUED.exists() else []

    existing = {item["code"] for item in issued}
    fresh = []
    while len(fresh) < count:
        code = new_code()
        if code in existing:
            continue
        existing.add(code)
        fresh.append({"code": code, "hash": code_hash(code), "issued": date.today().isoformat()})

    issued.extend(fresh)
    ISSUED.write_text(json.dumps(issued, ensure_ascii=False, indent=2), encoding="utf-8")

    hashes = ",\n  ".join('"%s"' % item["hash"] for item in issued)
    CODES_JS.write_text(
        "/* 激活码哈希表 —— 由 tools/gen_codes.py 生成，请勿手改 */\n"
        "window.MEMBER_CODE_HASHES = [\n  %s\n];\n" % hashes,
        encoding="utf-8",
    )

    print("已生成 %d 个激活码（共 %d 个有效）：" % (len(fresh), len(issued)))
    for item in fresh:
        print("  " + item["code"])
    print("\n哈希已写入 %s，记得提交并推送后才会在线上生效。" % CODES_JS.relative_to(ROOT))


if __name__ == "__main__":
    main()
