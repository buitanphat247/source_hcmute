import { ENDPOINTS, commonCourseRegistrationGet, commonCourseRegistrationPost } from '../api';
import type {
  CourseRegistrationReqParam2Request,
  CourseRegistrationReqParam3Request,
  CourseRegistrationReqParam5Request,
  CourseRegistrationUnitItem,
} from '../types';

/**
 * Reconstructed 1:1 from Metro Module 2044 (API_CONTRACTS_VERIFIED.json)
 */
export const courseRegistrationService = {
  fetchStudyPrograms: () => commonCourseRegistrationGet(ENDPOINTS.COURSE_REGISTRATION.STUDY_PROGRAMS),
  fetchStudyTypes: () => commonCourseRegistrationGet(ENDPOINTS.COURSE_REGISTRATION.STUDY_TYPES),
  fetchConfig: (studyProgramId: string) =>
    commonCourseRegistrationGet(ENDPOINTS.COURSE_REGISTRATION.CREDIT_QUOTA(studyProgramId)),
  fetchYearSemester: () => commonCourseRegistrationGet(ENDPOINTS.COURSE_REGISTRATION.YEAR_SEMESTER),
  fetchCourses: (payload: CourseRegistrationReqParam5Request) =>
    commonCourseRegistrationPost(ENDPOINTS.COURSE_REGISTRATION.CLASSES_ALLOW_REGIST, payload),
  fetchCourseClasses: (payload: CourseRegistrationReqParam3Request) =>
    commonCourseRegistrationPost(ENDPOINTS.COURSE_REGISTRATION.SCHEDULE_UNITS_ALLOW_REGIST, payload),
  validateRegistration: (studyProgramId: string, payload: CourseRegistrationUnitItem[]) =>
    commonCourseRegistrationPost(
      ENDPOINTS.COURSE_REGISTRATION.CHECK_EXISTS_REGIST(studyProgramId),
      payload
    ),
  validateRegistrationChange: (
    turnId: string,
    studyProgramId: string,
    payload: CourseRegistrationUnitItem[]
  ) =>
    commonCourseRegistrationPost(
      ENDPOINTS.COURSE_REGISTRATION.CHECK_EXISTS_REGIST_CHANGE(turnId, studyProgramId),
      payload
    ),
  registerCourseClass: (
    turnId: string,
    studyProgramId: string,
    payload: CourseRegistrationUnitItem[],
    registType?: string
  ) =>
    commonCourseRegistrationPost(
      ENDPOINTS.COURSE_REGISTRATION.REGIST_SCHEDULE_UNIT(
        turnId,
        'REGIST',
        studyProgramId,
        registType
      ),
      payload
    ),
  registerChangeCourseClass: (
    turnId: string,
    studyProgramId: string,
    payload: CourseRegistrationUnitItem[],
    registType?: string
  ) =>
    commonCourseRegistrationPost(
      ENDPOINTS.COURSE_REGISTRATION.REGIST_SCHEDULE_UNIT(
        turnId,
        'CHANGE',
        studyProgramId,
        registType
      ),
      payload
    ),
  fetchRegistrationResult: (payload: CourseRegistrationReqParam2Request) =>
    commonCourseRegistrationPost(ENDPOINTS.COURSE_REGISTRATION.CLASSES_REGISTED, payload),
  unregisterCourseClass: (
    turnId: string,
    studyProgramId: string,
    payload: CourseRegistrationUnitItem[]
  ) =>
    commonCourseRegistrationPost(
      ENDPOINTS.COURSE_REGISTRATION.REMOVE_SCHEDULE_UNIT(turnId, studyProgramId),
      payload
    ),
  fetchCourseEquivalency: () => commonCourseRegistrationGet(ENDPOINTS.COURSE_REGISTRATION.EQUIVALENT_ALL),
  searchCourseByIdOrName: (payload: CourseRegistrationReqParam2Request) =>
    commonCourseRegistrationPost(ENDPOINTS.COURSE_REGISTRATION.SEARCH_SCHEDULE_UNITS, payload),
  fetchHistory: (payload: CourseRegistrationReqParam2Request) =>
    commonCourseRegistrationPost(ENDPOINTS.COURSE_REGISTRATION.HISTORY, payload),
};
