
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Planner from './components/Planner';
import PostModal from './components/PostModal';
import Brainstorm from './components/Brainstorm';
import DataCenter from './components/DataCenter';
import ClientView from './components/ClientView';
import Login from './components/Login';
import { Post, Client, UserRole, PostStatus, BrainstormItem } from './types';
import { INITIAL_POSTS, MOCK_CLIENTS, BRAND_NAVY } from './constants';

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole>('ADMIN');
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [activeView, setActiveView] = useState('planner');
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [clients, setClients] = useState<Client[]>(MOCK_CLIENTS);
  const [brainstormItems, setBrainstormItems] = useState<BrainstormItem[]>([
    {
      id: 'b1',
      title: 'Global Branding Campaign',
      description: 'Focusing on clean, high-impact visuals and community engagement through the Bruebird ethos.',
      type: 'CAMPAIGN',
      createdAt: new Date().toISOString(),
      createdBy: 'Admin'
    }
  ]);
  
  const [selectedPost, setSelectedPost] = useState<Post | undefined>(undefined);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Check for saved session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('bruebird_user_session');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed.user);
        setRole(parsed.role || 'ADMIN');
      } catch (e) {
        localStorage.removeItem('bruebird_user_session');
      }
    }
  }, []);

  const handleLogin = (name: string, email: string, remember: boolean) => {
    const userData = { name, email };
    setUser(userData);
    
    if (remember) {
      localStorage.setItem('bruebird_user_session', JSON.stringify({
        user: userData,
        role: role,
        timestamp: new Date().toISOString()
      }));
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('bruebird_user_session');
  };

  const handleCreatePost = () => {
    if (clients.length === 0) {
      alert("Please add at least one client first.");
      setActiveView('clients');
      return;
    }
    setSelectedPost(undefined);
    setIsModalOpen(true);
  };

  const handleSavePost = (formData: Partial<Post>) => {
    if (selectedPost) {
      setPosts(posts.map(p => p.id === selectedPost.id ? { ...p, ...formData } as Post : p));
    } else {
      const newPost: Post = {
        ...formData,
        id: Math.random().toString(36).substring(7),
        createdAt: new Date().toISOString(),
        comments: [],
        platforms: formData.platforms || ['instagram']
      } as Post;
      setPosts([newPost, ...posts]);
    }
    setIsModalOpen(false);
  };

  const handleImportPosts = (importedPosts: Post[]) => {
    setPosts(prev => [...importedPosts, ...prev]);
    setActiveView('planner');
  };

  const handleUpdateClient = (updatedClient: Client) => {
    setClients(clients.map(c => c.id === updatedClient.id ? updatedClient : c));
  };

  const handleAddClient = (client: Client) => {
    setClients([...clients, client]);
  };

  const handleDeleteClient = (id: string) => {
    setClients(clients.filter(c => c.id !== id));
  };

  const updatePostStatus = (postId: string, newStatus: PostStatus) => {
    setPosts(posts.map(p => p.id === postId ? { ...p, status: newStatus } : p));
  };

  const handleEditPost = (post: Post) => {
    setSelectedPost(post);
    setIsModalOpen(true);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard posts={posts} clients={clients} role={role} />;
      case 'planner':
        return <Planner 
          posts={posts} 
          onEditPost={handleEditPost} 
          onUpdateStatus={updatePostStatus} 
          isAdmin={role === 'ADMIN'}
          role={role}
        />;
      case 'brainstorm':
        return <Brainstorm items={brainstormItems} role={role} onAddItem={(item) => {
          const newItem: BrainstormItem = {
            ...item,
            id: Math.random().toString(36).substring(7),
            createdAt: new Date().toISOString(),
            createdBy: user?.name || 'User'
          } as BrainstormItem;
          setBrainstormItems([newItem, ...brainstormItems]);
        }} />;
      case 'data':
        return <DataCenter posts={posts} clients={clients} onImport={handleImportPosts} />;
      case 'clients':
        return (
          <ClientView 
            clients={clients} 
            role={role} 
            onAddClient={handleAddClient} 
            onUpdateClient={handleUpdateClient}
            onDeleteClient={handleDeleteClient}
            postCountPerClient={(id) => posts.filter(p => p.clientId === id).length}
          />
        );
      default:
        return <Planner posts={posts} onEditPost={handleEditPost} onUpdateStatus={updatePostStatus} isAdmin={role === 'ADMIN'} role={role} />;
    }
  };

  return (
    <div className="min-h-screen sky-bg flex">
      <Sidebar 
        role={role} 
        setRole={setRole} 
        activeView={activeView} 
        setActiveView={setActiveView} 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen}
        user={user}
      />
      <main className="flex-1 lg:ml-72 min-h-screen">
        <div className="max-w-7xl mx-auto p-8 lg:p-14">
          <div className="flex items-center justify-between mb-12">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden w-14 h-14 flex items-center justify-center rounded-2xl bg-white border border-slate-200 text-[#04345c] shadow-sm">
              <i className="fa-solid fa-bars"></i>
            </button>
            <div className="ml-auto flex items-center gap-6">
              {role === 'ADMIN' && (
                <button 
                  onClick={handleCreatePost} 
                  className="bruebird-button-navy px-10 py-4 rounded-full font-black text-white flex items-center gap-3 shadow-xl tracking-tight transition-all active:scale-95"
                >
                  <i className="fa-solid fa-plus text-sm"></i>
                  <span>Create Content</span>
                </button>
              )}
              <button onClick={handleLogout} className="w-12 h-12 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-300 hover:text-red-500 transition-all shadow-sm" title="Log Out">
                 <i className="fa-solid fa-power-off"></i>
              </button>
            </div>
          </div>
          {renderView()}
        </div>
      </main>
      {isModalOpen && <PostModal 
        post={selectedPost} 
        clients={clients} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSavePost} 
        isAdmin={role === 'ADMIN'} 
        currentUser={user}
      />}
    </div>
  );
};

export default App;
