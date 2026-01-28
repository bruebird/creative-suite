
import React, { useState } from 'react';
import { Client } from '../types';
import { validateToken, fetchMetaPosts } from '../services/metaService';

interface ApiConfigModalProps {
  client: Client;
  onClose: () => void;
  onSave: (id: string, credentials: Partial<Client>) => void;
}

const ApiConfigModal: React.FC<ApiConfigModalProps> = ({ client, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    metaAccessToken: client.metaAccessToken || '',
    facebookPageId: client.facebookPageId || '',
    instagramBusinessId: client.instagramBusinessId || ''
  });
  const [isValidating, setIsValidating] = useState(false);
  const [status, setStatus] = useState<{ type: 'idle' | 'success' | 'error', message: string }>({ type: 'idle', message: '' });

  const handleTestConnection = async () => {
    if (!formData.metaAccessToken) {
      setStatus({ type: 'error', message: 'User Access Token is required' });
      return;
    }

    setIsValidating(true);
    setStatus({ type: 'idle', message: '' });

    try {
      const isValid = await validateToken(formData.metaAccessToken);
      if (!isValid) throw new Error("Token is invalid or expired.");
      
      if (formData.facebookPageId) {
        await fetchMetaPosts(formData.metaAccessToken, formData.facebookPageId);
      }
      
      setStatus({ type: 'success', message: 'Connection established successfully!' });
    } catch (e: any) {
      setStatus({ type: 'error', message: e.message || 'Failed to verify connection.' });
    } finally {
      setIsValidating(false);
    }
  };

  const handleSave = () => {
    onSave(client.id, {
      ...formData,
      apiVerified: status.type === 'success',
      fbConnected: !!formData.facebookPageId,
      igConnected: !!formData.instagramBusinessId
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#04345c]/80 backdrop-blur-md flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-xl overflow-hidden animate-in zoom-in duration-300">
        <div className="bg-[#0866FF] p-8 flex items-center justify-between text-white">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                <i className="fa-solid fa-plug-circle-bolt text-xl"></i>
             </div>
             <div>
                <h2 className="text-xl font-black tracking-tight">API Configuration</h2>
                <p className="text-white/70 text-[10px] font-black uppercase tracking-widest">Meta Graph Protocol • {client.name}</p>
             </div>
          </div>
          <button onClick={onClose} className="hover:rotate-90 transition-transform">
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>

        <div className="p-10 space-y-8">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">User Access Token</label>
            <div className="relative">
              <input 
                type="password"
                className="w-full p-4 pr-12 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-4 focus:ring-blue-500/10 font-mono text-xs"
                placeholder="EAAG..."
                value={formData.metaAccessToken}
                onChange={e => setFormData({ ...formData, metaAccessToken: e.target.value })}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300">
                <i className="fa-solid fa-key text-xs"></i>
              </div>
            </div>
            <p className="mt-2 text-[9px] text-slate-400 leading-relaxed">
              Obtain this from the <a href="https://developers.facebook.com/tools/explorer/" target="_blank" className="text-blue-500 underline font-bold">Graph API Explorer</a>. Ensure `pages_show_list`, `pages_read_engagement`, and `instagram_basic` permissions are active.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">FB Page ID</label>
              <input 
                type="text"
                className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 outline-none font-bold text-sm"
                placeholder="10923847..."
                value={formData.facebookPageId}
                onChange={e => setFormData({ ...formData, facebookPageId: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">IG Business ID</label>
              <input 
                type="text"
                className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 outline-none font-bold text-sm"
                placeholder="1784140..."
                value={formData.instagramBusinessId}
                onChange={e => setFormData({ ...formData, instagramBusinessId: e.target.value })}
              />
            </div>
          </div>

          {status.message && (
            <div className={`p-4 rounded-xl flex items-center gap-3 text-xs font-black animate-in slide-in-from-top ${status.type === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
              <i className={`fa-solid ${status.type === 'success' ? 'fa-circle-check' : 'fa-triangle-exclamation'}`}></i>
              {status.message}
            </div>
          )}

          <div className="flex gap-4 pt-4">
             <button 
              onClick={handleTestConnection}
              disabled={isValidating}
              className="flex-1 py-4 border-2 border-slate-100 rounded-2xl font-black text-[10px] uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
             >
               {isValidating ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-vial"></i>}
               Test Connection
             </button>
             <button 
              onClick={handleSave}
              className="flex-1 py-4 bg-[#0866FF] text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:brightness-110 transition-all"
             >
               Save Credentials
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiConfigModal;
