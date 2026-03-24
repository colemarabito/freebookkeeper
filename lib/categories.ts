import { EntityType, Transaction } from './types';

// ── Schedule C Line Items (Business) ────────────────────────────────────────

export const SCHEDULE_C_LINES: [string, string][] = [
  ['1', 'Gross receipts or sales'],
  ['2', 'Returns and allowances'],
  ['6', 'Other income'],
  ['8', 'Advertising'],
  ['9', 'Car and truck expenses'],
  ['10', 'Commissions and fees'],
  ['11', 'Contract labor'],
  ['13', 'Depreciation'],
  ['15', 'Insurance (other than health)'],
  ['16b', 'Other interest'],
  ['17', 'Legal and professional services'],
  ['18', 'Office expense'],
  ['20b', 'Rent — business property'],
  ['21', 'Repairs and maintenance'],
  ['22', 'Supplies'],
  ['23', 'Taxes and licenses'],
  ['24a', 'Travel'],
  ['24b', 'Deductible meals'],
  ['25', 'Utilities'],
  ['26', 'Wages'],
  ['27', 'Other expenses'],
];

// ── Schedule E Line Items (Rental) ──────────────────────────────────────────

export const SCHEDULE_E_LINES: [string, string][] = [
  ['3', 'Rents received'],
  ['5', 'Advertising'],
  ['7', 'Cleaning and maintenance'],
  ['9', 'Insurance'],
  ['10', 'Legal and professional fees'],
  ['11', 'Management fees'],
  ['12', 'Mortgage interest'],
  ['14', 'Repairs'],
  ['15', 'Supplies'],
  ['16', 'Taxes'],
  ['17', 'Utilities'],
  ['19', 'Other'],
];

export function getLines(type: EntityType) {
  return type === 'business' ? SCHEDULE_C_LINES : SCHEDULE_E_LINES;
}

export function getAllCategories(type: EntityType) {
  return getLines(type).map(([num, name]) => `Line ${num}: ${name}`);
}

export function getDefaultIncome(type: EntityType) {
  return type === 'business' ? 'Line 1: Gross receipts or sales' : 'Line 3: Rents received';
}

export function getDefaultExpense(type: EntityType) {
  return type === 'business' ? 'Line 27: Other expenses' : 'Line 19: Other';
}

// ── Combined category maps ──────────────────────────────────────────────────

const SCHEDULE_C_MAP: Record<string, [string, string]> = {
  'Business Income': ['1', 'Gross receipts or sales'],
  'Sales': ['1', 'Gross receipts or sales'],
  'Other Income': ['6', 'Other income'],
  'Advertising': ['8', 'Advertising'],
  'Car & Truck': ['9', 'Car and truck expenses'],
  'Gas & Fuel': ['9', 'Car and truck expenses'],
  'Commissions': ['10', 'Commissions and fees'],
  'Processing Fees': ['10', 'Commissions and fees'],
  'Contract Labor': ['11', 'Contract labor'],
  'Insurance': ['15', 'Insurance (other than health)'],
  'Other Interest': ['16b', 'Other interest'],
  'Legal & Professional': ['17', 'Legal and professional services'],
  'Office Expense': ['18', 'Office expense'],
  'Rent': ['20b', 'Rent — business property'],
  'Repairs & Maintenance': ['21', 'Repairs and maintenance'],
  'Supplies': ['22', 'Supplies'],
  'Taxes & Licenses': ['23', 'Taxes and licenses'],
  'Travel': ['24a', 'Travel'],
  'Meals': ['24b', 'Deductible meals'],
  'Utilities': ['25', 'Utilities'],
  'Wages': ['26', 'Wages'],
  'Other Expense': ['27', 'Other expenses'],
  'Bank Fees': ['27', 'Other expenses'],
  'Transfer': ['27', 'Other expenses'],
};

const SCHEDULE_E_MAP: Record<string, [string, string]> = {
  'Rental Income': ['3', 'Rents received'],
  'Advertising': ['5', 'Advertising'],
  'Cleaning & Turnover': ['7', 'Cleaning and maintenance'],
  'Landscaping': ['7', 'Cleaning and maintenance'],
  'Insurance': ['9', 'Insurance'],
  'Legal & Professional Fees': ['10', 'Legal and professional fees'],
  'Property Management Fees': ['11', 'Management fees'],
  'Mortgage Payment': ['12', 'Mortgage interest'],
  'Repairs & Maintenance': ['14', 'Repairs'],
  'Supplies': ['15', 'Supplies'],
  'Property Taxes': ['16', 'Taxes'],
  'Utilities': ['17', 'Utilities'],
  'Other Expense': ['19', 'Other'],
  'Bank Fees': ['19', 'Other'],
  'Transfer': ['19', 'Other'],
};

// ── Built-in rules (combined) ───────────────────────────────────────────────

