import { configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import { appConfigReducer, appDefaultConfig } from './appConfigSlice';
import { authReducer } from './authSlice';
import { professorInformationReducer } from './professorInformationSlice';
import { studentInformationReducer } from './studentInformationSlice';

/**
 * Reconstructed from Metro Module 1212, 1213, 1221, 1222, 1223 & 1224
 */
export const ReduxStore = configureStore({
  reducer: {
    appConfig: appConfigReducer,
    userState: authReducer,
    studentInformation: studentInformationReducer,
    professorInformation: professorInformationReducer,
  },
});

export type RootState = ReturnType<typeof ReduxStore.getState>;
export type AppDispatch = typeof ReduxStore.dispatch;

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export { appDefaultConfig };
export * from './appConfigSlice';
export * from './authSlice';
export * from './studentInformationSlice';
export * from './professorInformationSlice';
