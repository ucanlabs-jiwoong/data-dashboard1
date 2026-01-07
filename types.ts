
export interface RawSalesData {
  month: string;
  product: string;
  revenue: number;
}

export interface MonthlyStats {
  month: string;
  totalRevenue: number;
  growthRate?: number | null;
}

export interface ProductStats {
  product: string;
  totalRevenue: number;
}