const BUSINESS_RULES: [string, string][] = [
  // Income
  ['deposit', 'Business Income'], ['payment received', 'Business Income'],
  ['stripe', 'Business Income'], ['square', 'Business Income'], ['shopify', 'Business Income'],
  ['merchant deposit', 'Business Income'], ['ach credit', 'Business Income'],
  ['direct deposit', 'Business Income'], ['mobile check deposit', 'Business Income'],
  ['interest payment', 'Other Income'], ['interest earned', 'Other Income'],
  ['cashback', 'Other Income'], ['reward', 'Other Income'],
  // Advertising
  ['google ads', 'Advertising'], ['facebook ads', 'Advertising'], ['meta ads', 'Advertising'],
  ['mailchimp', 'Advertising'], ['canva', 'Advertising'], ['marketing', 'Advertising'],
  ['godaddy', 'Advertising'], ['hosting', 'Advertising'], ['domain', 'Advertising'],
  ['squarespace', 'Advertising'], ['wix', 'Advertising'],
  // Car & Truck
  ['gas station', 'Car & Truck'], ['shell oil', 'Car & Truck'], ['chevron', 'Car & Truck'],
  ['exxon', 'Car & Truck'], ['speedway', 'Car & Truck'], ['bp ', 'Car & Truck'],
  ['parking', 'Car & Truck'], ['toll', 'Car & Truck'], ['ez pass', 'Car & Truck'],
  ['uber', 'Car & Truck'], ['lyft', 'Car & Truck'],
  ['autozone', 'Car & Truck'], ['oil change', 'Car & Truck'],
  // Commissions
  ['processing fee', 'Processing Fees'], ['stripe fee', 'Processing Fees'],
  ['square fee', 'Processing Fees'], ['paypal fee', 'Processing Fees'],
  ['platform fee', 'Commissions'],
  // Contract Labor
  ['contractor', 'Contract Labor'], ['freelance', 'Contract Labor'],
  ['upwork', 'Contract Labor'], ['1099', 'Contract Labor'],
  // Legal & Professional
  ['attorney', 'Legal & Professional'], ['lawyer', 'Legal & Professional'],
  ['accountant', 'Legal & Professional'], ['cpa', 'Legal & Professional'],
  ['quickbooks', 'Legal & Professional'], ['bookkeep', 'Legal & Professional'],
  ['consultant', 'Legal & Professional'], ['tax prep', 'Legal & Professional'],
  // Office
  ['office depot', 'Office Expense'], ['staples', 'Office Expense'],
  ['microsoft', 'Office Expense'], ['adobe', 'Office Expense'],
  ['zoom', 'Office Expense'], ['slack', 'Office Expense'], ['dropbox', 'Office Expense'],
  ['postage', 'Office Expense'], ['usps', 'Office Expense'], ['fedex', 'Office Expense'],
  ['ups ', 'Office Expense'], ['shipping', 'Office Expense'],
  // Rent
  ['rent ', 'Rent'], ['lease payment', 'Rent'], ['coworking', 'Rent'], ['wework', 'Rent'],
  // Travel
  ['airline', 'Travel'], ['delta', 'Travel'], ['united', 'Travel'],
  ['southwest', 'Travel'], ['hotel', 'Travel'], ['marriott', 'Travel'],
  ['hilton', 'Travel'], ['airbnb', 'Travel'], ['rental car', 'Travel'],
  ['hertz', 'Travel'], ['expedia', 'Travel'],
  // Meals
  ['restaurant', 'Meals'], ['starbucks', 'Meals'], ['mcdonald', 'Meals'],
  ['chipotle', 'Meals'], ['doordash', 'Meals'], ['grubhub', 'Meals'],
  ['uber eats', 'Meals'], ['cafe', 'Meals'], ['coffee', 'Meals'],
  ['pizza', 'Meals'], ['catering', 'Meals'],
  // Wages
  ['payroll', 'Wages'], ['gusto', 'Wages'], ['adp ', 'Wages'], ['paychex', 'Wages'],
  // Taxes
  ['tax payment', 'Taxes & Licenses'], ['sales tax', 'Taxes & Licenses'],
  ['license', 'Taxes & Licenses'], ['permit', 'Taxes & Licenses'],
  ['irs ', 'Taxes & Licenses'],
];

