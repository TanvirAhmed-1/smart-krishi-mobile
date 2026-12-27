import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface AuthUser {
  id?: string;
  _id?: string;
  fullName: string;
  phone?: string;
  email?: string;
  role: string;
  upazilaId?: string;
  districtBn?: string;
  upazilaBn?: string;
  farmingType?: string;
  avatarUrl?: string;
  favoriteCrops?: string[];
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<{ user: AuthUser; token: string }>) {
      state.user = action.payload.user;
      state.token = action.payload.token;
    },
    updateAuthUser(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload;
    },
    logout(state) {
      state.user = null;
      state.token = null;
    },
  },
});

export const { setCredentials, updateAuthUser, logout } = authSlice.actions;
export default authSlice.reducer;
