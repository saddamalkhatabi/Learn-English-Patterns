"""Render every candidate page and decode its printed QR codes."""
import argparse
import json
import os
import subprocess
from pathlib import Path

from PIL import Image, ImageOps
from pypdf import PdfReader
import zxingcpp


def render(binary, pdf, prefix, *, max_size=1220, page=None):
    pages = ["-f", str(page), "-l", str(page)] if page else []
    subprocess.run([str(binary), *pages, "-scale-to", str(max_size), "-png", str(pdf), str(prefix)],
                   check=True, stdout=subprocess.DEVNULL)
    return sorted(prefix.parent.glob(prefix.name + "-*.png"))


def expected_urls(lesson):
    base = "https://learn-english.yem1.com/#advanced/books/" + lesson
    return {base, base + "/practice", base + "/listen", base + "/talk"}


def decode(image):
    return {barcode.text for barcode in zxingcpp.read_barcodes(image, formats=zxingcpp.BarcodeFormat.QRCode)}

def verify_destinations(pdf, book):
    reader = PdfReader(pdf)
    destinations = reader.named_destinations
    for unit in book["units"]:
        assert reader.get_destination_page_number(destinations["/" + unit["id"]]) == unit["reviewPage"] - 1
        for lesson in unit["lessons"]:
            assert reader.get_destination_page_number(destinations["/" + lesson["id"]]) == lesson["page"] - 1
    count = 0
    for page in reader.pages:
        for ref in page.get("/Annots", []):
            annotation = ref.get_object()
            dest = annotation.get("/Dest")
            if dest:
                assert dest in destinations and reader.get_destination_page_number(destinations[dest]) >= 0
                count += 1
    return count


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument("--pdftoppm", default=os.environ.get("LEP_POPPLER", "pdftoppm"))
    cli.add_argument("--output", default=".local/curriculum-build/visual")
    args = cli.parse_args()
    output = Path(args.output)
    output.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(Path("public/course-books.json").read_text(encoding="utf-8"))
    all_results = []
    failures = []
    for book in manifest["books"]:
        report = []
        decoded = 0
        folder = output / book["id"]
        folder.mkdir(exist_ok=True)
        pdf = Path("public") / book["pdf"]
        destinations = verify_destinations(pdf, book)
        prefix = folder / book["pdf"].removesuffix(".pdf").split("/")[-1]
        files = render(args.pdftoppm, pdf, prefix)
        assert len(files) == book["pages"], book["id"]
        lesson_pages = {lesson["page"]: lesson["id"] for unit in book["units"] for lesson in unit["lessons"]}
        sheet = Image.new("RGB", (940, 132 * ((len(files) + 9) // 10)), "#e0e4df")
        for page, filename in enumerate(files, 1):
            with Image.open(filename) as bitmap:
                thumbnail = ImageOps.contain(bitmap, (90, 128))
                column, row = (page - 1) % 10, (page - 1) // 10
                sheet.paste(thumbnail, (column * 94, row * 132))
                lesson = lesson_pages.get(page)
                if lesson:
                    result = decode(bitmap)
                    if result != expected_urls(lesson):
                        for high in render(args.pdftoppm, pdf, folder / f"detail-{page}", max_size=2600, page=page):
                            with Image.open(high) as detail:
                                result = decode(detail)
                            high.unlink()
                    if result != expected_urls(lesson):
                        failures.append({"lesson": lesson, "page": page, "found": sorted(result)})
                    decoded += len(result & expected_urls(lesson))
                    report.append({"lesson": lesson, "page": page, "decoded": sorted(result)})
            filename.unlink()
        sheet.save(output / f"{book['id']}-contact.png")
        all_results.append({"book": book["id"], "pages": len(files), "decoded": decoded,
                            "internal_links": destinations, "details": report})
        print(book["id"], len(files), decoded, flush=True)
    (output / "qr-report.json").write_text(json.dumps({"books": all_results, "failures": failures}, indent=2), encoding="utf-8")
    if failures:
        raise SystemExit(f"{len(failures)} pages have unmatched QR codes")


if __name__ == "__main__":
    main()
