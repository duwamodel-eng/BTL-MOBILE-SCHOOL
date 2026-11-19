
export interface Voucher {
  code: string;
  title: string;
  description: string;
  type: 'percent' | 'fixed';
  value: number;
  maxDiscount?: number;
  minOrder: number;
}

export const VOUCHERS: Voucher[] = [
  {
    code: 'IUHFOOD10',
    title: 'Giảm 10%',
    description: 'Giảm 10%, tối đa 15.000đ',
    type: 'percent',
    value: 10,
    maxDiscount: 15000,
    minOrder: 50000,
  },
  {
    code: 'IUHFOOD15',
    title: 'Giảm 15.000đ',
    description: 'Giảm trực tiếp 15.000đ',
    type: 'fixed',
    value: 15000,
    minOrder: 100000,
  },
  {
    code: 'IUHFOOD20',
    title: 'Giảm 20%',
    description: 'Giảm 20%, tối đa 30.000đ',
    type: 'percent',
    value: 20,
    maxDiscount: 30000,
    minOrder: 150000,
  },
];

export const calculateDiscount = (
  subtotal: number,
  voucher: Voucher
): number => {
  if (subtotal < voucher.minOrder) {
    return 0;
  }

  if (voucher.type === 'fixed') {
    return Math.min(voucher.value, subtotal);
  }

  const discount = (subtotal * voucher.value) / 100;

  return Math.min(
    discount,
    voucher.maxDiscount ?? discount,
    subtotal
  );
};
