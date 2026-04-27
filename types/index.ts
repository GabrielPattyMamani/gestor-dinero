export type Currency = "ARS" | "USD";
export type Status = "pendiente" | "pagado";
export type FunFundTransactionType = "ingreso" | "egreso";

export interface Ingreso {
  id: string;
  user_id: string;
  amount: number;
  currency: Currency;
  description: string | null;
  date: string;
  created_at: string;
  updated_at: string;
}

export interface Egreso {
  id: string;
  user_id: string;
  amount: number;
  currency: Currency;
  description: string | null;
  date: string;
  created_at: string;
  updated_at: string;
}

export interface Mercaderia {
  id: string;
  user_id: string;
  description: string;
  amount: number;
  currency: Currency;
  date: string;
  image_url: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Deuda {
  id: string;
  user_id: string;
  creditor: string;
  amount: number;
  currency: Currency;
  due_date: string | null;
  status: Status;
  description: string | null;
  attachment_url: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Servicio {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  currency: Currency;
  due_date: string | null;
  status: Status;
  description: string | null;
  attachment_url: string | null;
  recurrent: boolean;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface FunFundConfig {
  id: string;
  user_id: string;
  monthly_percentage: number;
  created_at: string;
  updated_at: string;
}

export interface FunFundTransaction {
  id: string;
  user_id: string;
  amount: number;
  currency: Currency;
  type: FunFundTransactionType;
  description: string | null;
  date: string;
  created_at: string;
  updated_at: string;
}

export interface SaldoInicial {
  id: string;
  user_id: string;
  saldo_ars: number;
  saldo_usd: number;
  created_at: string;
  updated_at: string;
}

export interface FunFundWish {
  id: string;
  user_id: string;
  name: string;
  target_amount: number;
  currency: Currency;
  priority: number;
  created_at: string;
  updated_at: string;
}

export interface DolarRate {
  moneda: string;
  casa: string;
  nombre: string;
  compra: number;
  venta: number;
  fechaActualizacion: string;
}
