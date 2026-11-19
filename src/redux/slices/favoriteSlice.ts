import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Food } from '../../types/Food';

interface FavoriteState {
  items: Food[];
}

const initialState: FavoriteState = {
  items: [],
};

const favoriteSlice = createSlice({
  name: 'favorite',
  initialState,
  reducers: {
    setFavorites: (state, action: PayloadAction<Food[]>) => {
      state.items = action.payload;
    },

    toggleFavorite: (state, action: PayloadAction<Food>) => {
      const exists = state.items.some(
        (item) => item.id === action.payload.id
      );

      if (exists) {
        state.items = state.items.filter(
          (item) => item.id !== action.payload.id
        );
      } else {
        state.items.push(action.payload);
      }
    },
  },
});

export const { setFavorites, toggleFavorite } = favoriteSlice.actions;
export default favoriteSlice.reducer;