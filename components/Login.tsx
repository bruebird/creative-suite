
import React, { useState } from 'react';
import { BRAND_NAVY, ALLOWED_DOMAINS, AUTHORIZED_USERS, BRAND_LOGO_URL } from '../constants';

interface LoginProps {
  onLogin: (name: string, email: string, remember: boolean) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAuthorized, setIsAuthorized] = useState(false);

  const handleRequestAccess = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim().toLowerCase();
    const domain = cleanEmail.split('@')[1];

    if (!name || !cleanEmail) {
      setError("Please fill in your professional identity.");
      return;
    }

    // CHECK APPROVAL STATUS
    const isExplicitlyAuthorized = AUTHORIZED_USERS.includes(cleanEmail);
    const isDomainAuthorized = ALLOWED_DOMAINS.includes(domain);

    if (!isExplicitlyAuthorized && !isDomainAuthorized) {
      setError("Access Denied. Your identity is not currently authorized to access this workspace.");
      return;
    }

    // Move to step two (actual login/entry)
    setIsAuthorized(true);
  };

  const handleFinalEntry = () => {
    onLogin(name, email.trim().toLowerCase(), remember);
  };

  return (
    <div className="min-h-screen sky-bg flex items-center justify-center p-6">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[4rem] shadow-2xl overflow-hidden border border-white/20">
        {/* Branding Wall */}
        <div className="hidden lg:flex flex-col justify-center p-16 bg-[#04345c] text-white relative overflow-hidden text-center">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full -mr-40 -mt-40 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-sky-400/10 rounded-full -ml-64 -mb-64 blur-3xl"></div>
          
          <div className="relative z-10 flex flex-col items-center">
            <div className="mb-10">
               <img src={BRAND_LOGO_URL} alt="Logo" className="max-h-24 w-auto object-contain brightness-0 invert" />
            </div>
            <h1 className="text-4xl font-black tracking-tighter mb-4 leading-tight">Content Studio</h1>
            <p className="text-sky-300 font-bold text-sm uppercase tracking-[0.4em]">Creative Operating System</p>
          </div>
        </div>

        {/* Auth Form */}
        <div className="p-10 md:p-20 flex flex-col justify-center bg-white">
          <div className="mb-12">
            <img src={BRAND_LOGO_URL} alt="Logo" className="max-h-12 w-auto object-contain mb-8 lg:hidden" />
            <img src={BRAND_LOGO_URL} alt="Logo" className="max-h-12 w-auto object-contain mb-8 hidden lg:block" />
            <h2 className="text-4xl font-black text-[#04345c] tracking-tight mb-3">Workspace Entry</h2>
            <p className="text-slate-400 font-medium text-lg">
              {isAuthorized ? "Identity verified. Welcome back." : "Identity-verified access only."}
            </p>
          </div>

          {!isAuthorized ? (
            <form onSubmit={handleRequestAccess} className="space-y-10">
              <div className="space-y-5">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-2">Display Name</label>
                  <input 
                    type="text" 
                    className="w-full p-5 rounded-2xl bg-slate-50 border border-slate-100 outline-none font-bold text-[#04345c] focus:bg-white focus:ring-4 focus:ring-sky-500/5 transition-all shadow-inner"
                    placeholder="e.g. Sarah Miller"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-2">Authorized Email</label>
                  <input 
                    type="email" 
                    className={`w-full p-5 rounded-2xl bg-slate-50 border outline-none font-bold text-[#04345c] focus:bg-white focus:ring-4 focus:ring-sky-500/5 transition-all shadow-inner ${error ? 'border-red-200' : 'border-slate-100'}`}
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              {error && (
                <div className="p-5 bg-red-50 rounded-2xl border border-red-100 text-red-600 text-[11px] font-black uppercase tracking-wide flex items-start gap-4 animate-in slide-in-from-top duration-300">
                  <i className="fa-solid fa-circle-exclamation mt-1"></i>
                  <span className="leading-relaxed">{error}</span>
                </div>
              )}

              <button 
                type="submit"
                className="w-full py-6 bg-[#04345c] text-white rounded-[2.5rem] font-black text-xs uppercase tracking-[0.4em] shadow-[0_25px_50px_-12px_rgba(4,52,92,0.4)] hover:brightness-110 active:scale-[0.98] transition-all"
              >
                Request Access
              </button>
            </form>
          ) : (
            <div className="space-y-10 animate-in fade-in zoom-in duration-500">
              <div className="p-6 bg-emerald-50 border border-emerald-100 rounded-[2rem] flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-500 text-white rounded-full flex items-center justify-center text-xl shadow-lg">
                  <i className="fa-solid fa-check"></i>
                </div>
                <div>
                  <p className="text-xs font-black text-emerald-700 uppercase tracking-widest">Access Approved</p>
                  <p className="text-sm font-bold text-emerald-900 truncate max-w-[200px]">{email}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 px-2">
                <input 
                  type="checkbox" 
                  id="remember" 
                  className="w-6 h-6 rounded-lg border-slate-200 text-[#04345c] focus:ring-[#04345c] cursor-pointer"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <label htmlFor="remember" className="text-base font-bold text-slate-600 cursor-pointer select-none">Keep me logged in</label>
              </div>

              <button 
                onClick={handleFinalEntry}
                className="w-full py-6 bg-[#04345c] text-white rounded-[2.5rem] font-black text-xs uppercase tracking-[0.4em] shadow-[0_25px_50px_-12px_rgba(4,52,92,0.4)] hover:brightness-110 active:scale-[0.98] transition-all"
              >
                Enter Workspace
              </button>
              
              <button 
                onClick={() => setIsAuthorized(false)}
                className="w-full text-center text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors"
              >
                Sign in with different identity
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
