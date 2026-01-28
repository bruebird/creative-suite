
import React, { useState, useRef } from 'react';
import { Post, Client, PostStatus, PostType, Platform, Comment } from '../types';
import { STATUS_CONFIG, BRAND_NAVY } from '../constants';

interface PostModalProps {
  post?: Post;
  clients: Client[];
  onClose: () => void;
  onSave: (post: Partial<Post>) => void;
  isAdmin: boolean;
  currentUser?: { name: string; email: string };
}

const PostModal: React.FC<PostModalProps> = ({ post, clients, onClose, onSave, isAdmin, currentUser }) => {
  const [formData, setFormData] = useState<Partial<Post>>(post || {
    title: '',
    caption: '',
    hashtags: [],
    status: 'IDEA',
    postType: 'PHOTO',
    platforms: ['instagram'],
    clientId: clients[0]?.id || '',
    imageUrls: [],
    coverImageUrl: '',
    videoUrl: '',
    comments: [],
    scheduledDate: new Date().toISOString().split('T')[0]
  });
  
  const [currentSlide, setCurrentSlide] = useState(0);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(post?.videoUrl || null);
  const [newComment, setNewComment] = useState('');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoUploadRef = useRef<HTMLInputElement>(null);
  const imageUploadRef = useRef<HTMLInputElement>(null);

  const activeClient = clients.find(c => c.id === formData.clientId) || clients[0];

  // Dynamically determine which platforms are in the client's scope
  const availablePlatforms: { id: Platform; label: string; icon: string }[] = [];
  if (activeClient?.fbActive) availablePlatforms.push({ id: 'facebook', label: 'Facebook', icon: 'fa-facebook' });
  if (activeClient?.igActive) availablePlatforms.push({ id: 'instagram', label: 'Instagram', icon: 'fa-instagram' });
  if (activeClient?.liActive) availablePlatforms.push({ id: 'linkedin', label: 'LinkedIn', icon: 'fa-linkedin' });

  const togglePlatform = (pId: Platform) => {
    const current = formData.platforms || [];
    if (current.includes(pId)) {
      setFormData({ ...formData, platforms: current.filter(p => p !== pId) });
    } else {
      setFormData({ ...formData, platforms: [...current, pId] });
    }
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file as Blob);
      setVideoPreviewUrl(url);
      setFormData({ 
        ...formData, 
        videoUrl: url, 
        postType: 'REEL',
        imageUrls: [], 
        coverImageUrl: '' 
      });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newUrls = Array.from(files).map(file => URL.createObjectURL(file as Blob));
      setFormData(prev => ({ 
        ...prev, 
        imageUrls: [...(prev.imageUrls || []), ...newUrls],
        postType: 'PHOTO',
        videoUrl: '', 
      }));
      setVideoPreviewUrl(null);
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      imageUrls: prev.imageUrls?.filter((_, i) => i !== index)
    }));
    if (currentSlide >= (formData.imageUrls?.length || 1) - 1) {
      setCurrentSlide(Math.max(0, (formData.imageUrls?.length || 1) - 2));
    }
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    const comment: Comment = {
      id: Math.random().toString(36).substring(7),
      userName: currentUser?.name || (isAdmin ? 'Agency' : 'Client'),
      text: newComment,
      timestamp: new Date().toISOString()
    };
    setFormData({
      ...formData,
      comments: [...(formData.comments || []), comment]
    });
    setNewComment('');
  };

  const captureFrame = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setFormData({ ...formData, coverImageUrl: dataUrl });
      }
    }
  };

  const isCarousel = (formData.imageUrls?.length || 0) > 1;

  return (
    <div className="fixed inset-0 bg-[#000d1a]/90 backdrop-blur-xl flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-[4rem] shadow-2xl w-full max-w-7xl max-h-[95vh] overflow-hidden flex flex-col md:flex-row border border-white/20">
        
        {/* Phone Preview */}
        <div className="md:w-[480px] bg-slate-50 flex flex-col items-center justify-center border-r border-slate-100 p-10 hidden md:flex">
          <div className="w-full mb-10 text-center">
             <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">Live Rendering</span>
          </div>

          <div className="relative w-[300px] aspect-[9/18.5] bg-black rounded-[3.5rem] p-3 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] border-[8px] border-[#1a1a1a]">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-black rounded-b-3xl z-20 flex items-center justify-center">
              <div className="w-10 h-1 bg-[#1a1a1a] rounded-full"></div>
            </div>

            <div className="w-full h-full bg-white rounded-[2.5rem] overflow-hidden flex flex-col relative shadow-inner">
              <div className="p-4 flex items-center gap-3 bg-white/95 backdrop-blur-sm pt-8 border-b border-slate-50">
                <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-50 overflow-hidden shadow-sm">
                   <img src={activeClient?.logo} className="w-full h-full object-cover" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-900 leading-none">{activeClient?.name}</span>
                  <span className="text-[8px] text-slate-400 font-bold mt-1">Feed</span>
                </div>
                <i className="fa-solid fa-ellipsis ml-auto text-slate-300 text-[10px]"></i>
              </div>
              
              <div className="relative flex-1 bg-[#f0f2f5] overflow-hidden flex items-center justify-center">
                {formData.postType === 'REEL' && videoPreviewUrl ? (
                  <video 
                    ref={videoRef}
                    src={videoPreviewUrl} 
                    className="w-full h-full object-cover" 
                    playsInline muted loop
                  />
                ) : formData.postType === 'PHOTO' && formData.imageUrls && formData.imageUrls.length > 0 ? (
                  <div className="w-full h-full relative">
                    <img src={formData.imageUrls[currentSlide]} className="w-full h-full object-cover transition-opacity duration-300" />
                    {isCarousel && (
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                        {formData.imageUrls.map((_, i) => (
                          <div key={i} className={`w-1 h-1 rounded-full ${i === currentSlide ? 'bg-white scale-125' : 'bg-white/40'}`}></div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-10 text-center flex flex-col items-center gap-6 opacity-40">
                    <img src={activeClient?.logo} className="w-16 h-16 object-contain grayscale" />
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Awaiting Creative</p>
                  </div>
                )}
              </div>

              <div className="p-4 bg-white border-t border-slate-50">
                <div className="flex gap-4 text-xl text-slate-800 mb-3">
                  <i className="fa-regular fa-heart"></i>
                  <i className="fa-regular fa-comment"></i>
                  <i className="fa-regular fa-paper-plane"></i>
                  <i className="fa-regular fa-bookmark ml-auto"></i>
                </div>
                <div className="space-y-1.5">
                   <p className="text-[10px] font-black text-slate-900 leading-none">Shared with followers</p>
                   <div className="text-[10px] leading-relaxed">
                     <span className="font-black mr-2">{activeClient?.name.toLowerCase().replace(/\s/g, '')}</span>
                     <span className="text-slate-600">{formData.caption || 'Post narrative...'}</span>
                   </div>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full mt-10">
             <div className={`p-4 rounded-3xl border text-center ${STATUS_CONFIG[formData.status || 'IDEA'].color}`}>
                <p className="text-[10px] font-black uppercase tracking-widest">{STATUS_CONFIG[formData.status || 'IDEA'].label}</p>
             </div>
          </div>
          
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Form Editor Section */}
        <div className="flex-1 p-8 lg:p-16 overflow-y-auto custom-scrollbar bg-white">
          <div className="flex justify-between items-start mb-16">
            <div>
              <div className="flex items-center gap-4 mb-4">
                 <select 
                  className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border shadow-sm outline-none cursor-pointer ${STATUS_CONFIG[formData.status || 'IDEA'].color}`}
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value as PostStatus})}
                >
                  {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                    <option key={key} value={key}>{cfg.label}</option>
                  ))}
                </select>
              </div>
              <h2 className="text-4xl font-black text-[#04345c] tracking-tight">Pipeline Manager</h2>
            </div>
            <button onClick={onClose} className="w-14 h-14 flex items-center justify-center rounded-[1.5rem] bg-slate-50 text-slate-300 hover:text-slate-900 hover:bg-slate-100 transition-all border border-slate-100">
              <i className="fa-solid fa-xmark text-xl"></i>
            </button>
          </div>

          <div className="space-y-12 pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-2">Title</label>
                <input 
                  type="text"
                  className="w-full p-6 rounded-[2rem] bg-slate-50 border border-slate-100 focus:bg-white outline-none transition-all text-lg font-black text-[#04345c] shadow-inner"
                  placeholder=""
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-2">Client Hub</label>
                <select 
                  className="w-full p-6 rounded-[2rem] bg-white border border-slate-100 outline-none font-black text-[#04345c] appearance-none cursor-pointer shadow-sm"
                  value={formData.clientId}
                  onChange={(e) => setFormData({...formData, clientId: e.target.value})}
                >
                  {clients.map(client => (
                    <option key={client.id} value={client.id}>{client.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Platform selection based on scope */}
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-2">Target Platforms</label>
              <div className="flex flex-wrap gap-4">
                {availablePlatforms.map(plat => (
                  <button 
                    key={plat.id}
                    onClick={() => togglePlatform(plat.id)}
                    className={`px-8 py-4 rounded-2xl flex items-center gap-3 font-black text-xs uppercase tracking-widest border transition-all ${
                      formData.platforms?.includes(plat.id) 
                        ? 'bg-[#04345c] text-white border-[#04345c] shadow-lg' 
                        : 'bg-white text-slate-300 border-slate-100 hover:border-slate-300'
                    }`}
                  >
                    <i className={`fa-brands ${plat.icon} text-lg`}></i>
                    {plat.label}
                  </button>
                ))}
                {availablePlatforms.length === 0 && <p className="text-[10px] font-black text-slate-300 italic">No platforms configured for this client scope.</p>}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-5 ml-2">Creative</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input type="file" accept="video/*" className="hidden" ref={videoUploadRef} onChange={handleVideoUpload} />
                <input type="file" multiple accept="image/*" className="hidden" ref={imageUploadRef} onChange={handleImageUpload} />
                
                <button 
                  onClick={() => videoUploadRef.current?.click()}
                  className={`py-8 px-10 rounded-[2.5rem] border-2 transition-all flex flex-col items-center justify-center gap-3 ${formData.postType === 'REEL' ? 'bg-indigo-50 border-indigo-300 text-indigo-700 shadow-xl' : 'bg-white border-dashed border-slate-200 text-slate-300 hover:border-indigo-200'}`}
                >
                  <i className="fa-solid fa-clapperboard text-2xl"></i>
                  <span className="text-[11px] font-black uppercase tracking-widest block">{formData.videoUrl ? 'Change Reel' : 'Add Reel'}</span>
                </button>
                
                <button 
                  onClick={() => imageUploadRef.current?.click()}
                  className={`py-8 px-10 rounded-[2.5rem] border-2 transition-all flex flex-col items-center justify-center gap-3 ${formData.postType === 'PHOTO' && formData.imageUrls?.length ? 'bg-sky-50 border-sky-300 text-sky-700 shadow-xl' : 'bg-white border-dashed border-slate-200 text-slate-300 hover:border-sky-200'}`}
                >
                  <i className="fa-solid fa-images text-2xl"></i>
                  <span className="text-[11px] font-black uppercase tracking-widest block">{formData.imageUrls?.length ? 'Expand Carousel' : 'Add Photo(s)'}</span>
                </button>
              </div>
            </div>

            {formData.postType === 'PHOTO' && formData.imageUrls && formData.imageUrls.length > 0 && (
              <div className="p-8 bg-slate-50 rounded-[3rem] border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 ml-2">Carousel Order</p>
                <div className="flex flex-wrap gap-5">
                  {formData.imageUrls.map((url, i) => (
                    <div key={i} className="relative w-24 h-24 group">
                      <img 
                        src={url} 
                        className={`w-full h-full object-cover rounded-[1.5rem] shadow-lg border-4 cursor-pointer transition-all ${i === currentSlide ? 'border-[#04345c] scale-110 z-10' : 'border-white'}`} 
                        onClick={() => setCurrentSlide(i)} 
                      />
                      <button 
                        onClick={() => removeImage(i)}
                        className="absolute -top-3 -right-3 w-8 h-8 bg-white rounded-full shadow-xl border border-slate-100 flex items-center justify-center text-red-500 text-[10px] opacity-0 group-hover:opacity-100 transition-all z-20"
                      >
                        <i className="fa-solid fa-xmark"></i>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-6">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Caption</label>
              <textarea 
                rows={6}
                className="w-full p-10 rounded-[3rem] bg-slate-50 border border-slate-100 focus:bg-white outline-none transition-all text-sm leading-relaxed font-medium text-slate-800 shadow-inner"
                placeholder="Compose the narrative for this post..."
                value={formData.caption}
                onChange={(e) => setFormData({...formData, caption: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
               <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-5 ml-2">Publish Date</label>
                  <input 
                    type="date"
                    className="w-full p-5 rounded-2xl bg-slate-50 border border-slate-100 outline-none font-bold text-[#04345c] shadow-sm hover:border-sky-200 focus:bg-white transition-all"
                    value={formData.scheduledDate}
                    onChange={(e) => setFormData({...formData, scheduledDate: e.target.value})}
                  />
               </div>
               <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-5 ml-2">Status Actions</label>
                  <button 
                    onClick={() => setFormData({...formData, status: 'APPROVED'})}
                    className={`w-full p-5 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 ${formData.status === 'APPROVED' ? 'bg-emerald-600 text-white shadow-xl' : 'bg-white text-slate-400 border border-slate-200 hover:border-emerald-200'}`}
                  >
                    <i className="fa-solid fa-circle-check"></i> {formData.status === 'APPROVED' ? 'Approved for Launch' : 'Approve Post'}
                  </button>
               </div>
            </div>

            {/* Client Comments & Feedback */}
            <div className="pt-16 border-t border-slate-100">
               <h3 className="text-xl font-black text-[#04345c] mb-8 flex items-center gap-4">
                 <i className="fa-solid fa-comment-dots text-sky-400"></i>
                 Collaboration Hub
               </h3>
               
               <div className="space-y-6 mb-10 max-h-[300px] overflow-y-auto pr-4 custom-scrollbar">
                 {formData.comments?.length === 0 ? (
                   <p className="text-xs font-medium text-slate-400 italic px-4">No feedback yet. Clients can leave adjustment requests here.</p>
                 ) : (
                   formData.comments?.map(comment => (
                     <div key={comment.id} className={`flex flex-col p-6 rounded-3xl border border-slate-100 ${comment.userName.toLowerCase().includes('client') ? 'bg-slate-50' : 'bg-sky-50/30'}`}>
                        <div className="flex justify-between items-center mb-2">
                           <span className="text-[10px] font-black text-[#04345c] uppercase tracking-widest">{comment.userName}</span>
                           <span className="text-[9px] text-slate-400 font-bold">{new Date(comment.timestamp).toLocaleDateString()}</span>
                        </div>
                        <p className="text-xs font-medium text-slate-700 leading-relaxed">{comment.text}</p>
                     </div>
                   ))
                 )}
               </div>

               <div className="flex gap-4">
                  <input 
                    type="text"
                    className="flex-1 p-5 rounded-2xl bg-slate-50 border border-slate-100 outline-none font-medium text-xs focus:bg-white transition-all shadow-inner"
                    placeholder="Add a comment or adjustment request..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                  />
                  <button 
                    onClick={handleAddComment}
                    className="px-8 bg-[#04345c] text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg active:scale-95 transition-all"
                  >
                    Send
                  </button>
               </div>
            </div>

            <div className="flex gap-6 pt-12 border-t border-slate-100">
              <button 
                onClick={onClose}
                className="px-10 py-6 rounded-[2rem] font-black text-[11px] uppercase tracking-[0.3em] text-slate-300 hover:text-slate-900 hover:bg-slate-50 transition-all"
              >
                Close Editor
              </button>
              <button 
                onClick={() => onSave(formData)}
                className="flex-1 py-6 bg-[#04345c] text-white rounded-[2.5rem] font-black text-xs uppercase tracking-[0.4em] shadow-[0_25px_50px_-12px_rgba(4,52,92,0.4)] hover:brightness-110 active:scale-[0.98] transition-all"
              >
                Save Draft
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostModal;
