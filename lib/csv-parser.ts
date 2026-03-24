import { RawTransaction } from './types';

// ── CSV Parsing ─────────────────────────────────────────────────────────────
// Handles common bank CSV formats: Chase, BofA, Wells Fargo, Capital One, generic

interface ColumnMap {
  date: number;
  description: number;
  amount: number;        // single amount column (negative = debit)
  debit?: number;        // separate debit column
  credit?: number;       // separate credit column
}

function parseCSVLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function tryParseAmount(s: string): number | null {
  if (!s) return null;
  const cleaned = s.replace(/[$,"\s]/g, '').replace(/^\((.+)\)$/, '-$1');
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

function tryParseDate(s: string): string | null {
  if (!s) return null;
  s = s.replace(/"/g, '').trim();
  // MM/DD/YYYY or MM/DD/YY
  const m1 = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (m1) {
    let year = m1[3];
    if (year.length === 2) year = '20' + year;
    return `${m1[1].padStart(2, '0')}/${m1[2].padStart(2, '0')}/${year}`;
  }
  // YYYY-MM-DD
  const m2 = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m2) return `${m2[2]}/${m2[3]}/${m2[1]}`;
  // MM-DD-YYYY
  const m3 = s.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (m3) return `${m3[1].padStart(2, '0')}/${m3[2].padStart(2, '0')}/${m3[3]}`;
  return null;
}

function detectColumns(headers: string[]): ColumnMap | null {
  const lower = headers.map(h => h.toLowerCase().replace(/[^a-z]/g, ''));
  const find = (...keywords: string[]) =>
    lower.findIndex(h => keywords.some(k => h.includes(k)));

  const dateIdx = find('date', 'postingdate', 'transdate', 'posted');
  const descIdx = find('description', 'memo', 'narrative', 'detail', 'payee', 'name', 'merchant');
  const amtIdx = find('amount', 'total');
  const debitIdx = find('debit', 'withdrawal', 'charge');
  const creditIdx = find('credit', 'deposit');

  if (dateIdx === -1) return null;
  // Need either description or at least an amount column
  const dIdx = descIdx !== -1 ? descIdx : -1;

  if (amtIdx !== -1) {
    return { date: dateIdx, description: dIdx !== -1 ? dIdx : (dateIdx === 0 ? 1 : 0), amount: amtIdx };
  }
  if (debitIdx !== -1 || creditIdx !== -1) {
    return {
      date: dateIdx,
      description: dIdx !== -1 ? dIdx : (dateIdx === 0 ? 1 : 0),
      amount: -1,
      debit: debitIdx !== -1 ? debitIdx : undefined,
      credit: creditIdx !== -1 ? creditIdx : undefined,
    };
  }

  // Fallback: assume Date, Description, Amount order
  if (headers.length >= 3) {
    return { date: 0, description: 1, amount: headers.length - 1 };
  }

  return null;
}

export function parseCSV(text: string): RawTransaction[] {
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0]);
  const colMap = detectColumns(headers);
  if (!colMap) {
    // Try without headers (first row might be data)
    // Assume: Date, Description, Amount
    const transactions: RawTransaction[] = [];
    for (const line of lines) {
      const cells = parseCSVLine(line);
      if (cells.length < 3) continue;
      const date = tryParseDate(cells[0]);
      if (!date) continue;
      const amount = tryParseAmount(cells[cells.length - 1]);
      if (amount === null) continue;
      const desc = cells.slice(1, cells.length - 1).join(' ').trim();
      if (desc) transactions.push({ date, description: desc, amount });
    }
    return transactions;
  }

  const transactions: RawTransaction[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCSVLine(lines[i]);
    if (cells.length < 3) continue;

    const date = tryParseDate(cells[colMap.date]);
    if (!date) continue;

    const desc = colMap.description >= 0 ? cells[colMap.description] : '';
    if (!desc || desc.length < 2) continue;

    let amount: number;
    if (colMap.amount >= 0) {
      const a = tryParseAmount(cells[colMap.amount]);
      if (a === null) continue;
      amount = a;
    } else {
      const debit = colMap.debit !== undefined ? tryParseAmount(cells[colMap.debit]) : null;
      const credit = colMap.credit !== undefined ? tryParseAmount(cells[colMap.credit]) : null;
      if (debit !== null && debit !== 0) amount = -Math.abs(debit);
      else if (credit !== null && credit !== 0) amount = Math.abs(credit);
      else continue;
    }

    transactions.push({ date, description: desc, amount });
  }

  return transactions;
}

// ── OFX/QFX Parsing ─────────────────────────────────────────────────────────
// OFX is XML-like format used by banks for financial data export

export function parseOFX(text: string): RawTransaction[] {
  const transactions: RawTransaction[] = [];
  // Find all STMTTRN blocks
  const txnBlocks = text.split(/<STMTTRN>/i).slice(1);

  for (const block of txnBlocks) {
    const end = block.indexOf('</STMTTRN>');
    const txnText = end >= 0 ? block.slice(0, end) : block;

    const getField = (tag: string): string => {
      const regex = new RegExp(`<${tag}>([^<\\n]+)`, 'i');
      const m = txnText.match(regex);
      return m ? m[1].trim() : '';
    };

    const dateRaw = getField('DTPOSTED');
    const amountRaw = getField('TRNAMT');
    const name = getField('NAME') || getField('MEMO') || getField('PAYEE');

    if (!dateRaw || !amountRaw || !name) continue;

    // OFX date format: YYYYMMDD or YYYYMMDDHHMMSS
    const dateMatch = dateRaw.match(/^(\d{4})(\d{2})(\d{2})/);
    if (!dateMatch) continue;
    const date = `${dateMatch[2]}/${dateMatch[3]}/${dateMatch[1]}`;

    const amount = parseFloat(amountRaw);
    if (isNaN(amount)) continue;

    transactions.push({ date, description: name, amount });
  }

  return transactions;
}
