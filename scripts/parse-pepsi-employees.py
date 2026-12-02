"""Parse public/PEPSI EMPLOYEES.xlsx -> JSON array of { id, fullName }."""

from __future__ import annotations

import json
import sys
from pathlib import Path

try:
    import openpyxl
except ImportError:
    print("openpyxl is required: pip install openpyxl", file=sys.stderr)
    sys.exit(1)


def to_display_name(raw: str) -> str:
    value = raw.strip()
    if "," in value:
        last, first = [part.strip() for part in value.split(",", 1)]
        value = f"{first} {last}".strip()
    return " ".join(part.capitalize() for part in value.lower().split())


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    path = root / "public" / "PEPSI EMPLOYEES.xlsx"
    if not path.exists():
        print(f"Missing file: {path}", file=sys.stderr)
        sys.exit(1)

    workbook = openpyxl.load_workbook(path, read_only=True, data_only=True)
    sheet = workbook[workbook.sheetnames[0]]
    people: list[dict[str, str | int]] = []

    for row in sheet.iter_rows(values_only=True):
        if not row or row[1] is None:
            continue
        raw = str(row[1]).strip()
        if not raw:
            continue
        number = row[0]
        employee_id = (
            f"emp_{int(number):03d}"
            if isinstance(number, (int, float))
            else f"emp_{len(people) + 1:03d}"
        )
        people.append(
            {
                "id": employee_id,
                "fullName": to_display_name(raw),
                "source": raw,
            }
        )

    json.dump(people, sys.stdout, ensure_ascii=False)


if __name__ == "__main__":
    main()
