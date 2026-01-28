
import React, { useState } from 'react';
import { Post, PostStatus } from '../types';
import { STATUS_CONFIG } from '../constants';
import { exportToIcal } from '../services/calendarSync';

interface PlannerProps {
  posts: Post[];
  onEditPost: (post: Post) => void;
  onUpdateStatus: (postId: string, newStatus: PostStatus) => void;
  isAdmin: boolean;
  role: string;
}

const Planner: React.FC<PlannerProps> = ({ posts, onEditPost, onUpdateStatus, isAdmin, role }) => {
  const [viewMode, setViewMode] = useState<'kanban' | 'visual' | 'calendar'>('kanban');
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const columns: PostStatus[] = role === 'ADMIN' 
    ? ['IDEA', 'STARTED', 'PENDING', 'APPROVED', 'PUBLISHED', 'REVISIT']
    : ['PENDING', 'APPROVED', 'PUBLISHED'];

  const sortedPosts = [...posts].sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());

  const getOverdueStatus = (date: string, status: PostStatus) => {
    if (status === 'APPROVED' || status === 'PUBLISHED') return 'normal';
    const scheduledDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return scheduledDate < today ? 'overdue' : 'normal';
  };

  const getPostTypeIcon = (type: string, imagesCount: number = 0) => {
    if (type === 'REEL') return <i className="fa-solid fa-clapperboard"></i>;
    if (imagesCount > 1) return <i className="fa-solid fa-images"></i>;
    return <i className="fa-solid fa-image"></i>;
  };

  const handleSyncCalendar = () => {
    exportToIcal(posts);
  };

  // Calendar Logic
  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const startDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const renderCalendar = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const totalDays = daysInMonth(year, month);
    const startDay = startDayOfMonth(year, month);
    const today = new Date();
    today.setHours(0,0,0,0);

    const days = [];
    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`pad-${i}`} className="min-h-[140px] bg-slate-50/30 border border-slate-100/50"></div>);
    }

    for (let day = 1; day <= totalDays; day++) {
      const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayPosts = posts.filter(p => p.scheduledDate === dateString);
      const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;

      days.push(
        <div 
          key={day} 
          className={`min-h-[140px] p-4 border border-slate-100 relative group transition-all hover:bg-white hover:shadow-inner ${isToday ? 'bg-sky-50/50' : 'bg-white'}`}
        >
          <div className="flex justify-between items-center mb-3">
            <span className={`text-xs font-black ${isToday ? 'bg-[#04345c] text-white w-7 h-7 rounded-full flex items-center justify-center shadow-md' : 'text-slate-400'}`}>
              {day}
            </span>
          </div>
          
          <div className="space-y-2 max-h-[100px] overflow-y-auto custom-scrollbar pr-1">
            {dayPosts.map(post => (
              <div 
                key={post.id}
                onClick={() => onEditPost(post)}
                className="p-2 rounded-lg bg-white border border-slate-200 shadow-sm hover:border-[#04345c] cursor-pointer transition-all"
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <div className={`w-1.5 h-1.5 rounded-full ${STATUS_CONFIG[post.status].color.split(' ')[0]}`}></div>
                  <p className="text-[9px] font-black text-slate-800 truncate uppercase tracking-tight">{post.title}</p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex -space-x-1">
                    {post.platforms.map(plat => (
                      <i key={plat} className={`fa-brands fa-${plat} text-[8px] text-slate-300`}></i>
                    ))}
                  </div>
                  <span className="text-[8px] font-bold text-slate-400">{getPostTypeIcon(post.postType, post.imageUrls?.length)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="bg-white rounded-[3rem] shadow-xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in duration-500">
        <div className="bg-[#04345c] p-8 flex items-center justify-between text-white">
          <div className="flex items-center gap-6">
            <button onClick={() => setCurrentMonth(new Date(year, month - 1))} className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"><i className="fa-solid fa-chevron-left"></i></button>
            <h2 className="text-2xl font-black tracking-tight min-w-[200px] text-center">{currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}</h2>
            <button onClick={() => setCurrentMonth(new Date(year, month + 1))} className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"><i className="fa-solid fa-chevron-right"></i></button>
          </div>
          <button onClick={handleSyncCalendar} className="px-6 py-3 rounded-xl bg-white/10 border border-white/20 font-black text-[10px] uppercase tracking-widest hover:bg-white/20 transition-all flex items-center gap-2"><i className="fa-solid fa-cloud-arrow-down"></i> Sync to Calendar</button>
        </div>
        <div className="grid grid-cols-7 border-b border-slate-100">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (<div key={d} className="py-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50/50">{d}</div>))}
        </div>
        <div className="grid grid-cols-7">{days}</div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-[#04345c] tracking-tight">Content Pipeline</h1>
          <p className="text-slate-500 mt-2 font-medium">Manage and move content through the creative workflow.</p>
        </div>
        <div className="flex items-center gap-1 bg-white p-1.5 rounded-full border border-slate-200 shadow-sm">
          {['kanban', 'visual', 'calendar'].map(v => (
            <button 
              key={v}
              onClick={() => setViewMode(v as any)}
              className={`px-8 py-2.5 rounded-full font-black text-xs transition-all flex items-center gap-2 ${viewMode === v ? 'bg-[#04345c] text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <i className={`fa-solid ${v === 'kanban' ? 'fa-table-columns' : v === 'visual' ? 'fa-calendar-days' : 'fa-calendar-week'}`}></i>
              <span className="hidden md:inline uppercase tracking-widest">{v}</span>
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'calendar' ? renderCalendar() : viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pb-20">
          {columns.map(status => (
            <div key={status} className="flex flex-col glass-card rounded-[3rem] p-8 border border-slate-200/50 min-h-[400px]">
              <div className="flex items-center justify-between mb-8 px-2">
                <div className="flex items-center gap-4">
                  <span className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg shadow-sm border ${STATUS_CONFIG[status as PostStatus].color}`}>
                    {STATUS_CONFIG[status as PostStatus].icon}
                  </span>
                  <h3 className="text-xl font-black text-[#04345c] tracking-tight">{STATUS_CONFIG[status as PostStatus].label}</h3>
                </div>
                <span className="text-[10px] font-black text-[#04345c] bg-sky-50 border border-sky-100 px-4 py-1.5 rounded-full">
                  {posts.filter(p => p.status === status).length}
                </span>
              </div>

              <div className="space-y-6">
                {posts.filter(p => p.status === status).map(post => {
                  const overdue = getOverdueStatus(post.scheduledDate, post.status);
                  const previewImg = post.coverImageUrl || post.imageUrls?.[0];
                  
                  return (
                    <div 
                      key={post.id}
                      onClick={() => onEditPost(post)}
                      className="group bg-white rounded-[2rem] shadow-sm border border-slate-100 p-6 hover:shadow-xl hover:border-sky-300 transition-all cursor-pointer relative"
                    >
                      {previewImg && (
                        <div className="relative mb-6 rounded-2xl overflow-hidden aspect-video bg-slate-50 border border-slate-100">
                           <img src={previewImg} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={post.title} />
                           <div className="absolute bottom-4 left-4 px-4 py-2 bg-[#04345c]/90 backdrop-blur-md rounded-xl text-[10px] font-black text-white flex items-center gap-2 shadow-lg">
                              {getPostTypeIcon(post.postType, post.imageUrls?.length)}
                              {post.postType === 'PHOTO' && post.imageUrls?.length > 1 ? `CAROUSEL (${post.imageUrls.length})` : post.postType}
                           </div>
                        </div>
                      )}
                      
                      <h4 className="text-lg font-black text-[#04345c] leading-tight mb-3 group-hover:text-sky-600 transition-colors tracking-tight">{post.title}</h4>
                      <p className="text-sm text-slate-500 line-clamp-2 mb-6 leading-relaxed font-medium">{post.caption}</p>
                      
                      <div className="flex items-center justify-between pt-5 border-t border-slate-100">
                        <div className="px-3 py-1.5 rounded-xl text-[10px] font-black bg-slate-50 text-slate-500 border border-slate-100">
                          {new Date(post.scheduledDate).toLocaleDateString(undefined, {month: 'long', day: 'numeric'})}
                        </div>
                        {isAdmin && post.status !== 'PUBLISHED' && post.status !== 'APPROVED' && (
                          <button onClick={(e) => { e.stopPropagation(); onUpdateStatus(post.id, 'APPROVED'); }} className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white flex items-center justify-center transition-all shadow-sm border border-emerald-100">
                            <i className="fa-solid fa-check"></i>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="animate-in fade-in slide-in-from-bottom duration-500 pb-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {sortedPosts.map(post => (
              <div key={post.id} onClick={() => onEditPost(post)} className="group relative aspect-[3/4] bg-white rounded-[3rem] overflow-hidden shadow-lg cursor-pointer hover:shadow-2xl hover:scale-[1.02] transition-all duration-500 border border-slate-100">
                {(post.coverImageUrl || post.imageUrls?.[0]) ? (
                  <img src={post.coverImageUrl || post.imageUrls?.[0]} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-sky-50"><i className="fa-solid fa-image text-sky-200 text-5xl"></i></div>
                )}
                
                <div className="absolute top-6 left-6">
                  <div className="bg-white/95 backdrop-blur-md rounded-[1.5rem] p-3 shadow-xl flex flex-col items-center min-w-[65px] border border-white">
                    <span className="text-[10px] font-black text-slate-400 uppercase leading-none">{new Date(post.scheduledDate).toLocaleDateString(undefined, { month: 'short' })}</span>
                    <span className="text-2xl font-black text-[#04345c] leading-tight mt-1">{new Date(post.scheduledDate).getDate()}</span>
                  </div>
                </div>

                <div className="absolute inset-x-0 bottom-0 p-8 bg-gradient-to-t from-[#04345c] via-[#04345c]/60 to-transparent">
                  <p className="text-white font-black text-lg line-clamp-2 leading-tight tracking-tight mb-4 group-hover:text-sky-300 transition-colors drop-shadow-lg">{post.title}</p>
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-2">
                      {post.platforms.map(p => (
                        <div key={p} className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-[11px] text-white">
                          <i className={`fa-brands fa-${p}`}></i>
                        </div>
                      ))}
                    </div>
                    <span className="text-[9px] font-black text-sky-300 uppercase tracking-widest ml-auto">
                      {post.postType === 'PHOTO' && post.imageUrls?.length > 1 ? 'CAROUSEL' : post.postType}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Planner;
