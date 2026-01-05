
export type Gender = '남' | '여' | '-';

export interface Group {
  id: string;
  name: string;
  description: string;
}

export interface Member {
  id: string;
  groupId: string;
  name: string;
  phone: string;
  gender: Gender;
  birthday: string;
  email: string;
  extra1: string;
  extra2: string;
  extra3: string;
  photo?: string;
}

export interface AttendanceRecord {
  memberId: string;
  date: string; // ISO date string YYYY-MM-DD
  present: boolean;
  bible: boolean;
  prayer: boolean;
  manna: boolean;
  offering: boolean;
  memory: boolean;
  reading: boolean;
  moderation: boolean;
  evangelism: boolean;
  bonus: number;
}

export type ViewType = 'MEMBERS' | 'CALENDAR' | 'ATTENDANCE_CHECK' | 'SETTINGS' | 'RANKING';

export interface AppState {
  groups: Group[];
  activeGroupId: string;
  members: Member[];
  attendance: AttendanceRecord[];
  theme: 'Pink' | 'Gray';
  view: ViewType;
  selectedDate: string;
  showBirthdaysOnCalendar: boolean;
  isLoggedIn: boolean;
}
