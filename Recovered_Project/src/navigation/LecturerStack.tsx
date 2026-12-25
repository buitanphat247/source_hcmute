import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  AcademicAdvisingScreen,
  AttendanceTakingScreen,
  AttendanceTeachingClassScreen,
  CancelClassScreen,
  ClassStudentsScreen,
  CourseDiscussionScreen,
  ExamProctoringScheduleScreen,
  HomeScreen,
  LecturerGetClassAttendanceScreen,
  LecturerTakeQRAttendanceScreen,
  MakeUpScreen,
  MarkDetailScreen,
  MenuScreen,
  ProfessorProfileScreen,
  RequestCancelClassScreen,
  RequestedRoomScreen,
  RoomBorrowScreen,
  SemesterClassScheduleScreen,
  StudentScheduleScreen,
  TeachingHoursDetailScreen,
  TeachingHoursScreen,
  TeachingScheduleScreen,
} from '../screens';
import type { LecturerStackParamList } from '../types';

const Stack = createNativeStackNavigator<LecturerStackParamList>();

export function LecturerStack(): React.ReactElement {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeScreen" component={HomeScreen} />
      <Stack.Screen name="TeachingScheduleScreen" component={TeachingScheduleScreen} />
      <Stack.Screen name="SemesterClassScheduleScreen" component={SemesterClassScheduleScreen} />
      <Stack.Screen name="TeachingHoursScreen" component={TeachingHoursScreen} />
      <Stack.Screen name="TeachingHoursDetailScreen" component={TeachingHoursDetailScreen} />
      <Stack.Screen name="LecturerGetClassAttendanceScreen" component={LecturerGetClassAttendanceScreen} />
      <Stack.Screen name="LecturerTakeQRAttendanceScreen" component={LecturerTakeQRAttendanceScreen} />
      <Stack.Screen name="ProfessorProfileScreen" component={ProfessorProfileScreen} />
      <Stack.Screen name="AcademicAdvisingScreen" component={AcademicAdvisingScreen} />
      <Stack.Screen name="ClassStudentsScreen" component={ClassStudentsScreen} />
      <Stack.Screen name="StudentScheduleScreen" component={StudentScheduleScreen} />
      <Stack.Screen name="MarkDetailScreen" component={MarkDetailScreen} />
      <Stack.Screen name="AttendanceTeachingClassScreen" component={AttendanceTeachingClassScreen} />
      <Stack.Screen name="AttendanceTakingScreen" component={AttendanceTakingScreen} />
      <Stack.Screen name="ExamProctoringScheduleScreen" component={ExamProctoringScheduleScreen} />
      <Stack.Screen name="CancelClassScreen" component={CancelClassScreen} />
      <Stack.Screen name="MakeUpScreen" component={MakeUpScreen} />
      <Stack.Screen name="RequestCancelClassScreen" component={RequestCancelClassScreen} />
      <Stack.Screen name="RequestedRoomScreen" component={RequestedRoomScreen} />
      <Stack.Screen name="RoomBorrowScreen" component={RoomBorrowScreen} />
      <Stack.Screen name="CourseDiscussionScreen" component={CourseDiscussionScreen} />
      <Stack.Screen name="MenuScreen" component={MenuScreen} />
    </Stack.Navigator>
  );
}
