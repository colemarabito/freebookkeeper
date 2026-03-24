export type EntityType = 'business' | 'rental';

export interface Entity {
  id: string;
  name: string;
  type: EntityType;
  address?: string; // for rental properties
  units?: number;   // for rental properties
}

export interface RawTransaction {
  date: string;
  description: string;
  amount: number;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
  entityId: string;
  confidence: string;
  autoMatched: boolean;
}

export interface SavedStatement {
  id: string;
  entityId: string;
  label: string;
  filename: string;
  transactions: Transaction[];
  savedAt: string;
}
