
import { Member, Group, AttendanceRecord, AppState, ViewType } from './types';

const STORAGE_KEY = 'kkomkkom_app_data';

const DEFAULT_GROUPS: Group[] = [
  { id: 'g1', name: '1반 중고등부', description: '고등부 1반' },
  { id: 'g2', name: '2반 중고등부', description: '고등부 2반' },
  { id: 'g3', name: '3반 중고등부', description: '고등부 3반' },
];

const DEFAULT_MEMBERS: Member[] = [
  { id: 'm1', groupId: 'g3', name: '한사랑', phone: '010-1234-5678', gender: '여', birthday: '2006-05-12', email: '', extra1: '', extra2: '', extra3: '' },
  { id: 'm2', groupId: 'g3', name: '이기쁨', phone: '010-2345-6789', gender: '여', birthday: '2007-11-20', email: '', extra1: '', extra2: '', extra3: '' },
  { id: 'm3', groupId: 'g3', name: '진정한', phone: '010-3456-7890', gender: '남', birthday: '2012-01-15', email: '', extra1: '', extra2: '', extra3: '' },
  { id: 'm4', groupId: 'g3', name: '이성경', phone: '010-4567-8901', gender: '여', birthday: '', email: '', extra1: '', extra2: '', extra3: '' },
  { id: 'm5', groupId: 'g3', name: '빛나리나', phone: '010-5678-9012', gender: '여', birthday: '2008-03-24', email: '', extra1: '', extra2: '', extra3: '' },
];

export const loadState = (): AppState => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      return {
        ...parsed,
        showBirthdaysOnCalendar: parsed.showBirthdaysOnCalendar ?? true,
        isLoggedIn: parsed.isLoggedIn ?? false
      };
    } catch (e) {
      console.error("Failed to parse saved state", e);
    }
  }
  return {
    groups: DEFAULT_GROUPS,
    activeGroupId: 'g3',
    members: DEFAULT_MEMBERS,
    attendance: [],
    theme: 'Pink',
    view: 'MEMBERS',
    selectedDate: new Date().toISOString().split('T')[0],
    showBirthdaysOnCalendar: true,
    isLoggedIn: false,
  };
};

export const saveState = (state: AppState) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};
