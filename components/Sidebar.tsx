import React from 'react';
import { User, Group, ViewType } from '../types';
import { Users, Hash, Plus, Circle, Bot, ImageIcon, Zap } from 'lucide-react';

interface SidebarProps {
  currentUser: User;
  users: User[];
  groups: Group[];
  selectedId: string;
  selectedType: ViewType;
  onSelect: (type: ViewType, id: string) => void;
  onCreateGroup: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentUser,
  users,
  groups,
  selectedId,
  selectedType,
  onSelect,
  onCreateGroup,
}) => {
  return (
    <aside className="w-full h-full bg-white flex flex-col border-r border-slate-100">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <h2 className="font-semibold text-slate-700">Workspace</h2>
        <button 
          onClick={onCreateGroup}
          className="p-1.5 rounded-md hover:bg-slate-100 text-brand-blue transition-colors"
          title="Create Group"
        >
          <Plus size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-6">
        
        {/* AI Tools Section */}
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2">
            AI Tools
          </h3>
          <div className="space-y-1">
             <button
                onClick={() => onSelect('ai-chat', 'ai-chat')}
                className={`w-full flex items-center px-3 py-2.5 rounded-lg text-sm transition-all ${
                  selectedType === 'ai-chat'
                    ? 'bg-purple-50 text-purple-700 font-medium'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className={`p-1.5 rounded-md mr-3 ${
                   selectedType === 'ai-chat' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-500'
                }`}>
                  <Bot size={16} />
                </div>
                <div className="text-left flex-1">
                  <span className="block">AI Assistant</span>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                     <Zap size={8} className="text-orange-400" /> Powered by Gemini
                  </span>
                </div>
             </button>

             <button
                onClick={() => onSelect('ai-image', 'ai-image')}
                className={`w-full flex items-center px-3 py-2.5 rounded-lg text-sm transition-all ${
                  selectedType === 'ai-image'
                    ? 'bg-pink-50 text-pink-700 font-medium'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className={`p-1.5 rounded-md mr-3 ${
                   selectedType === 'ai-image' ? 'bg-pink-100 text-pink-700' : 'bg-slate-100 text-slate-500'
                }`}>
                  <ImageIcon size={16} />
                </div>
                <div className="text-left">
                  <span className="block">Image Studio</span>
                  <span className="text-[10px] text-slate-400">Gen & Edit</span>
                </div>
             </button>
          </div>
        </div>

        {/* Groups Section */}
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2">
            Groups
          </h3>
          <div className="space-y-1">
            {groups.map((group) => (
              <button
                key={group.id}
                onClick={() => onSelect('group', group.id)}
                className={`w-full flex items-center px-3 py-2.5 rounded-lg text-sm transition-all ${
                  selectedType === 'group' && selectedId === group.id
                    ? 'bg-blue-50 text-brand-blue font-medium'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className={`p-1.5 rounded-md mr-3 ${
                   selectedType === 'group' && selectedId === group.id ? 'bg-blue-100 text-brand-blue' : 'bg-slate-100 text-slate-500'
                }`}>
                  <Hash size={16} />
                </div>
                <div className="text-left">
                  <span className="block truncate">{group.name}</span>
                  <span className="text-[10px] text-slate-400">{group.memberIds.length} members</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Direct Messages Section */}
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2">
            Direct Messages
          </h3>
          <div className="space-y-1">
            {users.filter(u => u.id !== currentUser.id && u.allowed !== false).map((user) => (
              <button
                key={user.id}
                onClick={() => onSelect('user', user.id)}
                className={`w-full flex items-center px-3 py-2.5 rounded-lg text-sm transition-all ${
                  selectedType === 'user' && selectedId === user.id
                    ? 'bg-blue-50 text-brand-blue font-medium'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className="relative mr-3">
                   <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                     selectedType === 'user' && selectedId === user.id ? 'bg-blue-200 text-brand-blue' : 'bg-slate-200 text-slate-500'
                   }`}>
                      {user.name.charAt(0).toUpperCase()}
                   </div>
                   {user.isOnline && (
                     <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"></div>
                   )}
                </div>
                
                <div className="text-left flex-1 min-w-0">
                  <span className="block truncate">{user.name}</span>
                  <span className="text-[10px] text-slate-400 truncate">
                    {user.isOnline ? 'Online' : 'Offline'}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
      
      {/* User Status Bar */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-brand-orange/10 flex items-center justify-center text-brand-orange font-bold border border-brand-orange/20">
            {currentUser.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-slate-700 truncate">{currentUser.name}</div>
            <div className="flex items-center text-xs text-green-600 gap-1">
              <Circle size={6} fill="currentColor" />
              Active
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
