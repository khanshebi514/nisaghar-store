#!/usr/bin/env python3
"""Generate src/data/products.json from the Markaz products Excel sheet.

Usage:
    python3 scripts/generate-products.py [path-to-xlsx]

Default sheet: ../../your_files/e-commerce/Markaz-Products-75-with-Images.xlsx
(relative to this project folder).

Public JSON intentionally excludes supplier, cost price, commission and
internal notes/flags. Sale price = Markaz price + Excel ROUND(price * commission%, 0)
(half up). Current sheet rule: 60% up to Rs 1,000, 50% above.
Requires: pip install openpyxl
"""
import json
import re
from decimal import Decimal, ROUND_HALF_UP
import sys
from pathlib import Path

from openpyxl import load_workbook

PROJECT = Path(__file__).resolve().parent.parent
DEFAULT_XLSX = PROJECT / "../../your_files/e-commerce/Markaz-Products-75-with-Images.xlsx"
OUT = PROJECT / "src/data/products.json"

CATEGORY_SLUGS = {
    "Women Skin Care": "women-skin-care",
    "Kids Products": "kids-products",
    "Home Decoration": "home-decoration",
}


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return re.sub(r"-+", "-", slug)[:80].strip("-") or "product"


def main() -> None:
    xlsx = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else DEFAULT_XLSX.resolve()
    if not xlsx.exists():
        sys.exit(f"Excel sheet not found: {xlsx}\nPass its path as an argument.")
    ws = load_workbook(xlsx)["Products"]
    products = []
    seen_slugs = set()
    for r in range(2, ws.max_row + 1):
        no = ws.cell(r, 1).value
        if no is None:
            continue
        category = ws.cell(r, 3).value
        name = str(ws.cell(r, 4).value).strip()
        price = float(ws.cell(r, 5).value)
        commission = float(ws.cell(r, 6).value)
        commission_amount = int((Decimal(str(price)) * Decimal(str(commission))).quantize(Decimal("1"), rounding=ROUND_HALF_UP))
        sale_price = int(price + commission_amount)
        rating = ws.cell(r, 11).value
        reviews = ws.cell(r, 12).value
        loved = ws.cell(r, 13).value
        markaz_url = ws.cell(r, 17).value
        main_image = ws.cell(r, 18).value
        gallery_raw = ws.cell(r, 19).value or ""
        images = [u.strip() for u in str(gallery_raw).split(";") if u.strip()]
        if main_image and (not images or images[0] != main_image):
            images = [main_image] + [u for u in images if u != main_image]
        markaz_id = str(markaz_url).rstrip("/").split("/")[-1] if markaz_url else str(no)
        slug = f"{slugify(name)}-{markaz_id}"
        if slug in seen_slugs:
            slug = f"{slug}-{no}"
        seen_slugs.add(slug)
        products.append({
            "id": int(no),
            "slug": slug,
            "name": name,
            "category": category,
            "categorySlug": CATEGORY_SLUGS[category],
            "price": sale_price,
            "rating": float(rating) if rating is not None else None,
            "reviews": int(reviews) if reviews is not None else None,
            "lovedBy": int(loved) if loved is not None else None,
            "images": images,
            "markazUrl": markaz_url,
        })
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(products, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    from collections import Counter
    print(f"Wrote {len(products)} products to {OUT}")
    print(Counter(p["category"] for p in products))
    print(f"Total images: {sum(len(p['images']) for p in products)}")


if __name__ == "__main__":
    main()
