
import React, { useState } from 'react';
import { Post, PostStatus, PostType, Platform } from '../types';
import { BRAND_NAVY } from '../constants';
import { syncToGoogleSheets } from '../services/sheetsService';

interface DataCenterProps {
  posts: Post[];
  clients: any[];
  onImport: (posts: Post[]) => void;
}

const DataCenter: React.FC<DataCenterProps> = ({ posts, clients, onImport }) => {
  const [textInput, setTextInput] = useState('');
  const [importPreview, setImportPreview] = useState<Post[]>([]);
  const [error, setError] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSheetSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      syncToGoogleSheets(posts, clients);
      setIsSyncing(false);
    }, 1200);
  };

  const normalizeKey = (key: string) => key.trim().toLowerCase().replace(/ /g, '').replace(/_/g, '');

  const parseData = (input: string) => {
    const trimmed = input.trim();
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed) ? parsed : [parsed];
      } catch (e) {
        throw new Error("Invalid format. Check for missing commas or brackets.");
      }
    }

    try {
      const lines = trimmed.split('\n');
      if (lines.length < 2) throw new Error("Include a header row and at least one data row.");
      const delimiter = input.includes('\t') ? '\t' : ',';
      const rawHeaders = lines[0].split(delimiter);
      const headers = rawHeaders.map(normalizeKey);
      return lines.slice(1).map(line => {
        const values = line.split(delimiter);
        const obj: any = {};
        headers.forEach((header, i) => {
          obj[header] = values[i]?.trim();
        });
        return obj;
      });
    } catch (e) {
      throw new Error("Could not parse data. Ensure headers are present.");
    }
  };

  const handlePreview = () => {
    try {
      setError('');
      const rawData = parseData(textInput);
      const mappedPosts: Post[] = rawData.map((row: any) => {
        const cleanRow: any = {};
        Object.keys(row).forEach(k => cleanRow[normalizeKey(k)] = row[k]);

        const id = cleanRow.id || Math.random().toString(36).substring(7);
        const title = cleanRow.title || 'Untitled Entry';
        const captionText = cleanRow.caption || cleanRow.content || '';
        const hashtags = cleanRow.hashtags ? cleanRow.hashtags.split(',').map((h: string) => {
          const trimmed = h.trim();
          return trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
        }) : [];
        
        const rawStatus = (cleanRow.status || 'IDEA').toUpperCase();
        const rawType = (cleanRow.type || 'PHOTO').toUpperCase();
        const scheduledDate = cleanRow.scheduledfor || cleanRow.date || new Date().toISOString().split('T')[0];
        const coverImageUrl = cleanRow.cover || 'https://images.unsplash.com/photo-1518732714860-b62714ce0c59?w=400&q=80';

        let status: PostStatus = 'IDEA';
        if (rawStatus.includes('PEND')) status = 'PENDING';
        else if (rawStatus.includes('APPROV')) status = 'APPROVED';
        else if (rawStatus.includes('PUBLISH')) status = 'PUBLISHED';
        else if (rawStatus.includes('START') || rawStatus.includes('PROG')) status = 'STARTED';
        else if (rawStatus.includes('REVISIT')) status = 'REVISIT';

        let postType: PostType = 'PHOTO';
        if (rawType.includes('REEL') || rawType.includes('VIDEO')) {
          postType = 'REEL';
        }
        // Fix: Removed 'else if (rawType.includes('CAROUSEL')) postType = 'CAROUSEL';' 
        // as 'CAROUSEL' is not a member of PostType. The UI handles carousels based on imageUrls length.

        return {
          id,
          title,
          caption: captionText,
          hashtags,
          status,
          postType,
          scheduledDate,
          clientId: 'c1',
          platforms: ['facebook', 'instagram'] as Platform[],
          // Fix: Added missing required 'imageUrls' and 'comments' properties.
          imageUrls: [coverImageUrl],
          coverImageUrl,
          comments: [],
          createdAt: cleanRow.updatedon || new Date().toISOString(),
        };
      });
      setImportPreview(mappedPosts);
    } catch (e: any) {
      setError(e.message);
    }
  };

  const finalizeImport = () => {
    onImport(importPreview);
    setTextInput('');
    setImportPreview([]);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-500 pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-[#04345c] tracking-tight">Cloud Sync Hub</h1>
          <p className="text-slate-500 mt-2 font-medium">Use Google Photos and Sheets as your private, zero-cost database.</p>
        </div>
      </header>

      {/* Zero-Cost DB Integration Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-[#04345c] text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden border border-white/5">
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20 blur-2xl"></div>
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-8 border border-white/10">
               <i className="fa-solid fa-table text-2xl text-emerald-400"></i>
            </div>
            <h3 className="text-2xl font-black mb-4">Google Sheet Sync</h3>
            <p className="text-sm text-slate-300 font-medium leading-relaxed mb-10">
              Save your entire content pipeline directly to a Google Sheet. This avoids expensive cloud database fees and keeps your data under your control.
            </p>
            <button 
              onClick={handleSheetSync}
              disabled={isSyncing}
              className="w-full py-5 bg-white text-[#04345c] rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-xl hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-3"
            >
              {isSyncing ? <i className="fa-solid fa-sync animate-spin"></i> : <i className="fa-solid fa-cloud-arrow-up"></i>}
              {isSyncing ? 'Processing Sheet...' : 'Sync Database to Sheets'}
            </button>
          </div>

          <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
             <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Connected Photo Albums</h4>
             <div className="space-y-4">
               {clients.map(c => (
                 <div key={c.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-3">
                       <img src={c.logo} className="w-8 h-8 rounded-lg" />
                       <span className="text-xs font-bold text-[#04345c]">{c.name}</span>
                    </div>
                    <i className="fa-solid fa-images text-rose-500"></i>
                 </div>
               ))}
               {clients.length === 0 && <p className="text-[10px] text-slate-300 font-bold italic">No clients configured for Photo sync.</p>}
             </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 relative overflow-hidden">
            <div className="flex justify-between items-center mb-8">
               <h3 className="text-xl font-black text-[#04345c]">Bulk Import / Paste</h3>
               <span className="px-4 py-1.5 bg-sky-50 text-sky-600 rounded-full text-[9px] font-black uppercase tracking-widest">CSV • JSON • Tabular</span>
            </div>
            <textarea 
              rows={8}
              className={`w-full p-8 rounded-[2.5rem] bg-slate-50 border ${error ? 'border-red-200' : 'border-slate-100'} focus:bg-white focus:ring-4 focus:ring-sky-500/5 outline-none transition-all font-mono text-[11px] mb-8 shadow-inner`}
              placeholder='Paste from Google Sheets or Excel here...'
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
            />
            <button 
              onClick={handlePreview}
              disabled={!textInput.trim()}
              className="w-full py-6 bg-[#04345c] text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-30"
            >
              Review Batch Data
            </button>

            {error && (
              <div className="p-5 bg-red-50 border border-red-100 rounded-2xl mt-8 flex items-center gap-4 text-red-600 text-xs font-black uppercase tracking-wide">
                <i className="fa-solid fa-triangle-exclamation"></i>
                {error}
              </div>
            )}
          </div>

          {importPreview.length > 0 && (
            <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-2xl animate-in slide-in-from-bottom duration-500">
              <div className="flex items-center justify-between mb-10 border-b border-slate-50 pb-8">
                <div>
                  <h3 className="text-2xl font-black text-[#04345c]">{importPreview.length} Entries Identified</h3>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Ready for workspace injection</p>
                </div>
                <button 
                  onClick={finalizeImport}
                  className="px-10 py-5 bg-emerald-600 text-white rounded-2xl font-black shadow-xl hover:bg-emerald-500 transition-all text-[11px] uppercase tracking-widest"
                >
                  Confirm Import
                </button>
              </div>

              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-6 custom-scrollbar">
                {importPreview.map((post, i) => (
                  <div key={i} className="flex items-center gap-6 p-5 bg-slate-50 rounded-[2rem] border border-slate-100 group hover:border-sky-300 transition-all">
                    <img src={post.coverImageUrl} className="w-16 h-16 rounded-[1.5rem] object-cover shadow-md group-hover:scale-110 transition-transform" />
                    <div className="flex-1 min-w-0">
                      <p className="font-black text-[#04345c] truncate text-sm">{post.title}</p>
                      <div className="flex gap-3 mt-2">
                        <span className="text-[8px] font-black bg-white px-3 py-1 rounded-lg border border-slate-200 text-slate-400 uppercase tracking-widest">{post.status}</span>
                        <span className="text-[8px] font-black bg-sky-100 px-3 py-1 rounded-lg border border-sky-200 text-sky-700 uppercase tracking-widest">{post.scheduledDate}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataCenter;
