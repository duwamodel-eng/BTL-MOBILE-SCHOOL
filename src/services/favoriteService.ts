import AsyncStorage from '@react-native-async-storage/async-storage';
import { Food } from '../types/Food';

const FAVORITES_KEY = 'iuhfood_favorites';

export const getFavorites = async (): Promise<Food[]> => {
  const data = await AsyncStorage.getItem(FAVORITES_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveFavorites = async (foods: Food[]): Promise<void> => {
  await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(foods));
};