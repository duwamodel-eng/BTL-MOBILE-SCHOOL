
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Food } from '../../types/Food';

export interface CartItem {
  food: Food;
  quantity: number;
}

interface CartState {
  items: CartItem[];
}

const initialState: CartState = {
  items: [],
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<Food>) => {
      const food = action.payload;

      const existingItem = state.items.find(
        (item) => item.food.id === food.id
      );

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({
          food,
          quantity: 1,
        });
      }
    },

    increaseQuantity: (state, action: PayloadAction<string>) => {
      const item = state.items.find(
        (item) => item.food.id === action.payload
      );

      if (item) {
        item.quantity += 1;
      }
    },

    decreaseQuantity: (state, action: PayloadAction<string>) => {
      const item = state.items.find(
        (item) => item.food.id === action.payload
      );

      if (!item) return;

      if (item.quantity <= 1) {
        state.items = state.items.filter(
          (i) => i.food.id !== action.payload
        );
      } else {
        item.quantity -= 1;
      }
    },

    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(
        (item) => item.food.id !== action.payload
      );
    },

    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const {
  addToCart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
