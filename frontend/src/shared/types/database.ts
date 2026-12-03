export type DateTime = string;

export type CourseType = string;

export interface Course {
  courseCode: string;
  title: string;
  category: string;
  courseType?: CourseType;
  credit: number;
  theoryHours: number;
  labHours: number;
}

export interface OpenCourse {
  id: number;
  sectionNo: string;
  professorName: string;
  capacity: number;
  targetGrade: number;
  courseCode: string;
  departmentId: number;
  isOnline: boolean;
}

export interface Enrollment {
  id: number;
  isRetake: boolean;
  status: string;
  createdAt: string;
  studentId: string;
  openCourseId: number;
}

export interface CourseCart {
  id: number;
  studentId: string;
  openCourseId: number;
  createdAt: string;
}

export interface Department {
  id: number;
  collegeName?: string;
  facultyName?: string;
  majorName: string;
  generalEducationArea?: string;
  generalEducationElectiveArea?: string;
}

export interface FilterCategory {
  id: number;
  name: string;
  parentId?: number;
  isFixed?: boolean;
  field?: string;
  value?: string | number | boolean;
  childFields?: string[];
}

export interface CourseSchedule {
  id: number;
  dayOfWeek: string;
  startPeriod: number;
  endPeriod: number;
  classroom: string;
  openCourseId: number;
}

export interface Student {
  studentId: string;
  name: string;
  grade: number;
  completedCredits: number;
  graduationCredits: number;
  maxCredits: number;
  departmentId: number;
}

export interface CourseFilter {
  id: number;
  name: string;
  isFixed: boolean;
  field?: string;
  value?: string | number | boolean;
  options: CourseFilterOption[];
}

export interface CourseFilterOption {
  id: number;
  name: string;
  field?: string;
  value?: string | number | boolean;
  children?: CourseFilterOption[];
}

export interface CourseListItem {
  syllabusPath?: string | null;
  syllabusName?: string | null;
  enrolledCount?: number;
  remainingSeats?: number;
  isFull?: boolean;
  classificationPath?: string[];
  excludedDepartmentIds?: number[];
  id: number;
  courseCode: string;
  title: string;
  category: string;
  courseType?: CourseType;
  credit: number;
  sectionNo: string;
  professorName: string;
  capacity: number;
  targetGrade: number;
  departmentId: number;
  majorName: string;
  facultyName?: string;
  collegeName?: string;
  generalEducationArea?: string;
  generalEducationElectiveArea?: string;
  isOnline: boolean;
  schedules: CourseSchedule[];
}

export interface Semester {
  id: number;
  year: number;
  term: "1" | "summer" | "2" | "winter";
  startsOn: string; // DATE, YYYY-MM-DD
  endsOn: string; // DATE, startsOn <= endsOn
}

export interface DepartmentRow {
  id: number;
  collegeName: string | null;
  facultyName: string | null;
  majorName: string;
}

export type CourseRow = Omit<Course, "category" | "courseType">;

export interface OpenCourseRow extends OpenCourse {
  semesterId: number; // FK semesters.id
  classificationId: number | null; // FK classifications.id, 분류 경로의 마지막 노드
  createdAt: DateTime;
  updatedAt: DateTime;
}

export interface Classification {
  id: number;
  parentId: number | null; // FK classifications.id; 루트는 null, 순환/자기 참조 금지
  name: string;
  sortOrder: number;
}

export interface OpenCourseExcludedDepartment {
  openCourseId: number; // FK open_courses.id
  departmentId: number; // FK departments.id
}

export interface CourseScheduleRow extends CourseSchedule {
  dayOfWeek: "월" | "화" | "수" | "목" | "금" | "토" | "일";
}

export interface StudentRow extends Student {
  createdAt: DateTime;
  updatedAt: DateTime;
}

export interface Account {
  id: number;
  authSubject: string;
  role: "student" | "admin";
  studentId: string | null; // FK students.studentId; 학생 계정은 필수
  createdAt: DateTime;
}

export type CourseCartRow = CourseCart;

export interface CourseFavorite {
  id: number;
  studentId: string; // FK students.studentId
  openCourseId: number; // FK open_courses.id
  createdAt: DateTime;
}

export type EnrollmentStatus = "enrolled" | "cancelled";

export interface EnrollmentRow extends Omit<Enrollment, "status"> {
  status: EnrollmentStatus;
  updatedAt: DateTime;
  cancelledAt: DateTime | null;
}

export interface EnrollmentEvent {
  id: number;
  enrollmentId: number; // FK enrollments.id
  actorAccountId: number; // FK accounts.id
  action: "enrolled" | "cancelled";
  createdAt: DateTime;
}

export interface RegistrationWindow {
  id: number;
  semesterId: number; // FK semesters.id
  name: string;
  startsAt: DateTime;
  endsAt: DateTime;
  stopped: boolean;
  updatedBy: number; // FK accounts.id, 관리자 권한 검증
  updatedAt: DateTime;
}

export interface Syllabus {
  id: number;
  openCourseId: number; // FK open_courses.id
  storageKey: string; // 파일 본체는 객체 저장소, File/blob URL/만료 URL은 저장하지 않는다.
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedBy: number; // FK accounts.id
  uploadedAt: DateTime;
}

export interface FilterCategoryRow {
  id: number;
  name: string;
  parentId: number | null; // FK filter_categories.id, 순환 금지
  isFixed: boolean;
  field: string | null; // 서버에서 허용된 검색 필드만 사용, SQL에 직접 삽입 금지
  value: string | number | boolean | null; // JSON scalar, 문자열/숫자/불리언 구분 유지
  childFields: string[]; // JSON 배열
  sortOrder: number;
}

export interface RecommendationPreference {
  studentId: string; // 복합 PK, FK students.studentId
  semesterId: number; // 복합 PK, FK semesters.id
  credits: number;
  majorOnly: boolean;
  online: boolean; // true이면 온라인 강좌도 허용 (온라인 전용 의미 아님)
  avoidMorning: boolean;
  updatedAt: DateTime;
}

export interface DatabaseTables {
  semesters: Semester;
  departments: DepartmentRow;
  courses: CourseRow;
  classifications: Classification;
  open_courses: OpenCourseRow;
  open_course_excluded_departments: OpenCourseExcludedDepartment;
  course_schedules: CourseScheduleRow;
  students: StudentRow;
  accounts: Account;
  course_carts: CourseCartRow;
  course_favorites: CourseFavorite;
  enrollments: EnrollmentRow;
  enrollment_events: EnrollmentEvent;
  registration_windows: RegistrationWindow;
  syllabi: Syllabus;
  filter_categories: FilterCategoryRow;
  recommendation_preferences: RecommendationPreference;
  notices: NoticeRow;
}

export interface NoticeRow {
  id: number; // BIGINT, PK
  category: "수강신청" | "학사" | "장애안내" | "일반"; // VARCHAR(20)
  title: string; // VARCHAR(200), 공백만 있는 제목 불가
  body: string; // TEXT, 공지 본문
  noticeDate: string; // notice_date: DATE, YYYY-MM-DD, 화면에서 지정하는 작성일
  isImportant: boolean; // is_important: BOOLEAN, 기본값 false
  createdAt: DateTime; // created_at: TIMESTAMP, 실제 등록 시각
  updatedAt: DateTime; // updated_at: TIMESTAMP, 마지막 수정 시각
}
