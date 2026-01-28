import React from 'react';
import { Post, Client, PostStatus } from '../types';
import { STATUS_CONFIG, BRAND_NAVY, BRAND_SKY } from '../constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  posts: Post[];
  clients: Client[];
  role: string;
}

const Dashboard: React.FC<DashboardProps> = ({ posts, clients, role }) => {
  const isAdmin = role === 'ADMIN';

  const stats = {
    total: posts.length,
    pending: posts.filter(p => p.status === 'PENDING').length,
    approved: posts.filter(p => p.status === 'APPROVED').length,
    reach: posts.reduce((acc, p) => acc + (p.analytics?.reach || 0), 0),
  };

  const chartData = posts
    .filter(p => p.analytics)
    .map(p => ({
      name: p.title.substring(0, 10) + '...',
      reach: p.analytics?.reach,
      engagement: (p.analytics?.likes || 0) + (p.analytics?.comments || 0)
    }))
    .slice(-5);

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black text-[#04345c] tracking-tight">Suite Insights</h1>
        <p className="text-slate-500 font-medium">Real-time performance metrics and content pipeline status.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Active Tasks', value: stats.total, color: 'bg-sky-50 text-[#04345c]', icon: 'fa-layer-group' },
          { label: 'Awaiting', value: stats.pending, color: 'bg-white text-slate-400', icon: 'fa-clock' },
          { label: 'Ready', value: stats.approved, color: 'bg-emerald-50 text-emerald-700', icon: 'fa-check-circle' },
          { label: 'Reach', value: stats.reach.toLocaleString(), color: 'bg-[#04345c] text-white', icon: 'fa-chart-simple' },
        ].map((s, i) => (
          <div key={i} className="glass-card p-8 rounded-[2.5rem] shadow-sm group hover:shadow-xl transition-all border-slate-200/50">
            <div className={`w-14 h-14 ${s.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-sm border border-slate-100/20`}>
              <i className={`fa-solid ${s.icon} text-xl md:text-2xl`}></i>
            </div>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">{s.label}</p>
            <p className="text-3xl font-black text-[#04345c] tracking-tight">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="glass-card p-10 rounded-[3rem] shadow-sm">
          <h3 className="text-2xl font-black mb-8 flex items-center gap-3 text-[#04345c] tracking-tight">
            Performance
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#04345c', fontSize: 11, fontWeight: '700'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', fontWeight: '700' }}
                />
                <Bar dataKey="reach" fill={BRAND_NAVY} radius={[8, 8, 0, 0]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-10 rounded-[3rem] shadow-sm">
          <h3 className="text-2xl font-black mb-8 flex items-center gap-3 text-[#04345c] tracking-tight">
            Recent Activity
          </h3>
          <div className="space-y-6">
            {posts.slice(0, 5).map((p, idx) => (
              <div key={p.id} className="flex items-center gap-5 p-5 bg-white hover:bg-sky-50/50 rounded-[2rem] transition-all border border-slate-100 hover:border-sky-200 cursor-pointer group shadow-sm">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-sm shadow-inner ${STATUS_CONFIG[p.status].color}`}>
                  {STATUS_CONFIG[p.status].icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-black text-[#04345c] truncate">{p.title}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight mt-1">
                    {p.status} • {idx === 0 ? 'Just now' : `${idx * 2}h ago`}
                  </p>
                </div>
                <div className="flex -space-x-2">
                  {p.platforms.map(plat => (
                    <div key={plat} className="w-8 h-8 rounded-full bg-slate-50 border-2 border-white flex items-center justify-center text-[11px] text-[#04345c] shadow-sm">
                      <i className={`fa-brands fa-${plat}`}></i>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;