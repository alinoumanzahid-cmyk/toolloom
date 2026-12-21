#!/usr/bin/env python3
"""Translation review sheets.

  python3 scripts/review_sheets.py export [code ...]   one Excel workbook per language in docs/translation-review/
  python3 scripts/review_sheets.py apply <file.xlsx>   put the reviewer's corrections back into the translation files

Reviewers type a better text in the "Corrected" column and change nothing else. The hidden-looking "Ref" column
says where each text lives, so `apply` can write it back. `apply` checks placeholders ({name}) and title length.
"""
import json, re, sys
from pathlib import Path
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parent.parent
I18N = ROOT / 'web/src/i18n'
OUT = ROOT / 'docs/translation-review'
NAMES = {'es': 'Spanish', 'pt': 'Portuguese', 'fr': 'French', 'de': 'German', 'it': 'Italian', 'tr': 'Turkish', 'ru': 'Russian',
         'id': 'Indonesian', 'hi': 'Hindi', 'ar': 'Arabic', 'ur': 'Urdu', 'ja': 'Japanese', 'ko': 'Korean', 'zh': 'Chinese'}
# The most-used tools: their screens are included in full.
TOP = ['pdf-merger', 'image-compressor', 'qr-code-generator', 'word-counter', 'percentage-calculator', 'loan-emi-calculator',
       'image-resizer', 'image-converter', 'image-to-pdf', 'pdf-compressor', 'pdf-splitter', 'age-calculator', 'bmi-calculator',
       'discount-calculator', 'password-generator', 'unit-converter', 'case-converter', 'currency-converter',
       'compound-interest-calculator', 'heic-to-jpg']
# Words that were hardest to translate: shown with the page where they appear.
TERMS = [('EMI (monthly loan payment)', 'loan-emi-calculator'), ('Mortgage', 'mortgage-calculator'), ('Sales tax', 'sales-tax-calculator'),
         ('GST', 'gst-calculator'), ('VAT', 'vat-calculator'), ('GPA', 'gpa-calculator'), ('Markup', 'markup-calculator'),
         ('Profit margin', 'profit-margin-calculator'), ('ROI', 'roi-calculator'), ('ROAS', 'roas-calculator'),
         ('CAGR', 'cagr-calculator'), ('Break-even', 'break-even-calculator'), ('Compound interest', 'compound-interest-calculator'),
         ('Hash', 'hash-generator'), ('Watermark', 'pdf-watermark'), ('Compress', 'pdf-compressor'), ('Merge', 'pdf-merger'),
         ('Split', 'pdf-splitter'), ('Crop', 'image-cropper'), ('Slug', 'slug-generator'), ('Minify', 'css-minifier'),
         ('Due date (pregnancy)', 'due-date-calculator'), ('Tip', 'tip-calculator'), ('Case converter', 'case-converter')]

