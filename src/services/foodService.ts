
import api from './api';
import { Food } from '../types/Food';

export const getFoods = async (): Promise<Food[]> => {
  const response = await api.get<Food[]>('/foods');
  return response.data;
};

export const getFoodById = async (id: string): Promise<Food> => {
  const response = await api.get<Food>(`/foods/${id}`);
  return response.data;
};
