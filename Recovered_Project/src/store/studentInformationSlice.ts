import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { StudentInfoResponse } from '../types';

/**
 * Reconstructed from Metro Module 1223 (studentInformationSlice)
 */
export interface StudentInformationState {
  sinhVien: StudentInfoResponse | null;
  profilePicture: string | null;
}

const initialState: StudentInformationState = {
  sinhVien: null,
  profilePicture: null,
};

const studentInformationSlice = createSlice({
  name: 'studentInformation',
  initialState,
  reducers: {
    updateStudent(state, action: PayloadAction<StudentInfoResponse>) {
      state.sinhVien = action.payload;
    },
    updateStudentProfilePicture(state, action: PayloadAction<string | null>) {
      state.profilePicture = action.payload;
    },
    removeStudent(state) {
      state.sinhVien = null;
      state.profilePicture = null;
    },
  },
});

export const { updateStudent, updateStudentProfilePicture, removeStudent } =
  studentInformationSlice.actions;
export const studentInformationReducer = studentInformationSlice.reducer;

