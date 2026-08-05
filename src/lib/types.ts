export type CurrencyCode =
  | "GBP"
  | "EUR"
  | "USD"
  | "CAD"
  | "JPY"
  | "SGD"
  | "AUD"
  | "IDR"
  | "SAR";

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

export interface BalanceRow {
  currency: CurrencyCode;
  available: number;
  required: number;
  outgoing: number;
  incoming: number;
  margin: number;
}

export interface RibbonBalance {
  currency: CurrencyCode;
  amount: number;
}

export interface DisputeRow {
  id: string;
  date: string;
  disputeId: string;
  paymentType: string;
  referenceId: string;
  amount: number;
  currency: CurrencyCode;
  status: "Solved" | "Open" | "Pending";
  action: string;
}

export interface LedgerEntry {
  id: string;
  date: string;
  type: string;
  description: string;
  amount: number;
  currency: CurrencyCode;
  balance: number;
  status: "Completed" | "Pending" | "Failed";
  reference?: string;
}

export interface Conversion {
  id: string;
  date: string;
  sellCurrency: CurrencyCode;
  sellAmount: number;
  buyCurrency: CurrencyCode;
  buyAmount: number;
  rate: number;
  status: "Completed" | "Pending" | "Cancelled";
}

export interface Payment {
  id: string;
  date: string;
  beneficiary: string;
  paymentType: string;
  reference: string;
  amount: number;
  currency: CurrencyCode;
  fee: number;
  status: "Completed" | "Processing" | "Failed" | "Draft";
}

export interface Transaction {
  id: string;
  date: string;
  type: string;
  counterparty: string;
  reference: string;
  amount: number;
  currency: CurrencyCode;
  status: "Completed" | "Pending" | "Failed";
}

export interface ProfileData {
  fullName: string;
  email: string;
  phone: string;
  company: string;
  companyFull: string;
  role: string;
  address: string;
  country: string;
  approvalLimit: number;
  approvalCurrency: CurrencyCode;
}

export interface Beneficiary {
  id: string;
  type: "Individual" | "Company";
  name: string;
  email?: string;
  phone?: string;
  bank: string;
  account: string;
  accountName?: string;
  routingNumber?: string;
  swift?: string;
  currency: CurrencyCode;
  country: string;
  address?: string;
  status: "Active" | "Inactive";
}

export interface OnboardingDoc {
  id: string;
  name: string;
  required: boolean;
  status: "Missing" | "Uploaded" | "Approved" | "Rejected";
  fileName?: string;
  uploadedAt?: string;
}

export interface Director {
  id: string;
  name: string;
  role: string;
  nationality: string;
  idNumber: string;
}

export interface OnboardingState {
  companyName: string;
  registrationNumber: string;
  incorporationDate: string;
  country: string;
  address: string;
  businessType: string;
  documents: OnboardingDoc[];
  directors: Director[];
  kybStatus: "Not started" | "In progress" | "Under review" | "Approved";
  kycStatus: "Not started" | "In progress" | "Under review" | "Approved";
}

export interface ApiKey {
  id: string;
  name: string;
  keyPreview: string;
  fullKey?: string;
  createdAt: string;
  lastUsed: string;
  status: "Active" | "Revoked";
  environment: "Live" | "Sandbox";
}

export interface Webhook {
  id: string;
  url: string;
  events: string[];
  status: "Active" | "Inactive";
  secret: string;
  createdAt: string;
  lastDelivery?: string;
}

export interface Transfer {
  id: string;
  date: string;
  fromAccount: string;
  toAccount: string;
  amount: number;
  currency: CurrencyCode;
  reference: string;
  status: "Completed" | "Processing" | "Failed";
}

export interface ProductRate {
  id: string;
  product: string;
  corridor: string;
  currency: CurrencyCode;
  rateType: "Fixed" | "Floating";
  rate: number;
  fee: number;
  status: "Active" | "Inactive";
  assigned: boolean;
}
