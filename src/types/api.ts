export interface IPaginationMeta {
  page: number;
  limit: number;
  totalData: number;
  totalDataPerPage: number;
  totalPages: number;
}

export interface IResponseEntity<T = any> {
  code: number;
  status: 'success' | 'error';
  message: string;
  data?: T;
  meta?: IPaginationMeta;
  errors?: Record<string, string[]>;
}

export type UserRole = 'ADMIN' | 'USER';

export interface UserProfile {
  id: string;
  fullName: string;
  username: string;
  role: UserRole;
  email?: string;
}

export interface RoomItem {
  id: string;
  roomCode: string;
  roomName: string;
  building: string;
  floor: number;
  capacity: number;
  description?: string;
  isActive: boolean;
}

export interface InventoryItemModel {
  id: string;
  itemCode: string;
  itemName: string;
  totalQuantity: number;
  availableQuantity: number;
  conditionNotes?: string;
  isActive: boolean;
}

export interface AlternativeCandidate {
  scheduleId: number;
  dayOfWeek: number;
  dayName: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  roomId: number;
  roomCode: string;
  roomName: string;
  building: string;
  roomCapacity: number;
  studentCount: number;
  score: number;
  explanation: string;
}

export interface ScheduleItem {
  id: string;
  termId: string;
  courseId: string;
  classGroupId: string;
  lecturerId: string;
  roomId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
  course?: {
    id: string;
    courseCode: string;
    courseName: string;
    sks: number;
  };
  classGroup?: {
    id: string;
    studyProgram: string;
    cohortYear: number;
    classCode: string;
    studentCount: number;
  };
  lecturer?: {
    id: string;
    lecturerCode: string;
    fullName: string;
  };
  room?: {
    id: string;
    roomCode: string;
    roomName: string;
    building: string;
    capacity: number;
  };
}

export interface RoomBookingItem {
  id: string;
  requesterUserId: string;
  roomId: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  expectedAttendees: number;
  purpose: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  rejectionReason?: string;
  createdAt: string;
  room?: RoomItem;
  requester?: UserProfile;
}

export interface InventoryLoanItem {
  id: string;
  requesterUserId: string;
  itemId: string;
  quantity: number;
  loanDate: string;
  expectedReturnDate: string;
  purpose: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED' | 'HANDED_OVER' | 'RETURNED';
  rejectionReason?: string;
  createdAt: string;
  item?: InventoryItemModel;
  requester?: UserProfile;
}

export interface ScheduleChangeItem {
  id: string;
  requesterUserId: string;
  scheduleId: string;
  proposedDayOfWeek: number;
  proposedStartTime: string;
  proposedEndTime: string;
  proposedRoomId: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  rejectionReason?: string;
  createdAt: string;
  schedule?: ScheduleItem;
  proposedRoom?: RoomItem;
  requester?: UserProfile;
}

export interface AdminDashboardData {
  totalRooms: number;
  activeRooms: number;
  totalInventoryItems: number;
  totalQuantityItems: number;
  availableQuantityItems: number;
  totalActiveSchedules: number;
  pendingRoomBookings: number;
  pendingInventoryLoans: number;
  pendingScheduleChanges: number;
  totalPendingApprovals: number;
}

export interface UserDashboardData {
  activeRooms: number;
  totalActiveSchedules: number;
  myPendingBookings: number;
  myApprovedBookings: number;
  myActiveLoans: number;
}

