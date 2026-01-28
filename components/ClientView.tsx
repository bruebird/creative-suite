
import React, { useState, useMemo } from 'react';
import { Client, Project, Contract, ProjectType, ProjectStatus, UserRole } from '../types';
import { analyzeContract } from '../services/geminiService';
import { BRAND_NAVY } from '../constants';
import { openProjectInGoogleCalendar } from '../services/googleService';

interface ClientViewProps {
  clients: Client[];
  role: UserRole;
  onAddClient: (client: Client) => void;
  onUpdateClient: (client: Client) => void;
  onDeleteClient: (id: string) => void;
  postCountPerClient: (id: string) => number;
}

const CATEGORY_CONFIG: Record<ProjectType, { label: string; icon: string; color: string; bgColor: string }> = {
  SOCIAL: { 
    label: 'Social Media Management', 
    icon: 'fa-share-nodes', 
    color: 'text-sky-600', 
    bgColor: 'bg-sky-50' 
  },
  WEB_BUILD: { 
    label: 'Website Building', 
    icon: 'fa-code', 
    color: 'text-indigo-600', 
    bgColor: 'bg-indigo-50' 
  },
  WEB_EDIT: { 
    label: 'Website Editing', 
    icon: 'fa-pen-to-square', 
    color: 'text-emerald-600', 
    bgColor: 'bg-emerald-50' 
  },
  GRAPHIC_DESIGN: { 
    label: 'Graphic Design', 
    icon: 'fa-bezier-curve', 
    color: 'text-amber-600', 
    bgColor: 'bg-amber-50' 
  },
};

