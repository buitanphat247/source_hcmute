import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { ProfessorInfoResponse } from '../types';

/**
 * Reconstructed from Metro Module 1222 (professorInformationSlice)
 */
export interface ProfessorInformationState {
  professor: ProfessorInfoResponse | null;
}

const initialState: ProfessorInformationState = {
  professor: null,
};

const professorInformationSlice = createSlice({
  name: 'professorInformation',
  initialState,
  reducers: {
    updateProfessor(state, action: PayloadAction<ProfessorInfoResponse>) {
      state.professor = action.payload;
    },
    removeProfessor(state) {
      state.professor = null;
    },
  },
});

export const { updateProfessor, removeProfessor } = professorInformationSlice.actions;
export const professorInformationReducer = professorInformationSlice.reducer;

