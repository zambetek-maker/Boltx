import React, { useState, useEffect } from 'react';
import { User, Group, Message, TransferProgress, ViewType } from './types';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { AIChatWindow } from './components/AIChatWindow';
import { ImageStudio } from './components/ImageStudio';
import { Login } from './components/Login';
import { AdminPanel } from './components/AdminPanel';
import { Logo } from './components/Logo';
import { LogOut, Settings } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Mock Data
  const [users, setUsers] = useState<User[]>([
    { id: 'u1', name: 'Samir', isAdmin: false, isOnline: true, allowed: true },
    { id: 'u2', name: 'Meera', isAdmin: false, isOnline: false, allowed: true },
    { id: 'u3', name: 'Rohit', isAdmin: false, isOnline: true, allowed: true },
    { id: 'u4', name: 'System Admin', isAdmin: true, isOnline: true, allowed: true },
  ]);

  const [groups, setGroups] = useState<Group[]>([
    { id: 'g1', name: 'Engineering Team', memberIds: ['u1', 'u2', 'u3', 'u4'] },
    { id: 'g2', name: 'Project Alpha', memberIds: ['u1', 'u4'] },
  ]);

  const [selectedId, setSelectedId] = useState<string>('g1');
  const [selectedType, setSelectedType] = useState<ViewType>('group');
  
  const [messages, setMessages] = useState<Record<string, Message[]>>({
    'g1': [
      { id: 'm1', senderId: 'u1', senderName: 'Samir', text: 'Hey everyone, is the new build ready?', timestamp: new Date(Date.now() - 3600000).toISOString() },
      { id: 'm2', senderId: 'u3', senderName: 'Rohit', text: 'Almost there. Just running final tests.', timestamp: new Date(Date.now() - 3500000).toISOString() },
    ]
  });

  const [transferProgress, setTransferProgress] = useState<TransferProgress | null>(null);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  // Load user from local storage
  useEffect(() => {
    const savedUser = localStorage.getItem('arokon_user');
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      // Ensure user exists in our mock DB and is allowed
      const existing = users.find(u => u.id === parsed.id);
      if (existing && existing.allowed !== false) {
          setCurrentUser(parsed);
      } else if (existing && existing.allowed === false) {
          alert("Access denied. Your account has been suspended.");
          localStorage.removeItem('arokon_user');
      }
    }
  }, []);

  const handleLogin = (name: string, isAdmin: boolean) => {
    const id = `u_${Date.now()}`;
    const newUser = { id, name, isAdmin, isOnline: true, allowed: true };
    setCurrentUser(newUser);
    setUsers(prev => [...prev, newUser]);
    localStorage.setItem('arokon_user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('arokon_user');
    setShowAdminPanel(false);
  };

  const sendMessage = (text: string) => {
    if (!currentUser) return;
    
    const newMessage: Message = {
      id: `m_${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      text,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => ({
      ...prev,
      [selectedId]: [...(prev[selectedId] || []), newMessage]
    }));
  };

  const sendFile = async (file: File) => {
    if (!currentUser) return;

    // Start Simulation
    const total = file.size;
    const CHUNK_SIZE = total / 20; // 20 steps
    let current = 0;

    setTransferProgress({
      fileName: file.name,
      total,
      transferred: 0,
      isComplete: false
    });

    const interval = setInterval(() => {
      current += CHUNK_SIZE;
      
      // Add some randomness to speed to make it feel organic
      const jitter = Math.random() * CHUNK_SIZE * 0.5;
      const nextProgress = Math.min(current + jitter, total);

      setTransferProgress({
        fileName: file.name,
        total,
        transferred: nextProgress,
        isComplete: nextProgress >= total
      });

      if (nextProgress >= total) {
        clearInterval(interval);
        
        // Add File Message
        const newMessage: Message = {
          id: `m_${Date.now()}`,
          senderId: currentUser.id,
          senderName: currentUser.name,
          timestamp: new Date().toISOString(),
          file: {
            name: file.name,
            size: total,
            type: file.type
          }
        };

        setMessages(prev => ({
          ...prev,
          [selectedId]: [...(prev[selectedId] || []), newMessage]
        }));

        // Reset progress display after a moment
        setTimeout(() => setTransferProgress(null), 3000);
      }
    }, 100); // Fast updates (100ms)
  };

  const createGroup = () => {
    const name = prompt("Enter group name:");
    if (!name) return;
    const newGroup: Group = {
      id: `g_${Date.now()}`,
      name,
      memberIds: [currentUser!.id]
    };
    setGroups(prev => [...prev, newGroup]);
    setSelectedType('group');
    setSelectedId(newGroup.id);
  };

  // Admin Actions
  const toggleBlockUser = (userId: string) => {
    setUsers(prev => prev.map(u => 
      u.id === userId ? { ...u, allowed: !u.allowed } : u
    ));
  };

  const deleteGroup = (groupId: string) => {
    setGroups(prev => prev.filter(g => g.id !== groupId));
    if (selectedId === groupId) {
      setSelectedId('g1'); // Fallback
      setSelectedType('group');
    }
  };

  const addUserMock = () => {
     const name = prompt("New user name:");
     if(!name) return;
     const newUser = {
        id: `u_mock_${Date.now()}`,
        name,
        isAdmin: false,
        isOnline: false,
        allowed: true
     };
     setUsers(prev => [...prev, newUser]);
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  const activeGroup = selectedType === 'group' ? groups.find(g => g.id === selectedId) : undefined;
  const activeRecipient = selectedType === 'user' ? users.find(u => u.id === selectedId) : undefined;
  const currentMessages = messages[selectedId] || [];

  return (
    <div className="flex flex-col h-screen bg-slate-100 overflow-hidden font-sans text-slate-800">
      
      {/* Top Navigation */}
      <nav className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-20 shadow-sm">
        <div className="flex items-center gap-3">
          <Logo size={32} />
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">Arokon</h1>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-full border border-slate-100">
             <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
             <span className="text-xs font-medium text-slate-600">Connected</span>
          </div>
          
          <div className="h-8 w-px bg-slate-200 mx-1"></div>

          <div className="flex items-center gap-3">
             <div className="text-right hidden sm:block">
                <div className="text-sm font-semibold">{currentUser.name}</div>
                <div className="text-xs text-slate-500">{currentUser.isAdmin ? 'Administrator' : 'Employee'}</div>
             </div>
             {currentUser.isAdmin && (
                <button 
                  onClick={() => setShowAdminPanel(true)}
                  className="p-2 text-slate-500 hover:bg-slate-100 rounded-full hover:text-brand-blue transition-colors"
                  title="Admin Settings"
                >
                  <Settings size={20} />
                </button>
             )}
             <button 
               onClick={handleLogout}
               className="p-2 text-slate-500 hover:bg-red-50 hover:text-red-500 rounded-full transition-colors"
               title="Logout"
             >
               <LogOut size={20} />
             </button>
          </div>
        </div>
      </nav>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar */}
        <div className="w-80 flex-shrink-0 z-10 hidden md:block">
          <Sidebar 
            currentUser={currentUser}
            users={users}
            groups={groups}
            selectedId={selectedId}
            selectedType={selectedType}
            onSelect={(type, id) => {
              setSelectedType(type);
              setSelectedId(id);
            }}
            onCreateGroup={createGroup}
          />
        </div>

        {/* Workspace Area */}
        <main className="flex-1 min-w-0 relative">
          {selectedType === 'ai-chat' ? (
             <AIChatWindow />
          ) : selectedType === 'ai-image' ? (
             <ImageStudio />
          ) : (
             <ChatWindow 
               currentUser={currentUser}
               group={activeGroup}
               recipient={activeRecipient}
               messages={currentMessages}
               onSendMessage={sendMessage}
               onSendFile={sendFile}
               transferProgress={transferProgress}
             />
          )}
        </main>

        {/* Admin Slide-over */}
        <AnimatePresence>
          {showAdminPanel && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowAdminPanel(false)}
                className="absolute inset-0 bg-slate-900 z-40 backdrop-blur-sm"
              />
              <AdminPanel
                users={users}
                groups={groups}
                onToggleBlock={toggleBlockUser}
                onDeleteGroup={deleteGroup}
                onAddUser={addUserMock}
                onClose={() => setShowAdminPanel(false)}
              />
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
