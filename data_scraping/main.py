import csv
import json
import os
import re
import ssl
import time
from pathlib import Path
from urllib.parse import parse_qs, urlparse
from urllib.error import URLError
from urllib.request import Request, urlopen


CSV_FILE = "outfitters.csv"
OUTPUT_DIR = Path("product_images")
OUTPUT_JSON = "outfitters_products.json"


def slugify(value: str) -> str:
    """Make a filesystem-safe slug."""
    value = value.strip().lower()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-") or "product"


def clean_key(key: str) -> str:
    """Normalize CSV header keys for cleaner JSON keys."""
    key = key.strip().replace('"', "")
    key = re.sub(r"\s+", " ", key)
    return key


def image_extension_from_url(url: str) -> str:
    path = urlparse(url).path
    ext = os.path.splitext(path)[1].lower()
    if ext in {".jpg", ".jpeg", ".png", ".webp", ".gif"}:
        return ext
    return ".jpg"


def download_image(image_url: str, output_path: Path) -> None:
    request = Request(
        image_url,
        headers={
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X) ProductImageBot/1.0"
        },
    )
    try:
        with urlopen(request, timeout=30) as response:
            output_path.write_bytes(response.read())
    except (ssl.SSLCertVerificationError, URLError) as exc:
        if "CERTIFICATE_VERIFY_FAILED" not in str(exc):
            raise
        # Fallback for local environments missing CA roots.
        insecure_context = ssl._create_unverified_context()
        with urlopen(request, timeout=30, context=insecure_context) as response:
            output_path.write_bytes(response.read())


def download_with_retries(image_url: str, output_path: Path, attempts: int = 3) -> None:
    last_error = None
    for attempt in range(1, attempts + 1):
        try:
            download_image(image_url, output_path)
            return
        except Exception as exc:
            last_error = exc
            if attempt < attempts:
                time.sleep(1.5 * attempt)
    if last_error:
        raise last_error


def main() -> None:
    csv_path = Path(CSV_FILE)
    if not csv_path.exists():
        raise FileNotFoundError(f"CSV file not found: {CSV_FILE}")

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    products = []

    with csv_path.open("r", newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)

        for index, row in enumerate(reader, start=1):
            cleaned_row = {clean_key(k): (v or "").strip() for k, v in row.items() if k}
            product_url = cleaned_row.get("d-block href", "")
            image_url = cleaned_row.get("motion-reduce src", "")
            product_title = cleaned_row.get("d-flex", "")

            query = parse_qs(urlparse(product_url).query) if product_url else {}
            variant = query.get("variant", [""])[0]

            base_name_parts = [f"{index:04d}"]
            if product_title:
                base_name_parts.append(slugify(product_title))
            if variant:
                base_name_parts.append(variant)
            base_name = "_".join(base_name_parts)

            local_image_path = ""
            image_downloaded = False
            error_message = ""

            if image_url:
                ext = image_extension_from_url(image_url)
                image_filename = f"{base_name}{ext}"
                image_path = OUTPUT_DIR / image_filename
                local_image_path = str(image_path)

                try:
                    if not image_path.exists():
                        download_with_retries(image_url, image_path, attempts=3)
                    image_downloaded = True
                except Exception as exc:
                    if image_path.exists() and image_path.stat().st_size > 0:
                        image_downloaded = True
                    error_message = str(exc)

            product_data = {
                "row_number": index,
                **cleaned_row,
                "local_image_path": local_image_path,
                "image_downloaded": image_downloaded,
                "image_download_error": error_message,
            }
            products.append(product_data)

    with open(OUTPUT_JSON, "w", encoding="utf-8") as out:
        json.dump(products, out, ensure_ascii=False, indent=2)

    print(f"Downloaded images to: {OUTPUT_DIR.resolve()}")
    print(f"Saved product data JSON: {Path(OUTPUT_JSON).resolve()}")
    print(f"Total products processed: {len(products)}")


if __name__ == "__main__":
    main()
