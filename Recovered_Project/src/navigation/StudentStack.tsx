import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  AcademicDecisionScreen,
  AcademicRecordsScreen,
  AcademicTranscriptScreen,
  AttendanceRecordScreen,
  CertificateScreen,
  ClassScheduleScreen,
  ConfirmationLetterScreen,
  CourseClassRegistrationScreen,
  CourseDiscussionScreen,
  CourseEquivalencyScreen,
  CourseLookupScreen,
  CourseRegistrationHistoryScreen,
  CourseRegistrationScreen,
  EBillScreen,
  EnrollmentResultScreen,
  ExamScheduleScreen,
  ExaminationScreen,
  ExtracurricularTrainingScreen,
  GraduationAssessmentScreen,
  GraduationDiscussionScreen,
  HomeScreen,
  InvoiceDetailsScreen,
  InvoiceScreen,
  MarkDetailScreen,
  MedicalSupplyScreen,
  MenuScreen,
  QRPaymentScreen,
  ReceptionScreen,
  ResidencyBottomTabScreen,
  StudentCourseDiscussionScreen,
  StudentProfileScreen,
  StudentScheduleScreen,
  StudentTakeQRAttendanceScreen,
  StudyProgramScreen,
  ThesisDefenseScheduleScreen,
  TuitionFeeExtensionScreen,
  TuitionFeeScreen,
  TuitionPolicyScreen,
  UnderlyingConditionScreen,
} from '../screens';
import type { StudentStackParamList } from '../types';

const Stack = createNativeStackNavigator<StudentStackParamList>();

export function StudentStack(): React.ReactElement {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeScreen" component={HomeScreen} />
      <Stack.Screen name="StudentProfileScreen" component={StudentProfileScreen} />
      <Stack.Screen name="StudyProgramScreen" component={StudyProgramScreen} />
      <Stack.Screen name="ClassScheduleScreen" component={ClassScheduleScreen} />
      <Stack.Screen name="StudentScheduleScreen" component={StudentScheduleScreen} />
      <Stack.Screen name="ExamScheduleScreen" component={ExamScheduleScreen} />
      <Stack.Screen name="AcademicTranscriptScreen" component={AcademicTranscriptScreen} />
      <Stack.Screen name="AcademicDecisionScreen" component={AcademicDecisionScreen} />
      <Stack.Screen name="AcademicRecordsScreen" component={AcademicRecordsScreen} />
      <Stack.Screen name="MarkDetailScreen" component={MarkDetailScreen} />
      <Stack.Screen name="CourseRegistrationScreen" component={CourseRegistrationScreen} />
      <Stack.Screen name="CourseClassRegistrationScreen" component={CourseClassRegistrationScreen} />
      <Stack.Screen name="CourseLookupScreen" component={CourseLookupScreen} />
      <Stack.Screen name="CourseEquivalencyScreen" component={CourseEquivalencyScreen} />
      <Stack.Screen name="CourseDiscussionScreen" component={CourseDiscussionScreen} />
      <Stack.Screen name="StudentCourseDiscussionScreen" component={StudentCourseDiscussionScreen} />
      <Stack.Screen name="CourseRegistrationHistoryScreen" component={CourseRegistrationHistoryScreen} />
      <Stack.Screen name="EnrollmentResultScreen" component={EnrollmentResultScreen} />
      <Stack.Screen name="ExtracurricularTrainingScreen" component={ExtracurricularTrainingScreen} />
      <Stack.Screen name="CertificateScreen" component={CertificateScreen} />
      <Stack.Screen name="ConfirmationLetterScreen" component={ConfirmationLetterScreen} />
      <Stack.Screen name="GraduationAssessmentScreen" component={GraduationAssessmentScreen} />
      <Stack.Screen name="GraduationDiscussionScreen" component={GraduationDiscussionScreen} />
      <Stack.Screen name="ThesisDefenseScheduleScreen" component={ThesisDefenseScheduleScreen} />
      <Stack.Screen name="AttendanceRecordScreen" component={AttendanceRecordScreen} />
      <Stack.Screen name="StudentTakeQRAttendanceScreen" component={StudentTakeQRAttendanceScreen} />
      <Stack.Screen name="ResidencyBottomTabScreen" component={ResidencyBottomTabScreen} />
      <Stack.Screen name="InvoiceScreen" component={InvoiceScreen} />
      <Stack.Screen name="InvoiceDetailsScreen" component={InvoiceDetailsScreen} />
      <Stack.Screen name="TuitionFeeScreen" component={TuitionFeeScreen} />
      <Stack.Screen name="TuitionFeeExtensionScreen" component={TuitionFeeExtensionScreen} />
      <Stack.Screen name="TuitionPolicyScreen" component={TuitionPolicyScreen} />
      <Stack.Screen name="EBillScreen" component={EBillScreen} />
      <Stack.Screen name="QRPaymentScreen" component={QRPaymentScreen} />
      <Stack.Screen name="ExaminationScreen" component={ExaminationScreen} />
      <Stack.Screen name="MedicalSupplyScreen" component={MedicalSupplyScreen} />
      <Stack.Screen name="ReceptionScreen" component={ReceptionScreen} />
      <Stack.Screen name="UnderlyingConditionScreen" component={UnderlyingConditionScreen} />
      <Stack.Screen name="MenuScreen" component={MenuScreen} />
    </Stack.Navigator>
  );
}
