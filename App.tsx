
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { AppState, ViewType, Member, Group, AttendanceRecord } from './types';
import { loadState, saveState } from './store';
import { 
  Users, 
  Calendar as CalendarIcon, 
  Settings as SettingsIcon, 
  PlusCircle, 
  Menu, 
  Filter, 
  Edit, 
  ChevronDown, 
  Home, 
  Check, 
  Phone, 
  MessageSquare, 
  Mail, 
  Trash2, 
  TrendingUp, 
  AlertTriangle,
  ArrowUpAz,
  ArrowDownAz,
  ListOrdered,
  Baby,
  UserRound
} from 'lucide-react';

// Components
import Sidebar from './components/Sidebar';
import MemberList from './components/MemberList';
import CalendarView from './components/CalendarView';
import AttendanceCheck from './components/AttendanceCheck';
import SettingsView from './components/SettingsView';
import RankingView from './components/RankingView';
import Modal from './components/Modal';
import LoginView from './components/LoginView';

type SortMode = 'NAME_ASC' | 'NAME_DESC' | 'AGE_ASC' | 'AGE_DESC' | 'NONE';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(loadState());
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isHeaderGroupSelectorOpen, setHeaderGroupSelectorOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>('NONE');
  const groupSelectorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (groupSelectorRef.current && !groupSelectorRef.current.contains(event.target as Node)) {
        setHeaderGroupSelectorOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const primaryColor = state.theme === 'Pink' ? 'bg-[#f4a4ac]' : 'bg-[#a0a0a0]';
  const primaryTextColor = state.theme === 'Pink' ? 'text-[#f4a4ac]' : 'text-[#808080]';
  const primaryBorderColor = state.theme === 'Pink' ? 'border-[#f4a4ac]' : 'border-[#a0a0a0]';

  const currentGroup = useMemo(() => 
    state.groups.find(g => g.id === state.activeGroupId) || state.groups[0],
    [state.groups, state.activeGroupId]
  );

  const filteredMembers = useMemo(() => {
    let members = state.members.filter(m => m.groupId === state.activeGroupId);
    
    if (sortMode === 'NAME_ASC') {
      members = [...members].sort((a, b) => a.name.localeCompare(b.name, 'ko'));
    } else if (sortMode === 'NAME_DESC') {
      members = [...members].sort((a, b) => b.name.localeCompare(a.name, 'ko'));
    } else if (sortMode === 'AGE_ASC') {
      members = [...members].sort((a, b) => {
        if (!a.birthday) return 1;
        if (!b.birthday) return -1;
        return b.birthday.localeCompare(a.birthday);
      });
    } else if (sortMode === 'AGE_DESC') {
      members = [...members].sort((a, b) => {
        if (!a.birthday) return 1;
        if (!b.birthday) return -1;
        return a.birthday.localeCompare(b.birthday);
      });
    }
    
    return members;
  }, [state.members, state.activeGroupId, sortMode]);

  const selectedMember = useMemo(() => 
    state.members.find(m => m.id === selectedMemberId),
    [state.members, selectedMemberId]
  );

  const handleNavigate = (view: ViewType) => {
    setState(prev => ({ ...prev, view }));
    setSidebarOpen(false);
  };

  const handleGroupChange = (groupId: string) => {
    setState(prev => ({ ...prev, activeGroupId: groupId }));
    setHeaderGroupSelectorOpen(false);
    setSortMode('NONE'); 
  };

  const handleUpdateGroup = (name: string, desc: string) => {
    setState(prev => ({
      ...prev,
      groups: prev.groups.map(g => g.id === prev.activeGroupId ? { ...g, name, description: desc } : g)
    }));
    setActiveModal(null);
  };

  const executeGroupDeletion = () => {
    setState(prev => {
      const targetGroupId = prev.activeGroupId;
      const remainingGroups = prev.groups.filter(g => g.id !== targetGroupId);
      if (remainingGroups.length === 0) return prev;
      const nextActiveId = remainingGroups[0].id;
      const memberIdsToDelete = new Set(prev.members.filter(m => m.groupId === targetGroupId).map(m => m.id));
      return {
        ...prev,
        groups: remainingGroups,
        activeGroupId: nextActiveId,
        members: prev.members.filter(m => m.groupId !== targetGroupId),
        attendance: prev.attendance.filter(a => !memberIdsToDelete.has(a.memberId))
      };
    });
    setActiveModal(null);
    setSidebarOpen(false);
  };

  const handleAddMember = (member: Omit<Member, 'id' | 'groupId'>) => {
    const newMember: Member = { ...member, id: `m-${Date.now()}`, groupId: state.activeGroupId, email: '' };
    setState(prev => ({ ...prev, members: [...prev.members, newMember] }));
    setActiveModal(null);
  };

  const handleUpdateMember = (id: string, updatedData: Omit<Member, 'id' | 'groupId'>) => {
    setState(prev => ({ ...prev, members: prev.members.map(m => m.id === id ? { ...m, ...updatedData } : m) }));
    setActiveModal('MEMBER_DETAIL');
  };

  const executeMemberDeletion = () => {
    if (!selectedMemberId) return;
    setState(prev => ({
      ...prev,
      members: prev.members.filter(m => m.id !== selectedMemberId),
      attendance: prev.attendance.filter(a => a.memberId !== selectedMemberId)
    }));
    setSelectedMemberId(null);
    setActiveModal(null);
  };

  const handleUpdateAttendance = (record: AttendanceRecord) => {
    setState(prev => {
      const filtered = prev.attendance.filter(a => a.memberId !== record.memberId || a.date !== record.date);
      return { ...prev, attendance: [...filtered, record] };
    });
  };

  const handleLogin = (success: boolean) => {
    setState(prev => ({ ...prev, isLoggedIn: success }));
  };

  const handleLogout = () => {
    setState(prev => ({ ...prev, isLoggedIn: false }));
  };

  if (!state.isLoggedIn) {
    return (
      <div className="flex flex-col h-[100dvh] w-full max-w-md mx-auto bg-white shadow-2xl overflow-hidden relative sm:border-x sm:border-gray-100">
        <LoginView onLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[100dvh] w-full max-w-md mx-auto bg-white shadow-2xl overflow-hidden relative sm:border-x sm:border-gray-100 font-['Noto_Sans_KR']">
      <header className={`flex items-center justify-between px-4 py-3 ${primaryTextColor} border-b border-gray-100 bg-white z-40 shrink-0`}>
        <button onClick={() => setSidebarOpen(true)} className="p-1 -ml-1"><Menu className="w-6 h-6" /></button>
        <div className="relative flex-1 flex justify-center" ref={groupSelectorRef}>
          <button onClick={() => setHeaderGroupSelectorOpen(!isHeaderGroupSelectorOpen)} className="flex items-center gap-1 hover:opacity-70 transition-opacity">
            <h1 className="text-xl font-bold truncate max-w-[180px]">{currentGroup.name}</h1>
            <ChevronDown className={`w-4 h-4 mt-0.5 transition-transform duration-200 ${isHeaderGroupSelectorOpen ? 'rotate-180' : ''}`} />
          </button>
          {isHeaderGroupSelectorOpen && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-56 bg-white shadow-2xl rounded-xl border border-gray-100 py-2 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="px-4 py-1 mb-1 border-b border-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-widest">그룹 선택</div>
              {state.groups.map(g => (
                <button key={g.id} onClick={() => handleGroupChange(g.id)} className={`w-full text-left px-4 py-3 hover:bg-gray-50 text-sm flex items-center justify-between ${state.activeGroupId === g.id ? 'font-black bg-pink-50/30' : 'text-gray-600'}`}>
                  <span className={state.activeGroupId === g.id ? primaryTextColor : ''}>{g.name}</span>
                  {state.activeGroupId === g.id && <Check className={`w-4 h-4 ${primaryTextColor}`} />}
                </button>
              ))}
              <div className="mt-1 pt-1 border-t border-gray-50 px-1">
                <button onClick={() => { setHeaderGroupSelectorOpen(false); setActiveModal('ADD_GROUP'); }} className="w-full text-left px-3 py-2 text-xs text-gray-400 hover:bg-gray-50 rounded-lg flex items-center gap-2"><PlusCircle className="w-3 h-3" /><span>새 그룹 만들기</span></button>
              </div>
            </div>
          )}
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setActiveModal('SORT_OPTIONS')} 
            className={`p-1 transition-colors relative ${sortMode !== 'NONE' ? primaryTextColor : 'opacity-60'}`}
          >
            <Filter className="w-6 h-6" />
            {(sortMode === 'NAME_ASC' || sortMode === 'AGE_DESC') && <div className="absolute -bottom-1 -right-1 bg-white rounded-full border shadow-sm"><ArrowUpAz className="w-3 h-3" /></div>}
            {(sortMode === 'NAME_DESC' || sortMode === 'AGE_ASC') && <div className="absolute -bottom-1 -right-1 bg-white rounded-full border shadow-sm"><ArrowDownAz className="w-3 h-3" /></div>}
          </button>
          <button className="p-1" onClick={() => setActiveModal('ADD_MEMBER')}><Edit className="w-6 h-6 opacity-60" /></button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        {state.view === 'MEMBERS' && (
          <MemberList 
            members={filteredMembers} 
            groups={state.groups} 
            isIntegrated={false} 
            onMemberClick={(id) => { setSelectedMemberId(id); setActiveModal('MEMBER_DETAIL'); }} 
            onAddClick={() => setActiveModal('ADD_MEMBER')} 
            primaryTextColor={primaryTextColor}
            sortMode={sortMode}
            onSortToggle={() => setActiveModal('SORT_OPTIONS')}
          />
        )}
        {state.view === 'CALENDAR' && (
          <CalendarView attendance={state.attendance} members={filteredMembers} onDateClick={(date) => { setState(prev => ({ ...prev, selectedDate: date, view: 'ATTENDANCE_CHECK' })); }} theme={state.theme} showBirthdays={state.showBirthdaysOnCalendar} />
        )}
        {state.view === 'RANKING' && (
          <RankingView members={state.members} groups={state.groups} activeGroupId={state.activeGroupId} attendance={state.attendance} primaryTextColor={primaryTextColor} primaryColor={primaryColor} theme={state.theme} />
        )}
        {state.view === 'ATTENDANCE_CHECK' && (
          <AttendanceCheck date={state.selectedDate} members={filteredMembers} attendance={state.attendance} onUpdate={handleUpdateAttendance} onBack={() => setState(prev => ({ ...prev, view: 'CALENDAR' }))} primaryColor={primaryColor} primaryTextColor={primaryTextColor} />
        )}
        {state.view === 'SETTINGS' && (
          <SettingsView theme={state.theme} onThemeChange={(theme) => setState(prev => ({ ...prev, theme }))} showBirthdays={state.showBirthdaysOnCalendar} onToggleBirthdays={(val) => setState(prev => ({ ...prev, showBirthdaysOnCalendar: val }))} onBack={() => setState(prev => ({ ...prev, view: 'MEMBERS' }))} onLogout={handleLogout} />
        )}
      </main>

      <Sidebar isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} groups={state.groups} activeGroupId={state.activeGroupId} onGroupSelect={handleGroupChange} onNavigate={handleNavigate} currentGroup={currentGroup} theme={state.theme} onAddGroup={() => setActiveModal('ADD_GROUP')} onEditGroup={() => setActiveModal('EDIT_GROUP')} onDeleteGroup={() => setActiveModal('DELETE_GROUP_CONFIRM')} />

      <nav className="shrink-0 max-w-md mx-auto w-full bg-white border-t flex h-16 z-30 pb-safe">
        <button onClick={() => handleNavigate('MEMBERS')} className={`flex-1 flex flex-col items-center justify-center ${state.view === 'MEMBERS' ? primaryTextColor : 'text-gray-400'}`}><Home className="w-6 h-6" /><span className="text-xs">홈</span></button>
        <button onClick={() => handleNavigate('RANKING')} className={`flex-1 flex flex-col items-center justify-center ${state.view === 'RANKING' ? primaryTextColor : 'text-gray-400'}`}><TrendingUp className="w-6 h-6" /><span className="text-xs">랭킹</span></button>
        <button onClick={() => handleNavigate('CALENDAR')} className={`flex-1 flex flex-col items-center justify-center ${state.view === 'CALENDAR' || state.view === 'ATTENDANCE_CHECK' ? primaryTextColor : 'text-gray-400'}`}><CalendarIcon className="w-6 h-6" /><span className="text-xs">출석현황</span></button>
      </nav>

      {state.view === 'MEMBERS' && (
        <button onClick={() => setState(prev => ({ ...prev, view: 'CALENDAR' }))} className={`fixed bottom-20 right-4 w-14 h-14 rounded-full shadow-lg flex flex-col items-center justify-center text-[10px] font-bold leading-tight text-white ${primaryColor} z-10 border-2 border-white`}><span>출석</span><span>보기</span></button>
      )}

      {/* Modals */}
      {activeModal === 'SORT_OPTIONS' && (
        <Modal onClose={() => setActiveModal(null)} title="멤버 정렬 설정">
          <div className="py-2">
            <div className="px-6 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50 bg-gray-50/30">이름순</div>
            <button 
              onClick={() => { setSortMode('NAME_ASC'); setActiveModal(null); }} 
              className={`w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 border-b border-gray-50 transition-colors ${sortMode === 'NAME_ASC' ? primaryTextColor : 'text-gray-700'}`}
            >
              <div className="flex items-center gap-3">
                <ArrowUpAz className="w-5 h-5" />
                <span className="font-bold">가나다순 (ㄱ-ㅎ)</span>
              </div>
              {sortMode === 'NAME_ASC' && <Check className="w-5 h-5" />}
            </button>
            <button 
              onClick={() => { setSortMode('NAME_DESC'); setActiveModal(null); }} 
              className={`w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 border-b border-gray-50 transition-colors ${sortMode === 'NAME_DESC' ? primaryTextColor : 'text-gray-700'}`}
            >
              <div className="flex items-center gap-3">
                <ArrowDownAz className="w-5 h-5" />
                <span className="font-bold">하타파순 (ㅎ-ㄱ)</span>
              </div>
              {sortMode === 'NAME_DESC' && <Check className="w-5 h-5" />}
            </button>

            <div className="px-6 py-2 mt-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50 bg-gray-50/30">나이순</div>
            <button 
              onClick={() => { setSortMode('AGE_ASC'); setActiveModal(null); }} 
              className={`w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 border-b border-gray-50 transition-colors ${sortMode === 'AGE_ASC' ? primaryTextColor : 'text-gray-700'}`}
            >
              <div className="flex items-center gap-3">
                <Baby className="w-5 h-5" />
                <span className="font-bold">나이 적은 순</span>
              </div>
              {sortMode === 'AGE_ASC' && <Check className="w-5 h-5" />}
            </button>
            <button 
              onClick={() => { setSortMode('AGE_DESC'); setActiveModal(null); }} 
              className={`w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 border-b border-gray-50 transition-colors ${sortMode === 'AGE_DESC' ? primaryTextColor : 'text-gray-700'}`}
            >
              <div className="flex items-center gap-3">
                <UserRound className="w-5 h-5" />
                <span className="font-bold">나이 많은 순</span>
              </div>
              {sortMode === 'AGE_DESC' && <Check className="w-5 h-5" />}
            </button>

            <div className="px-6 py-2 mt-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50 bg-gray-50/30">기타</div>
            <button 
              onClick={() => { setSortMode('NONE'); setActiveModal(null); }} 
              className={`w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors ${sortMode === 'NONE' ? primaryTextColor : 'text-gray-700'}`}
            >
              <div className="flex items-center gap-3">
                <ListOrdered className="w-5 h-5" />
                <span className="font-bold">기본 순서 (등록순)</span>
              </div>
              {sortMode === 'NONE' && <Check className="w-5 h-5" />}
            </button>
          </div>
        </Modal>
      )}
      {activeModal === 'ADD_MEMBER' && (
        <Modal onClose={() => setActiveModal(null)} title="멤버 추가"><MemberForm onSubmit={handleAddMember} onCancel={() => setActiveModal(null)} primaryColor={primaryColor} /></Modal>
      )}
      {activeModal === 'EDIT_MEMBER' && selectedMember && (
        <Modal onClose={() => setActiveModal('MEMBER_DETAIL')} title="멤버 정보 수정"><MemberForm initialData={selectedMember} onSubmit={(data) => handleUpdateMember(selectedMember.id, data)} onCancel={() => setActiveModal('MEMBER_DETAIL')} primaryColor={primaryColor} /></Modal>
      )}
      {activeModal === 'MEMBER_DETAIL' && selectedMember && (
        <Modal onClose={() => setActiveModal(null)} title="멤버보기"><MemberDetail member={selectedMember} onDelete={() => setActiveModal('DELETE_MEMBER_CONFIRM')} onEdit={() => setActiveModal('EDIT_MEMBER')} onClose={() => setActiveModal(null)} primaryTextColor={primaryTextColor} primaryBorderColor={primaryBorderColor} /></Modal>
      )}
      {activeModal === 'ADD_GROUP' && (
        <Modal onClose={() => setActiveModal(null)} title="그룹 추가"><GroupForm onSubmit={(name, desc) => { const newGroup = { id: `g-${Date.now()}`, name, description: desc }; setState(prev => ({ ...prev, groups: [...prev.groups, newGroup], activeGroupId: newGroup.id })); setActiveModal(null); }} onCancel={() => setActiveModal(null)} primaryColor={primaryColor} /></Modal>
      )}
      {activeModal === 'EDIT_GROUP' && (
        <Modal onClose={() => setActiveModal(null)} title="그룹 프로필 변경"><GroupForm initialName={currentGroup.name} initialDesc={currentGroup.description} onSubmit={handleUpdateGroup} onCancel={() => setActiveModal(null)} primaryColor={primaryColor} /></Modal>
      )}
      {activeModal === 'DELETE_GROUP_CONFIRM' && (
        <Modal onClose={() => setActiveModal(null)} title="그룹 삭제">
          <div className="p-6 text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-red-50 rounded-full flex items-center justify-center"><AlertTriangle className="w-10 h-10 text-red-400" /></div>
            <div><p className="text-gray-800 font-bold text-lg">'{currentGroup.name}' 삭제</p><p className="text-gray-500 text-sm mt-1">그룹과 소속된 모든 멤버({filteredMembers.length}명) 및 출석 기록이 영구적으로 삭제됩니다.</p></div>
            <div className="flex gap-2 pt-4"><button onClick={() => setActiveModal(null)} className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-500 font-bold">취소</button><button onClick={executeGroupDeletion} className="flex-1 py-3 rounded-xl bg-red-400 text-white font-bold">삭제하기</button></div>
          </div>
        </Modal>
      )}
      {activeModal === 'DELETE_MEMBER_CONFIRM' && selectedMember && (
        <Modal onClose={() => setActiveModal('MEMBER_DETAIL')} title="멤버 삭제">
          <div className="p-6 text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-red-50 rounded-full flex items-center justify-center"><AlertTriangle className="w-10 h-10 text-red-400" /></div>
            <div><p className="text-gray-800 font-bold text-lg">'{selectedMember.name}' 삭제</p><p className="text-gray-500 text-sm mt-1">멤버 정보와 모든 출석 기록이 영구적으로 삭제됩니다. 정말 삭제하시겠습니까?</p></div>
            <div className="flex gap-2 pt-4"><button onClick={() => setActiveModal('MEMBER_DETAIL')} className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-500 font-bold">취소</button><button onClick={executeMemberDeletion} className="flex-1 py-3 rounded-xl bg-red-400 text-white font-bold">삭제하기</button></div>
          </div>
        </Modal>
      )}
    </div>
  );
};

