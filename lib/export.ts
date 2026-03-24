import writeXlsxFile from 'write-excel-file/browser';
import { Transaction } from './types';
import { getLines } from './categories';
import type { EntityType } from './types';

type Cell = {
  value: string | number | boolean | null | undefined;
  type?: typeof String | typeof Number;
  fontWeight?: 'bold';
  color?: string;
  backgroundColor?: string;
};
type Row = Cell[];

const hdr = (value: string, bg = '#1e40af'): Cell => ({
  value, fontWeight: 'bold', backgroundColor: bg, color: '#FFFFFF',
});
const bold = (v: string | number | null): Cell => ({ value: v, fontWeight: 'bold' });
function pad(row: Row, n: number): Row {
  while (row.length < n) row.push({ value: null });
  return row;
}

export async function exportExcel(
  transactions: Transaction[],
  totals: Record<string, number>,
  type: EntityType,
  filename: string
) {
  const lines = getLines(type);
  const sheets: Row[][] = [];
  const names: string[] = [];
  const cols: { width: number }[][] = [];

  // Summary
  const sum: Row[] = [];
  sum.push(pad([hdr('Line'), hdr('Category'), hdr('Amount')], 3));
  for (const [num, name] of lines) {
    const val = totals[num] || 0;
    if (val) sum.push(pad([{ value: num }, { value: name }, { value: val, type: Number }], 3));
  }
  sum.push(pad([], 3));
  const inc = Object.entries(totals).filter(([k]) => ['1', '3', '6'].includes(k)).reduce((s, [, v]) => s + v, 0);
  const exp = Object.entries(totals).filter(([k]) => !['1', '2', '3', '6'].includes(k)).reduce((s, [, v]) => s + v, 0);
  sum.push(pad([{ value: null }, bold('NET PROFIT/INCOME'), { value: inc + exp, type: Number, fontWeight: 'bold' }], 3));
  sheets.push(sum);
  names.push(type === 'business' ? 'Schedule C' : 'Schedule E');
  cols.push([{ width: 8 }, { width: 40 }, { width: 15 }]);

  // Transactions
  const txn: Row[] = [];
  txn.push([hdr('Date'), hdr('Description'), hdr('Amount'), hdr('Category')]);
  for (const t of transactions) {
    txn.push([{ value: t.date }, { value: t.description }, { value: t.amount, type: Number }, { value: t.category }]);
  }
  sheets.push(txn);
  names.push('Transactions');
  cols.push([{ width: 12 }, { width: 40 }, { width: 15 }, { width: 35 }]);

  await writeXlsxFile(sheets as Parameters<typeof writeXlsxFile>[0], {
    sheets: names, columns: cols, fileName: `${filename.replace(/\.pdf$/i, '')}_report.xlsx`,
  });
}

export function exportCSV(transactions: Transaction[], totals: Record<string, number>, type: EntityType, filename: string) {
  const lines = getLines(type);
  const rows: string[][] = [];
  rows.push(['Line', 'Category', 'Amount']);
  for (const [num, name] of lines) {
    const val = totals[num] || 0;
    if (val) rows.push([num, name, val.toFixed(2)]);
  }
  rows.push([]);
  rows.push(['Date', 'Description', 'Amount', 'Category']);
  for (const t of transactions) rows.push([t.date, t.description, t.amount.toFixed(2), t.category]);

  const esc = (s: string) => { let e = String(s).replace(/"/g, '""'); if (/^[=+\-@\t\r]/.test(e)) e = "'" + e; return `"${e}"`; };
  const blob = new Blob([rows.map(r => r.map(esc).join(',')).join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${filename.replace(/\.pdf$/i, '')}_report.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function copyForGoogleSheets(transactions: Transaction[], totals: Record<string, number>, type: EntityType) {
  const lines = getLines(type);
  const rows: string[] = ['Line\tCategory\tAmount'];
  for (const [num, name] of lines) {
    const val = totals[num] || 0;
    if (val) rows.push(`${num}\t${name}\t${val.toFixed(2)}`);
  }
  rows.push('');
  rows.push('Date\tDescription\tAmount\tCategory');
  for (const t of transactions) rows.push(`${t.date}\t${t.description}\t${t.amount.toFixed(2)}\t${t.category}`);
  navigator.clipboard.writeText(rows.join('\n'));
}
