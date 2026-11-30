"""Single-sheet 64x64 pixel image of Pip (frame 1) for uploading to Google Sheets.
Every cell holds its color code, hidden with the ";;;" number format: Google
Sheets drops value-less cells past column Z on import, which cut the image to 26 columns."""
import sys
from openpyxl import Workbook
from openpyxl.styles import PatternFill
from openpyxl.utils import get_column_letter
from make_mouse import draw, PALETTE, N

wb = Workbook(); ws = wb.active; ws.title = "Pip"
fills = {k: PatternFill("solid", fgColor=v) for k, v in PALETTE.items()}
g = draw(0)
for y in range(N):
    for x in range(N):
        c = ws.cell(row=y + 1, column=x + 1, value=g[y][x])
        c.fill = fills[g[y][x]]
        c.number_format = ";;;"
for c in range(1, N + 1):
    ws.column_dimensions[get_column_letter(c)].width = 2.14   # ~20 px
for r in range(1, N + 1):
    ws.row_dimensions[r].height = 15                          # 20 px
ws.sheet_view.showGridLines = False
wb.save(sys.argv[1] if len(sys.argv) > 1 else "pip_google_sheets.xlsx")
