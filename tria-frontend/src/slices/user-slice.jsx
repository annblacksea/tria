import { createSlice } from '@reduxjs/toolkit';
import { ROLE } from '../constants/roles';

const initialState = {
  id: null,
  login: null,
  roleId: ROLE.GUEST,
  registeredAt: null,
  favorite: [],
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser(state, action) {
      return {
        ...initialState,
        ...(action.payload || {}),
        favorite: action.payload?.favorite ?? [],
      };
    },
    logout() {
      return { ...initialState, favorite: [] };
    },
    addFavorite(state, action) {
      if (!state.favorite.includes(action.payload)) {
        state.favorite.push(action.payload);
      }
    },
    deleteFavorite(state, action) {
      state.favorite = state.favorite.filter((postId) => postId !== action.payload);
    },
  },
});

export const { setUser, logout, addFavorite, deleteFavorite } = userSlice.actions;

export default userSlice.reducer;
