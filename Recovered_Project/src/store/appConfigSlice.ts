import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppConfigState } from '../types';

/**
 * Reconstructed from Metro Module 1219 & 1221 (appStateSlice / appDefaultConfig)
 * Initial values sourced from BuildConfig.java
 */
export const appDefaultConfig: AppConfigState = {
  customer: 'HCMUTE',
  customerFullVi: 'Trường Đại học Công nghệ Kỹ thuật TP.HCM',
  customerFullEn: 'HCMC University of Technology and Engineering',
  ebillUrl: 'https://e-bills.vn/pay/',
  ebillCustomerId: 'hcmute',
  gpaScales: ['10', '4'],
  languages: ['vi', 'en-US'],
  isInitializing: true,
  isBiometrySupported: false,
  isBiometryEnabled: false,
  isUpdatingHomeFeature: false,
};

const appConfigSlice = createSlice({
  name: 'appState',
  initialState: appDefaultConfig,
  reducers: {
    appStateInitialize(state) {
      state.isInitializing = true;
    },
    appStateFinish(state) {
      state.isInitializing = false;
    },
    updateAppConfigs(state, action: PayloadAction<Partial<AppConfigState>>) {
      Object.assign(state, action.payload);
    },
    updateBiometrySupported(state, action: PayloadAction<boolean>) {
      state.isBiometrySupported = action.payload;
    },
    updateBiometryEnabled(state, action: PayloadAction<boolean>) {
      state.isBiometryEnabled = action.payload;
    },
    updateHomeFeature(state) {
      state.isUpdatingHomeFeature = true;
    },
    completeUpdateHomeFeature(state) {
      state.isUpdatingHomeFeature = false;
    },
  },
});

export const {
  appStateInitialize,
  appStateFinish,
  updateAppConfigs,
  updateBiometrySupported,
  updateBiometryEnabled,
  updateHomeFeature,
  completeUpdateHomeFeature,
} = appConfigSlice.actions;

export const appConfigReducer = appConfigSlice.reducer;
