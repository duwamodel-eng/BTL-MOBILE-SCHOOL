
export interface Order {
  id: string;
  userId: string;
  customerName: string;
  phone: string;
  itemsJson: string;

  subtotal: number;
  voucherCode?: string;
  discount?: number;
  total: number;

  address: string;
  paymentMethod: string;
  status: string;
  createdAt: string;
}

export interface CreateOrder {
  userId: string;
  customerName: string;
  phone: string;
  itemsJson: string;

  subtotal: number;
  voucherCode?: string;
  discount: number;
  total: number;

  address: string;
  paymentMethod: string;
  status: string;
  createdAt: string;
}