const ClientView: React.FC<ClientViewProps> = ({ clients, role, onAddClient, onUpdateClient, onDeleteClient, postCountPerClient }) => {
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [isAddingClient, setIsAddingClient] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'contracts' | 'projects'>('overview');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<ProjectType | 'ALL'>('ALL');
  
  // Form States
  const [newClient, setNewClient] = useState({ name: '', logo: '', brandColor: '#04345c' });
  const [contractText, setContractText] = useState('');
  const [contractTitle, setContractTitle] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const selectedClient = clients.find(c => c.id === selectedClientId);
  const isAdmin = role === 'ADMIN';

  // Group projects by category for organization
  const groupedProjects = useMemo(() => {
    if (!selectedClient) return {} as Record<ProjectType, Project[]>;
    return selectedClient.projects.reduce((acc, project) => {
      if (!acc[project.type]) acc[project.type] = [];
      acc[project.type].push(project);
      return acc;
    }, {} as Record<ProjectType, Project[]>);
  }, [selectedClient]);

  const handleAddClient = () => {
    if (!newClient.name) return;
    const client: Client = {
      id: `c-${Date.now()}`,
      name: newClient.name,
      logo: newClient.logo || 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?w=100&h=100&fit=crop',
      brandColor: newClient.brandColor,
      fbActive: true,
      igActive: true,
      liActive: false,
      contracts: [],
      projects: []
    };
    onAddClient(client);
    setIsAddingClient(false);
    setNewClient({ name: '', logo: '', brandColor: '#04345c' });
  };

  const handleAddContract = async () => {
    if (!selectedClient || !contractText || !contractTitle) return;
    setIsAnalyzing(true);
    
    const sow = await analyzeContract(contractText);
    
    const newContract: Contract = {
      id: `con-${Date.now()}`,
      title: contractTitle,
      date: new Date().toISOString().split('T')[0],
      content: contractText,
      extractedSow: sow
    };

    // Auto-generate projects from SOW with smarter mapping
    const newProjects: Project[] = sow.map((item, i) => {
      const lowerItem = item.toLowerCase();
      let type: ProjectType = 'SOCIAL';
      
      if ((lowerItem.includes('web') || lowerItem.includes('site')) && (lowerItem.includes('build') || lowerItem.includes('create') || lowerItem.includes('launch'))) {
        type = 'WEB_BUILD';
      } else if (lowerItem.includes('web') || lowerItem.includes('site') || lowerItem.includes('edit') || lowerItem.includes('update')) {
        type = 'WEB_EDIT';
      } else if (lowerItem.includes('graphic') || lowerItem.includes('design') || lowerItem.includes('logo') || lowerItem.includes('brand')) {
        type = 'GRAPHIC_DESIGN';
      }

      return {
        id: `proj-${Date.now()}-${i}`,
        title: item,
        type: type,
        status: 'PLANNING',
        progress: 0,
        description: `Extracted from contract: ${contractTitle}`
      };
    });

    onUpdateClient({
      ...selectedClient,
      contracts: [...selectedClient.contracts, newContract],
      projects: [...selectedClient.projects, ...newProjects]
    });

    setContractText('');
    setContractTitle('');
    setIsAnalyzing(false);
  };

  if (selectedClient) {
    return (
      <div className="space-y-8 animate-in fade-in zoom-in duration-500 pb-20">
        <header className="flex flex-col md:flex-row md:items-center gap-6 justify-between bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100">
          <div className="flex items-center gap-8">
            <button 
              onClick={() => setSelectedClientId(null)}
              className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 hover:text-[#04345c] hover:bg-sky-50 transition-all border border-slate-100"
            >
              <i className="fa-solid fa-chevron-left"></i>
            </button>
            <img src={selectedClient.logo} className="w-20 h-20 rounded-[2rem] object-cover shadow-xl border-4 border-white" />
            <div>
              <h1 className="text-3xl font-black text-[#04345c] tracking-tight">{selectedClient.name}</h1>
              <div className="flex gap-2 mt-2">
                 <span className="px-3 py-1 bg-sky-50 text-sky-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-sky-100">ID: {selectedClient.id}</span>
                 <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-emerald-100">Active Account</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-100">
            {[
              { id: 'overview', label: 'Dashboard', icon: 'fa-grip' },
              { id: 'projects', label: 'Services', icon: 'fa-layer-group' },
              { id: 'contracts', label: 'Legal Docs', icon: 'fa-file-signature' }
            ].map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === tab.id ? 'bg-[#04345c] text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <i className={`fa-solid ${tab.icon}`}></i>
                {tab.label}
              </button>
            ))}
          </div>
        </header>

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-8">
              <div className="glass-card p-10 rounded-[3rem] shadow-sm">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xl font-black text-[#04345c]">Service Distribution</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Across all contracts</p>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {(Object.keys(CATEGORY_CONFIG) as ProjectType[]).map(type => {
                    const count = groupedProjects[type]?.length || 0;
                    const config = CATEGORY_CONFIG[type];
                    return (
                      <div key={type} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col items-center text-center">
                        <div className={`w-12 h-12 ${config.bgColor} ${config.color} rounded-2xl flex items-center justify-center mb-4 text-xl`}>
                          <i className={`fa-solid ${config.icon}`}></i>
                        </div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{config.label.split(' ')[0]}</p>
                        <p className="text-2xl font-black text-[#04345c]">{count}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
              
              <div className="glass-card p-10 rounded-[3rem] shadow-sm">
                <h3 className="text-xl font-black text-[#04345c] mb-8">Account Profile</h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-6 bg-white rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white" style={{ backgroundColor: selectedClient.brandColor }}>
                         <i className="fa-solid fa-palette"></i>
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900">Brand Identity</p>
                        <p className="text-xs text-slate-400 font-mono">Theme: {selectedClient.brandColor.toUpperCase()}</p>
                      </div>
                    </div>
                    <button className="text-xs font-black text-sky-600 hover:underline uppercase tracking-widest">Edit Styles</button>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div className="bg-[#04345c] text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16"></div>
                <h3 className="text-xl font-black mb-6 relative z-10">Account Pulse</h3>
                <div className="space-y-6 relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Health Score</span>
                    <span className="text-[10px] font-black uppercase tracking-widest bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full border border-emerald-500/30">Stable</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Retention</span>
                    <span className="text-[10px] font-black uppercase tracking-widest">9.4/10</span>
                  </div>
                  <div className="pt-6 border-t border-white/10">
                    <p className="text-[9px] font-black uppercase tracking-widest opacity-40 mb-2">Next Milestone</p>
                    <p className="text-xs font-bold">Quarterly Business Review</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="space-y-12">
            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-3">
               <button 
                onClick={() => setActiveCategoryFilter('ALL')}
                className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${activeCategoryFilter === 'ALL' ? 'bg-[#04345c] text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-100'}`}
               >
                 All Services
               </button>
               {(Object.keys(CATEGORY_CONFIG) as ProjectType[]).map(type => (
                 <button 
                  key={type}
                  onClick={() => setActiveCategoryFilter(type)}
                  className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${activeCategoryFilter === type ? 'bg-[#04345c] text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-100'}`}
                 >
                   <i className={`fa-solid ${CATEGORY_CONFIG[type].icon} ${activeCategoryFilter === type ? 'text-sky-300' : 'text-slate-200'}`}></i>
                   {CATEGORY_CONFIG[type].label}
                 </button>
               ))}
            </div>

            {/* Render categories based on filter */}
            {(Object.keys(CATEGORY_CONFIG) as ProjectType[])
              .filter(type => activeCategoryFilter === 'ALL' || activeCategoryFilter === type)
              .map(type => {
                const projects = groupedProjects[type] || [];
                if (activeCategoryFilter === 'ALL' && projects.length === 0) return null;
                
                const config = CATEGORY_CONFIG[type];

                return (
                  <section key={type} className="animate-in fade-in slide-in-from-bottom duration-500">
                    <div className="flex items-center gap-4 mb-8">
                      <div className={`w-12 h-12 ${config.bgColor} ${config.color} rounded-2xl flex items-center justify-center text-xl shadow-sm`}>
                        <i className={`fa-solid ${config.icon}`}></i>
                      </div>
                      <div>
                        <h2 className="text-2xl font-black text-[#04345c] tracking-tight">{config.label}</h2>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{projects.length} Active Workstreams</p>
                      </div>
                      <div className="flex-1 h-[1px] bg-slate-100 ml-4"></div>
                    </div>

                    {projects.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {projects.map(project => (
                          <div key={project.id} className="bg-white p-8 rounded-[3rem] shadow-sm hover:shadow-2xl transition-all duration-500 group border border-slate-100 overflow-hidden relative">
                             <div className="absolute top-0 left-0 w-full h-1.5" style={{ backgroundColor: selectedClient.brandColor }}></div>
                             <div className="flex justify-between items-start mb-6">
                                <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${project.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-50 text-slate-400 border-slate-100'}`}>
                                  {project.status}
                                </span>
                                <div className="flex gap-2">
                                  <button 
                                    onClick={() => openProjectInGoogleCalendar(project)}
                                    title="Sync Task to Google Calendar"
                                    className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center hover:bg-sky-600 hover:text-white transition-all shadow-sm"
                                  >
                                     <i className="fa-brands fa-google text-xs"></i>
                                  </button>
                                </div>
                             </div>
                             <h4 className="text-xl font-black text-slate-900 mb-2 leading-tight group-hover:text-sky-600 transition-colors">{project.title}</h4>
                             <p className="text-xs text-slate-400 font-medium mb-8 line-clamp-2">{project.description}</p>
                             
                             <div className="space-y-2">
                               <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                 <span>Completion</span>
                                 <span className="text-[#04345c]">{project.progress}%</span>
                               </div>
                               <div className="w-full h-2.5 bg-slate-50 rounded-full overflow-hidden shadow-inner border border-slate-100">
                                 <div 
                                  className="h-full bg-sky-500 rounded-full transition-all duration-1000" 
                                  style={{ width: `${project.progress}%`, backgroundColor: selectedClient.brandColor }}
                                 ></div>
                               </div>
                             </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-16 bg-slate-50/50 rounded-[3rem] border-2 border-dashed border-slate-100 flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mb-4 text-slate-200">
                          <i className={`fa-solid ${config.icon} text-2xl`}></i>
                        </div>
                        <p className="text-sm font-black text-slate-300 uppercase tracking-widest">No projects in this category</p>
                      </div>
                    )}
                  </section>
                );
              })}
          </div>
        )}

        {activeTab === 'contracts' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-8">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-4">Stored Agreements</h3>
              {selectedClient.contracts.map(contract => (
                <div key={contract.id} className="bg-white p-8 rounded-[3rem] shadow-xl border border-slate-100 group animate-in slide-in-from-left duration-500">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 shadow-sm">
                        <i className="fa-solid fa-file-invoice text-xl"></i>
                      </div>
                      <div>
                        <h4 className="font-black text-slate-900 text-lg">{contract.title}</h4>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Executed On: {contract.date}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                       <i className="fa-solid fa-list-check text-sky-400"></i>
                       Deliverables Discovered:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {contract.extractedSow.map((sow, i) => (
                        <span key={i} className="px-4 py-2 bg-white text-slate-600 rounded-xl text-[10px] font-bold border border-slate-200 shadow-sm">
                          {sow}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {isAdmin && (
              <div className="bg-white p-12 rounded-[3rem] shadow-2xl border border-sky-100 sticky top-10 h-fit">
                <div className="flex items-center gap-4 mb-10">
                  <div className="w-12 h-12 rounded-2xl bg-[#04345c] text-white flex items-center justify-center shadow-lg">
                    <i className="fa-solid fa-feather"></i>
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-[#04345c]">Add Account Agreement</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Imports to client workspace</p>
                  </div>
                </div>

                <div className="space-y-8">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-2">Agreement Alias</label>
                    <input 
                      type="text"
                      className="w-full p-5 rounded-2xl bg-slate-50 border border-slate-100 outline-none font-bold text-slate-900 focus:bg-white focus:ring-4 focus:ring-sky-500/5 transition-all"
                      placeholder="e.g. Marketing Services Contract 2024"
                      value={contractTitle}
                      onChange={e => setContractTitle(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-2">Document Content (Raw Text)</label>
                    <textarea 
                      rows={10}
                      className="w-full p-8 rounded-[2.5rem] bg-slate-50 border border-slate-100 outline-none font-medium text-sm leading-relaxed focus:bg-white focus:ring-4 focus:ring-sky-500/5 transition-all"
                      placeholder="Paste the SOW or full contract text here. Gemini AI will handle the rest."
                      value={contractText}
                      onChange={e => setContractText(e.target.value)}
                    />
                  </div>
                  <button 
                    onClick={handleAddContract}
                    disabled={isAnalyzing || !contractText || !contractTitle}
                    className="w-full py-6 bg-[#04345c] text-white rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-[0_20px_40px_rgba(4,52,92,0.3)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-4"
                  >
                    {isAnalyzing ? (
                      <><i className="fa-solid fa-compass-drafting animate-spin"></i> SYNCING TO CLOUD...</>
                    ) : (
                      <><i className="fa-solid fa-sparkles text-sky-400"></i> PROCESS DOCUMENT</>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 pb-20 animate-in fade-in duration-500">
      {isAdmin && (
        <div 
          onClick={() => !isAddingClient && setIsAddingClient(true)}
          className={`group min-h-[400px] border-4 border-dashed rounded-[3.5rem] flex flex-col items-center justify-center p-12 transition-all duration-700 cursor-pointer overflow-hidden relative ${isAddingClient ? 'border-sky-300 bg-white shadow-2xl scale-[1.02]' : 'border-slate-200 hover:border-[#04345c] hover:bg-white/50'}`}
        >
          {!isAddingClient ? (
            <div className="text-center">
              <div className="w-24 h-24 rounded-[2.5rem] bg-slate-50 flex items-center justify-center mx-auto mb-8 text-slate-300 group-hover:text-[#04345c] group-hover:scale-110 transition-all border border-slate-100 shadow-inner">
                <i className="fa-solid fa-plus text-4xl"></i>
              </div>
              <h3 className="text-2xl font-black text-[#04345c]">Add New Client</h3>
              <p className="text-slate-400 mt-2 font-bold uppercase text-[10px] tracking-[0.3em]">Initialize Partner Profile</p>
            </div>
          ) : (
            <div className="w-full space-y-8 animate-in fade-in zoom-in duration-500">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                      <i className="fa-solid fa-user-tie"></i>
                   </div>
                   <h3 className="text-xl font-black text-[#04345c]">Client Identity</h3>
                </div>
                <button onClick={(e) => { e.stopPropagation(); setIsAddingClient(false); }} className="w-10 h-10 rounded-full hover:bg-red-50 text-slate-300 hover:text-red-500 transition-all flex items-center justify-center">
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-2">Company Name</label>
                  <input 
                    type="text" 
                    autoFocus
                    className="w-full p-5 rounded-2xl bg-slate-50 border border-slate-100 outline-none font-bold text-[#04345c] focus:bg-white transition-all shadow-inner"
                    placeholder="e.g. Apple Inc."
                    value={newClient.name}
                    onChange={(e) => setNewClient({...newClient, name: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-2">Brand Color</label>
                    <input 
                      type="color" 
                      className="w-full h-[60px] rounded-2xl border-none outline-none cursor-pointer shadow-sm p-1 bg-white"
                      value={newClient.brandColor}
                      onChange={(e) => setNewClient({...newClient, brandColor: e.target.value})}
                    />
                  </div>
                  <div className="flex items-end">
                    <button 
                      onClick={handleAddClient}
                      className="w-full h-[60px] bg-[#04345c] text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl hover:brightness-110 active:scale-[0.98] transition-all"
                    >
                      Onboard Now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {clients.map(client => (
        <div 
          key={client.id} 
          onClick={() => setSelectedClientId(client.id)}
          className="group bg-white p-10 rounded-[3.5rem] shadow-sm hover:shadow-2xl transition-all duration-700 flex flex-col relative border border-slate-100 cursor-pointer overflow-hidden animate-in fade-in slide-in-from-bottom"
        >
          {isAdmin && (
            <button 
              onClick={(e) => { e.stopPropagation(); onDeleteClient(client.id); }}
              className="absolute top-10 right-10 w-12 h-12 rounded-full bg-red-50 text-red-400 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white flex items-center justify-center border border-red-100 shadow-sm"
            >
              <i className="fa-solid fa-trash-can text-sm"></i>
            </button>
          )}
          
          <div className="flex items-start justify-between mb-10">
            <div className="relative">
              <div className="absolute inset-0 bg-slate-200 rounded-[2.5rem] blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <img src={client.logo} className="w-28 h-28 rounded-[2.5rem] object-cover border-4 border-white shadow-2xl relative z-10" alt={client.name} />
              <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-2xl border-4 border-white shadow-xl flex items-center justify-center z-20" style={{ backgroundColor: client.brandColor }}>
                <i className="fa-solid fa-check text-white text-[12px]"></i>
              </div>
            </div>
            <div className="flex flex-col items-end gap-3 pr-12 mt-2">
              <div className="flex gap-2">
                <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-300 border border-slate-100 flex items-center justify-center transition-all group-hover:bg-[#04345c] group-hover:text-white group-hover:border-[#04345c]">
                   <i className="fa-solid fa-chevron-right text-xs"></i>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex-1">
            <h3 className="text-3xl font-black text-[#04345c] group-hover:text-sky-600 transition-colors mb-2 tracking-tight">{client.name}</h3>
            <p className="text-slate-400 text-[10px] mb-10 font-black uppercase tracking-[0.4em]">Integrated Hub</p>
            
            <div className="grid grid-cols-3 gap-2 mb-10">
               <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Posts</p>
                  <p className="font-black text-[#04345c]">{postCountPerClient(client.id)}</p>
               </div>
               <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Services</p>
                  <p className="font-black text-[#04345c]">{client.projects.length}</p>
               </div>
               <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Files</p>
                  <p className="font-black text-[#04345c]">{client.contracts.length}</p>
               </div>
            </div>
          </div>

          <button 
            className="w-full py-6 bg-[#04345c] text-white rounded-[2rem] font-black text-[11px] uppercase tracking-[0.3em] shadow-xl group-hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-4"
          >
            Enter Workspace <i className="fa-solid fa-arrow-right-long transition-transform group-hover:translate-x-2"></i>
          </button>
        </div>
      ))}
    </div>
  );
};

export default ClientView;
