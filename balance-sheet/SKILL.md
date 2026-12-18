---
name: balance-sheet
description: Maintain Shaw's business finances balance sheet, the Google Sheet that tracks income and expenses per year with per-venture Summary and Monthly rollups. Use whenever Shaw wants to log an expense or income entry, add a batch of transactions, check or reconcile totals, add a venture, start a new year tab, fix a formula or a total that looks wrong, or restyle the sheet. Triggers include "add this to my balance sheet", "log this expense", "log this Stripe payout", "what did I spend on X this year", "why is this total off", "set up the 2027 tab", "add a venture column", and any mention of the business finances sheet, the balance sheet, or the finance tracker. Load it before any read or write against that spreadsheet, even as a sub-step of another task. Not for Stripe lookups (stripe-helper), tax advice, or generic Google Sheets work on other files.
---

# Balance sheet

Shaw's business finances live in one Google Sheet. This skill holds what the sheet
itself can't tell you: where things are, which formulas carry the totals, and the
ways a write can land in the wrong place while still reporting success.

## The file

| | |
|---|---|
| Live sheet | `finances_balance_sheet`, spreadsheet ID `[sheet-id]` |
| Location | `finance` folder (ID `[folder-id]`) in the aibuilder.academy Drive |
| Archived original | `~/finance/balance_sheets.numbers` |

The Google Sheet was rebuilt from the Numbers file on 2026-12-06 and verified against
it to the cent. The Numbers file is the pre-migration record: read it if a historical
figure is in doubt, never write to it. If Shaw says he is still entering data in
Numbers, stop and ask which copy is current before changing either.

## Layout

One tab per year (2021 onward) plus an `Expense Categories` tab. A year tab holds
several tables side by side, each with a title cell in row 1 and its header in row 2:

- **Summary** (top left, from A1): row 2 is the venture names, then `Total Income`,
  `Total Expenses`, `Net`, `Lifetime Net`. The last column is `All Ventures`.
- **Monthly** (below Summary, title in A8): months across row 9, then `Revenue`,
  `Expenses`, `Net`. Present from 2024 on. In 2022 this slot holds a small
  `Income by Source` table instead.
- **Income** and **Expenses** (to the right of Summary, Income first, one spacer
  column between them): one row per transaction.

Transaction columns, in order: Date, Venture, Item (Service on Income), Quantity,
Vendor (Source on Income), Paid with, Category (Purpose before 2026), Total, Notes,
Month. The Month column exists from 2024 on.

**Find the tables by reading rows 1 and 2, not from remembered column letters.** The
Income table starts in a different column each year because Summary's width varies,
and adding a venture shifts everything right of it.

## Formulas that carry the totals

- **Month** (last transaction column): `=IF($R3="",0,MONTH($R3))`, pointing at the
  row's own Date cell. The `IF` matters: Sheets reads a blank date as December, so a
  bare `MONTH()` pushes undated rows into December's total.
- **Summary income and expenses**: `SUMIF` over the whole Venture column against the
  venture name in row 2, summing the whole Total column. `All Ventures` is a plain
  `SUM` of the Total column. Whole-column ranges mean new rows are counted with no
  formula change.
- **Monthly**: `SUMIF` over the Month column against `MONTH()` of the header date.
- **Lifetime Net**: this year's Net plus last year's Lifetime Net for the same
  venture, referenced as `'2025'!B6`. The reference is by cell, and venture columns
  are not in the same position every year, so each one points at whichever column
  holds that venture in the prior tab. A venture new this year has no prior term.

Two consequences worth knowing:

- A venture name typed differently from the Summary header (case, spacing, a
  trailing space) is silently left out of that venture's column while still counting
  in `All Ventures`. Match the header exactly.
- A row with no date counts in Summary but in no month. The Monthly row will then
  sum to less than `All Ventures`, and that gap is expected, not an error.

## Adding transactions

1. Read the year tab's rows 1 and 2 to locate the table, then read the table's Date
   through Total columns to find the first row where every entry cell is empty. Many
   rows below the data already hold a Month formula, so "last row with anything in
   it" is the wrong test.
2. Write to that explicit range with `update_values`. Do not use `append_values`:
   with tables side by side it appends below the longest one, which puts an Income
   row hundreds of rows down, outside its table.
3. If the row already has a Month formula, leave it. If it does not, add one that
   points at that row's Date cell. Past the table's bordered rows, also extend the
   borders and cell formats from the row above.
4. Take venture, category, and paid-with wording from existing rows rather than
   inventing new spellings. Categories for 2026 on follow the Schedule C lines on the
   `Expense Categories` tab.
5. Read the new rows back. Confirm the Month cell shows the right month number
   (anything else means the date did not land as a real date) and that Total shows
   as currency.

## Checking the work

After any write, re-read Summary and Monthly and confirm the change is the size you
expect: `All Ventures` moved by exactly the amount entered, the venture's own column
moved by the same amount, and the right month moved. Record the before values first.
This is the only check that catches a misspelled venture or a text date.

## Structural changes

- **New venture**: insert a column in Summary before `Taxes`, copy the four formulas
  from a neighbouring column, and set Lifetime Net by hand (no prior term in its
  first year). Then re-check every Lifetime Net reference in next year's tab, since
  they point at this tab by cell.
- **New year tab**: duplicate the latest year, clear the Income and Expenses entry
  cells (keep the Month formulas), and rewrite every Lifetime Net formula to point at
  the tab you copied from, matching by venture name. After duplicating they still
  point one year too far back.
- **Moving or inserting anything**: formulas follow the move, but re-run the check
  above on that tab and on the following year's Lifetime Net row.

## Styling

The sheet uses ABA brand colours on the light theme. Reapply these when adding a
table, a tab, or rows.

| Element | Value |
|---|---|
| Font | Inter everywhere |
| Background / text | `#FAFAF7` / `#010413` |
| Summary header | fill `#087CA7`, text `#FAFAF7`; title `#076A8F` |
| Monthly header | fill `#D19C1D`, text `#010413`; title `#855A00` |
| Income header | fill `#8FC93A`, text `#010413`; title `#3F6E0E` |
| Expenses header | fill `#B80C09`, text `#FAFAF7`; title `#B80C09` |
| Expense Categories headers | fill `#E1DFD6`, text `#010413` |
| Borders | outer `#1D293D`, inner `#E1DFD6`, solid, around each table excluding its title |
| Bold | titles (13pt), header rows, Summary and Monthly row labels, Date and Venture columns |
| Formats | dates `yyyy-mm-dd`, money `"$"#,##0.00`, Summary negatives in parentheses |
| Tab colour | `#087CA7` on year tabs |

Formatting goes through `update_spreadsheet` (`repeatCell`, `updateBorders`). Tab
`sheetId`s come from `get_spreadsheet` with a `sheets.properties` field mask. Borders
and bold were applied to each table's extent at the time, so rows added below need
them extended.

## Reporting back

Say what was added and where (tab, table, row), give the before and after for the
totals that moved, and link the sheet. If a check did not come out as expected, say
so with the numbers rather than adjusting anything to make it fit.