const RENTAL_RULES: [string, string][] = [
  // Income
  ['rentalrent', 'Rental Income'], ['zego', 'Rental Income'], ['zg - your rental', 'Rental Income'],
  ['rent payment', 'Rental Income'], ['tenant', 'Rental Income'],
  ['paylease', 'Rental Income'], ['mobile check deposit', 'Rental Income'],
  ['deposit branch', 'Rental Income'], ['hap ', 'Rental Income'],
  ['housing auth', 'Rental Income'], ['interest payment', 'Rental Income'],
  // Repairs
  ['home depot', 'Repairs & Maintenance'], ['lowes', 'Repairs & Maintenance'],
  ["lowe's", 'Repairs & Maintenance'], ['ace hardware', 'Repairs & Maintenance'],
  ['menards', 'Repairs & Maintenance'], ['hvac', 'Repairs & Maintenance'],
  ['plumb', 'Repairs & Maintenance'], ['repair', 'Repairs & Maintenance'],
  ['handyman', 'Repairs & Maintenance'], ['appliance', 'Repairs & Maintenance'],
  // Mortgage
  ['mortgage', 'Mortgage Payment'], ['loan pmt', 'Mortgage Payment'],
  ['loan pay', 'Mortgage Payment'], ['escrow', 'Mortgage Payment'],
  // Property Management
  ['property manage', 'Property Management Fees'], ['management fee', 'Property Management Fees'],
  // Landscaping
  ['landscap', 'Landscaping'], ['lawn', 'Landscaping'], ['snow removal', 'Landscaping'],
  ['tree service', 'Landscaping'], ['cleaning', 'Cleaning & Turnover'],
  // Property Taxes
  ['county treasurer', 'Property Taxes'], ['property tax', 'Property Taxes'],
  ['tax bill', 'Property Taxes'],
  // Legal
  ['attorney', 'Legal & Professional Fees'], ['lawyer', 'Legal & Professional Fees'],
  ['eviction', 'Legal & Professional Fees'], ['court', 'Legal & Professional Fees'],
  // Advertising
  ['zillow', 'Advertising'], ['apartments.com', 'Advertising'],
];

const SHARED_RULES: [string, string][] = [
  // Insurance
  ['insurance', 'Insurance'], ['state farm', 'Insurance'], ['allstate', 'Insurance'],
  ['progressive', 'Insurance'], ['nationwide', 'Insurance'], ['geico', 'Insurance'],
  // Utilities
  ['electric', 'Utilities'], ['gas bill', 'Utilities'], ['water', 'Utilities'],
  ['sewer', 'Utilities'], ['spectrum', 'Utilities'], ['comcast', 'Utilities'],
  ['xfinity', 'Utilities'], ['at&t', 'Utilities'], ['verizon', 'Utilities'],
  ['utility', 'Utilities'], ['duke energy', 'Utilities'], ['enbridge', 'Utilities'],
  ['first energy', 'Utilities'], ['trash', 'Utilities'], ['waste manage', 'Utilities'],
  ['internet', 'Utilities'], ['phone', 'Utilities'],
  // Supplies
  ['amazon', 'Supplies'], ['walmart', 'Supplies'], ['target', 'Supplies'],
  ['costco', 'Supplies'], ['dollar general', 'Supplies'],
  // Repairs
  ['maintenance', 'Repairs & Maintenance'],
  // Other
  ['bank fee', 'Bank Fees'], ['service charge', 'Bank Fees'], ['overdraft', 'Bank Fees'],
  ['transfer', 'Transfer'], ['venmo', 'Other Expense'], ['zelle', 'Other Expense'],
  ['credit card', 'Other Expense'], ['crdtcard', 'Other Expense'],
  ['ccpymt', 'Other Expense'], ['onlinepayment', 'Other Expense'],
  ['autopay', 'Other Expense'], ['bill pay', 'Other Expense'],
  ['coinbase', 'Other Expense'], ['robinhood', 'Other Expense'],
  ['payment', 'Other Expense'], ['pmt', 'Other Expense'],
];

// ── Categorization ──────────────────────────────────────────────────────────

function toLine(rawCat: string, type: EntityType): string | null {
  const map = type === 'business' ? SCHEDULE_C_MAP : SCHEDULE_E_MAP;
  const entry = map[rawCat];
  if (entry) return `Line ${entry[0]}: ${entry[1]}`;
  return null;
}

export function matchCategory(
  description: string,
  type: EntityType,
  learnedRules: Record<string, string>
): string | null {
  const descLower = description.toLowerCase();

  // Learned rules first
  for (const [pattern, category] of Object.entries(learnedRules)) {
    if (descLower.includes(pattern.toLowerCase())) return category;
  }

  // Entity-specific rules
  const specificRules = type === 'business' ? BUSINESS_RULES : RENTAL_RULES;
  for (const [pattern, rawCat] of specificRules) {
    if (descLower.includes(pattern)) return toLine(rawCat, type) || rawCat;
  }

  // Shared rules
  for (const [pattern, rawCat] of SHARED_RULES) {
    if (descLower.includes(pattern)) return toLine(rawCat, type) || rawCat;
  }

  return null;
}

// ── Helpers ─────────────────────────────────────────────────────────────────

export function getCatLine(category: string): string {
  const m = category.match(/^Line (\d+\w?)/);
  return m ? m[1] : '27';
}

export function buildTotals(transactions: Transaction[]): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const txn of transactions) {
    const line = getCatLine(txn.category);
    totals[line] = (totals[line] || 0) + txn.amount;
  }
  return totals;
}

export function calcNet(totals: Record<string, number>, type: EntityType): { income: number; expenses: number } {
  const incomeLines = type === 'business' ? ['1', '6'] : ['3'];
  const income = incomeLines.reduce((s, l) => s + (totals[l] || 0), 0);
  const expenses = Object.entries(totals)
    .filter(([k]) => !incomeLines.includes(k) && k !== '2')
    .reduce((s, [, v]) => s + v, 0);
  return { income, expenses };
}