// Internal Form/Detail components
const MemberForm: React.FC<{ initialData?: any, onSubmit: (m: any) => void, onCancel: () => void, primaryColor: string }> = ({ initialData, onSubmit, onCancel, primaryColor }) => {
  const [formData, setFormData] = useState({ name: initialData?.name || '', phone: initialData?.phone || '', gender: initialData?.gender || '여' as any, birthday: initialData?.birthday || '', extra1: initialData?.extra1 || '', extra2: initialData?.extra2 || '', extra3: initialData?.extra3 || '', email: initialData?.email || '' });
  return (
    <div className="p-4 space-y-4">
      <div className="flex gap-4"><div className="w-24 h-24 bg-gray-100 rounded border flex flex-col items-center justify-center text-gray-400"><Users className="w-10 h-10" /><span className="text-[10px]">사진등록</span></div>
      <div className="flex-1 space-y-2"><input type="text" placeholder="이름 입력" className="w-full border-b py-1 outline-none focus:border-pink-300" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} /><input type="text" placeholder="연락처 입력" className="w-full border-b py-1 outline-none focus:border-pink-300" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} /><select className="w-full border-b py-1 outline-none" value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value as any })}><option value="여">여성</option><option value="남">남성</option><option value="-">미지정</option></select></div></div>
      <div className="relative pt-4"><label className="text-[10px] text-gray-400 absolute top-1 left-0">생일</label><input type="date" className="w-full border-b py-1 outline-none bg-transparent" value={formData.birthday} onChange={e => setFormData({ ...formData, birthday: e.target.value })} /></div>
      <input type="text" placeholder="기타1" className="w-full border-b py-1 outline-none" value={formData.extra1} onChange={e => setFormData({ ...formData, extra1: e.target.value })} /><input type="text" placeholder="기타2" className="w-full border-b py-1 outline-none" value={formData.extra2} onChange={e => setFormData({ ...formData, extra2: e.target.value })} /><input type="text" placeholder="기타3" className="w-full border-b py-1 outline-none" value={formData.extra3} onChange={e => setFormData({ ...formData, extra3: e.target.value })} />
      <div className="flex justify-between pt-4"><button onClick={onCancel} className="px-6 py-2 rounded-full border border-gray-200 text-gray-400 text-sm font-medium">취소</button><button onClick={() => onSubmit(formData)} className={`p-3 rounded-full text-white ${primaryColor} shadow-md`}><Check className="w-6 h-6" /></button></div>
    </div>
  );
};

