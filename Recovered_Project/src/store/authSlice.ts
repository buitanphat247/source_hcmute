import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppRole } from '../types';

export interface UserState {
  isAuthenticated: boolean;
  role: AppRole;
  displayName: string;
  userId: string;
  accessToken?: string;
  refreshToken?: string;
  courseRegistrationToken?: string;
}

/**
 * Reconstructed from Metro Module 1224 (userStateSlice: login, logout, updateUser, removeUser)
 */
const initialState: UserState = {
  isAuthenticated: false,
  role: 'guest',
  displayName: 'Demo User',
  userId: 'DEMO-000',
};

const authSlice = createSlice({
  name: 'userState',
  initialState,
  reducers: {
    login(
      state,
      action: PayloadAction<{
        role: AppRole;
        displayName: string;
        userId?: string;
        accessToken?: string;
        refreshToken?: string;
        courseRegistrationToken?: string;
      }>
    ) {
      state.isAuthenticated = true;
      state.role = action.payload.role;
      state.displayName = action.payload.displayName;
      state.userId = action.payload.userId ?? 'DEMO-000';
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      if (action.payload.courseRegistrationToken) {
        state.courseRegistrationToken = action.payload.courseRegistrationToken;
      }
    },
    updateUser(state, action: PayloadAction<Partial<UserState>>) {
      Object.assign(state, action.payload);
    },
    logout(state) {
      state.isAuthenticated = false;
      state.role = 'guest';
      state.displayName = 'Demo User';
      state.userId = 'DEMO-000';
      state.accessToken = undefined;
      state.refreshToken = undefined;
      state.courseRegistrationToken = undefined;
    },
    removeUser(state) {
      state.isAuthenticated = false;
      state.role = 'guest';
      state.displayName = '';
      state.userId = '';
      state.accessToken = undefined;
      state.refreshToken = undefined;
      state.courseRegistrationToken = undefined;
    },
  },
});

export const { login, updateUser, logout, removeUser } = authSlice.actions;
export const signInDemo = login;
export const signOut = logout;
export const authReducer = authSlice.reducer;