def jload(p): return json.loads(Path(p).read_text(encoding='utf8'))
def jsave(p, d): Path(p).write_text(json.dumps(d, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
def marks(s): return sorted(re.findall(r'\{[a-zA-Z]+\}|\[\[|\]\]', s))

HEAD = ['Area', 'Ref (do not edit)', 'English', 'Current translation', 'Corrected (type here only if it needs a change)', 'Note (optional)']

def sheet(wb, title, rows, widths=(18, 26, 48, 48, 48, 30)):
    ws = wb.create_sheet(title)
    ws.append(HEAD)
    for c in ws[1]:
        c.font = Font(bold=True, color='FFFFFF'); c.fill = PatternFill('solid', fgColor='1F4E78'); c.alignment = Alignment(wrap_text=True, vertical='center')
    for r in rows: ws.append(list(r))
    for i, w in enumerate(widths, 1): ws.column_dimensions[get_column_letter(i)].width = w
    for row in ws.iter_rows(min_row=2):
        for c in row: c.alignment = Alignment(wrap_text=True, vertical='top')
        row[4].fill = PatternFill('solid', fgColor='FFF2CC')
        row[1].font = Font(color='999999', size=8)
    ws.freeze_panes = 'C2'
    return ws

def export(code):
    name = NAMES[code]
    ui_en, ui = jload(I18N / 'ui/en.json'), jload(I18N / f'ui/{code}.json')
    src, tl = jload(I18N / 'source/tools-en.json'), jload(I18N / f'tools/{code}.json')
    wb = Workbook(); wb.remove(wb.active)
    rd = wb.create_sheet('Read me')
    for line in [f'ToolLoom translation review: {name}', '',
                 'Thank you for helping. ToolLoom is a free website of online tools (PDF, images, calculators). It works in your browser and nothing is uploaded.',
                 'The text below was translated by a computer. Please make it sound natural to a native speaker of ' + name + '.', '',
                 'HOW TO REVIEW',
                 '1. Read the "English" and "Current translation" columns.',
                 '2. If the current translation is fine, leave the row alone (most rows).',
                 '3. If it is wrong, awkward, too literal or uses an uncommon word, type the better text in the yellow "Corrected" column.',
                 '4. Keep placeholders exactly as they are, for example {n}, {name}, {min}. They are replaced by numbers or names. You may move them inside the sentence.',
                 '5. "[[" and "]]" in the home page title mark the words shown in colour. Keep them around the same idea.',
                 '6. Buttons and labels must be short. Keep PDF, JPG, PNG, QR, ToolLoom and similar names unchanged.',
                 '7. Use the everyday word people use for money, tax and loan terms in your country; the "Key terms" sheet lists the hardest ones.',
                 '8. Do not edit columns A, B, C or D. Use the "Note" column for questions.', '',
                 'SHEETS', 'Home and menus: the words every page uses.', 'Privacy line: the short privacy sentence of each tool.',
                 'Tool names: name, page title and one-sentence summary of every tool (128).', 'Top 20 tool screens: every label, button and message of the 20 most-used tools.',
                 'Key terms: the hardest words, with where they appear.', '',
                 'When finished, send the file back.']:
        rd.append([line])
    rd.column_dimensions['A'].width = 120
    rd['A1'].font = Font(bold=True, size=14)
    rows = [('Interface', f'ui|{k}', ui_en[k], ui.get(k, ''), '', '') for k in ui_en]
    sheet(wb, 'Home and menus', rows)
    rows = [('Privacy line', f'privacy|{i}', e, t, '', '') for i, (e, t) in enumerate(zip(src['privacy'], tl['privacy']))]
    sheet(wb, 'Privacy line', rows)
    rows = []
    order = TOP + [s for s in src['tools'] if s not in TOP]
    for slug in order:
        for f in ('name', 'title', 'summary'):
            rows.append((f'{slug} / {f}', f'tools|{slug}|{f}', src['tools'][slug][f], tl['tools'][slug][f], '', ''))
    sheet(wb, 'Tool names', rows, (26, 26, 48, 48, 48, 30))
    rows = []
    for fname in ['common'] + TOP:
        en = jload(I18N / f'screens/en/{fname}.json')['strings']
        loc_path = I18N / f'screens/{code}/{fname}.json'
        loc = jload(loc_path)['strings'] if loc_path.exists() else {}
        for k, v in en.items():
            rows.append((fname, f'screen|{fname}|{k}', v, loc.get(k, ''), '', ''))
    sheet(wb, 'Top 20 tool screens', rows)
    rows = []
    for term, slug in TERMS:
        rows.append(('Term: ' + term, f'term|{slug}', f'{term}  (appears in: {src["tools"][slug]["name"]})', tl['tools'][slug]['name'] + '   /   ' + tl['tools'][slug]['summary'], '', ''))
    ws = sheet(wb, 'Key terms', rows)
    OUT.mkdir(parents=True, exist_ok=True)
    p = OUT / f'toolloom-review-{code}-{name}.xlsx'
    wb.save(p)
    return p, sum(1 for s in wb.worksheets[1:] for _ in s.iter_rows(min_row=2))

def apply(path):
    wb = load_workbook(path)
    m = re.search(r'review-([a-z]{2})-', Path(path).name)
    if not m: sys.exit('File name must look like toolloom-review-es-Spanish.xlsx')
    code = m.group(1)
    ui_en = jload(I18N / 'ui/en.json'); ui_p = I18N / f'ui/{code}.json'; ui = jload(ui_p)
    src = jload(I18N / 'source/tools-en.json'); tp = I18N / f'tools/{code}.json'; tl = jload(tp)
    screens = {}
    applied = rejected = 0
    for ws in wb.worksheets[1:]:
        for row in ws.iter_rows(min_row=2, values_only=True):
            area, ref, en, cur, new = (list(row) + [None] * 6)[:5]
            if not new or not str(new).strip() or not ref or ref.startswith('term|'):
                if ref and ref.startswith('term|') and new and str(new).strip(): print(f'NOTE (term, apply by hand): {en} -> {new}')
                continue
            new = str(new).strip(); parts = ref.split('|')
            if marks(new) != marks(en) and parts[0] != 'term':
                print(f'REJECTED {ref}: placeholders differ ({new})'); rejected += 1; continue
            if parts[0] == 'ui': ui[parts[1]] = new
            elif parts[0] == 'privacy': tl['privacy'][int(parts[1])] = new
            elif parts[0] == 'tools':
                if parts[2] == 'title' and len(new) > 70: print(f'REJECTED {ref}: title longer than 70 characters'); rejected += 1; continue
                tl['tools'][parts[1]][parts[2]] = new
            elif parts[0] == 'screen':
                f = screens.setdefault(parts[1], jload(I18N / f'screens/{code}/{parts[1]}.json'))
                f['strings'][parts[2]] = new
            else: continue
            applied += 1
    jsave(ui_p, ui); jsave(tp, tl)
    for f, d in screens.items(): jsave(I18N / f'screens/{code}/{f}.json', d)
    print(f'{code}: applied {applied}, rejected {rejected}')

if __name__ == '__main__':
    if len(sys.argv) < 2 or sys.argv[1] not in ('export', 'apply'): sys.exit(__doc__)
    if sys.argv[1] == 'export':
        for c in (sys.argv[2:] or NAMES):
            p, n = export(c); print(f'{p.name}: {n} rows')
    else: apply(sys.argv[2])