const GroupForm: React.FC<{ initialName?: string, initialDesc?: string, onSubmit: (name: string, desc: string) => void, onCancel: () => void, primaryColor: string }> = ({ initialName = '', initialDesc = '', onSubmit, onCancel, primaryColor }) => {
  const [name, setName] = useState(initialName); const [desc, setDesc] = useState(initialDesc);
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-4"><div className="w-20 h-20 bg-gray-50 border rounded-md flex items-center justify-center text-gray-300"><Users className="w-10 h-10" /></div><div className="flex-1 space-y-4"><input className="w-full border-b outline-none py-1" placeholder="그룹명 입력" value={name} onChange={e => setName(e.target.value)} /><input className="w-full border-b outline-none py-1" placeholder="그룹설명 입력" value={desc} onChange={e => setDesc(e.target.value)} /></div></div>
      <div className="flex justify-end pt-4"><button onClick={() => onSubmit(name, desc)} className={`p-3 rounded-full text-white ${primaryColor} shadow-md`}><Check className="w-6 h-6" /></button></div>
    </div>
  );
};

const MemberDetail: React.FC<{ member: Member, onDelete: () => void, onEdit: () => void, onClose: () => void, primaryTextColor: string, primaryBorderColor: string }> = ({ member, onDelete, onEdit, primaryTextColor, primaryBorderColor }) => {
  return (
    <div className="p-4">
      <div className="flex items-start gap-4"><div className="w-24 h-24 bg-gray-100 rounded border flex items-center justify-center overflow-hidden">{member.photo ? <img src={member.photo} className="w-full h-full object-cover" alt={member.name} /> : <Users className="w-12 h-12 text-gray-300" />}</div><div className="flex-1"><h3 className="text-xl font-bold text-gray-800">{member.name}</h3><p className="text-gray-400 text-sm mt-1">{member.birthday || '생일이 없습니다'}</p><p className="text-gray-800 font-medium mt-1">{member.phone}</p></div></div>
      <div className="grid grid-cols-4 gap-4 mt-8">{[<Phone key="p" />, <span key="s" className="font-bold text-xs">SMS</span>, <MessageSquare key="m" />, <Mail key="e" />].map((item, i) => (<button key={i} className={`flex flex-col items-center justify-center p-3 rounded-xl border ${primaryBorderColor} ${primaryTextColor}`}>{item}</button>))}</div>
      <div className="flex justify-between mt-8"><button onClick={onDelete} className="text-gray-300 hover:text-red-400 transition-colors"><Trash2 className="w-6 h-6" /></button><button onClick={onEdit} className="text-gray-300 hover:text-blue-400 transition-colors"><Edit className="w-6 h-6" /></button></div>
    </div>
  );
};

export default App;
