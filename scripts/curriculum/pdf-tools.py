import json
from pathlib import Path
import sys
import zipfile

from pypdf import PdfReader
from reportlab.graphics.barcode.qr import QrCodeWidget


def qr_rows(urls):
    for url in urls:
        code = QrCodeWidget(url, barLevel="M")
        code.qr.make()
        yield ["".join("1" if cell else "0" for cell in row) for row in code.qr.modules]


def pdf_report(path):
    reader = PdfReader(path)
    anchors = {}
    for name, destination in reader.named_destinations.items():
        page_index = reader.get_destination_page_number(destination)
        anchors.setdefault(page_index, []).append(name.removeprefix("/"))
    result = []
    for index, page in enumerate(reader.pages):
        links = []
        for ref in page.get("/Annots", []):
            annot = ref.get_object()
            action = annot.get("/A") or {}
            if action.get("/URI"):
                links.append(str(action["/URI"]))
        text = page.extract_text()
        result.append({"chars": len(text.strip()), "arabic": any("\u0600" <= c <= "\u06ff" for c in text),
                       "replacement": text.count("\ufffd"), "uris": links, "anchors": anchors.get(index, [])})
    return result


def main():
    mode = sys.argv[1]
    if mode == "qr":
        print(json.dumps(list(qr_rows(json.load(sys.stdin)))))
    if mode == "inspect":
        print(json.dumps({path: pdf_report(path) for path in sys.argv[2:]}, ensure_ascii=True))
    if mode == "pilot":
        folder = Path(sys.argv[2])
        manifest = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
        report = {}
        for item in manifest:
            with zipfile.ZipFile(folder / "sources" / item["source"]) as archive:
                if archive.testzip():
                    raise ValueError(item["source"])
            pages = pdf_report(folder / "books" / item["pdf"])
            if len(pages) != item["pages"]:
                raise ValueError(item["pdf"])
            report[item["level"]] = {"pages": len(pages), "pages_with_extractable_arabic": sum(p["arabic"] for p in pages),
                                     "empty_text_pages": sum(not p["chars"] for p in pages),
                                     "uri_targets": sorted({uri for page in pages for uri in page["uris"]})}
        print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
