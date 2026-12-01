
import api from './api';
import { Order, CreateOrder } from '../types/Order';

export const createOrder = async (
  order: CreateOrder
): Promise<Order> => {
  const response = await api.post<Order>('/orders', order);
  return response.data;
};

export const getOrders = async (): Promise<Order[]> => {
  const response = await api.get<Order[]>('/orders');
  return response.data;
};

export const getOrderById = async (id: string): Promise<Order> => {
  const response = await api.get<Order>(`/orders/${id}`);
  return response.data;
};

export const cancelOrder = async (id: string): Promise<Order> => {
  const response = await api.put<Order>(`/orders/${id}`, {
    status: 'Cancelled',
  });
  return response.data;
};