
import React, { useState } from 'react';
import { BrainstormItem, UserRole } from '../types';
import { BRAND_NAVY } from '../constants';

interface BrainstormProps {
  items: BrainstormItem[];
  role: UserRole;
  onAddItem: (item: Partial<BrainstormItem>) => void;
}

const Brainstorm: React.FC<BrainstormProps> = ({ items, role, onAddItem }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState<Partial<BrainstormItem>>({
    title: '',
    description: '',
    type: 'GENERAL'
  });

  const handleSave = () => {
    if (!newItem.title) return;
    onAddItem(newItem);
    setNewItem({ title: '', description: '', type: 'GENERAL' });
    setShowAdd(false);
  };

  const typeStyles = {
    CAMPAIGN: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    COLLAB: 'bg-pink-50 text-pink-700 border-pink-100',
    GENERAL: 'bg-slate-50 text-slate-700 border-slate-100',
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">⚡️ Brainstorm Space</h1>
          <p className="text-slate-500 mt-2 font-medium">Collaborative campaign planning and big ideas.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="px-8 py-4 rounded-2xl font-black text-white shadow-xl transition-all hover:brightness-110 flex items-center gap-2"
          style={{ backgroundColor: BRAND_NAVY }}
        >
          <i className="fa-solid fa-plus text-sm"></i>
          NEW IDEA
        </button>
      </header>

      {showAdd && (
        <div className="bg-white p-8 rounded-3xl border-4 border-dashed border-[#003057]/20 shadow-xl animate-in slide-in-from-top duration-300">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Idea Title</label>
              <input 
                type="text"
                className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-4 focus:ring-[#003057]/10 font-bold"
                placeholder="e.g., Forest Products Week Campaign"
                value={newItem.title}
                onChange={e => setNewItem({...newItem, title: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Category</label>
              <select 
                className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-4 focus:ring-[#003057]/10 font-bold"
                value={newItem.type}
                onChange={e => setNewItem({...newItem, type: e.target.value as any})}
              >
                <option value="CAMPAIGN">Campaign Plan</option>
                <option value="COLLAB">Collaboration Opportunity</option>
                <option value="GENERAL">General Concept</option>
              </select>
            </div>
          </div>
          <div className="mb-8">
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Description / Details</label>
            <textarea 
              rows={3}
              className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-4 focus:ring-[#003057]/10 font-medium resize-none"
              placeholder="What are we thinking for this?"
              value={newItem.description}
              onChange={e => setNewItem({...newItem, description: e.target.value})}
            />
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => setShowAdd(false)}
              className="px-8 py-4 rounded-xl font-black text-slate-400 hover:bg-slate-50 transition-all uppercase tracking-widest text-xs"
            >
              Discard
            </button>
            <button 
              onClick={handleSave}
              className="px-10 py-4 rounded-xl font-black text-white hover:brightness-110 shadow-lg transition-all active:scale-[0.98] uppercase tracking-widest text-xs"
              style={{ backgroundColor: BRAND_NAVY }}
            >
              Add to Board
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map(item => (
          <div key={item.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
            <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-5 group-hover:scale-150 transition-transform duration-700`} style={{ backgroundColor: BRAND_NAVY }}></div>
            
            <div className="flex items-start justify-between mb-6">
              <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${typeStyles[item.type]}`}>
                {item.type}
              </span>
              <span className="text-[10px] font-bold text-slate-300">
                {new Date(item.createdAt).toLocaleDateString()}
              </span>
            </div>

            <h3 className="text-xl font-black text-slate-900 mb-3 tracking-tight group-hover:text-[#003057] transition-colors">{item.title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed mb-6 font-medium line-clamp-4">{item.description}</p>
            
            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-[#003057] flex items-center justify-center text-[8px] font-bold text-white">
                  {item.createdBy.substring(0, 1)}
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Added by {item.createdBy}</span>
              </div>
              <button className="w-8 h-8 rounded-lg bg-slate-50 text-slate-300 flex items-center justify-center hover:bg-[#003057]/10 hover:text-[#003057] transition-all">
                <i className="fa-solid fa-comment-dots"></i>
              </button>
            </div>
          </div>
        ))}

        {items.length === 0 && !showAdd && (
          <div className="col-span-full py-24 flex flex-col items-center justify-center text-slate-300">
            <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center mb-6">
               <i className="fa-solid fa-bolt-lightning text-3xl"></i>
            </div>
            <p className="text-lg font-black tracking-tight text-slate-400 uppercase">No Sparks Yet</p>
            <p className="text-sm font-medium mt-1">Start brainstorming future campaigns together.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Brainstorm;
