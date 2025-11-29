import React from 'react';
import { User, Group } from '../types';
import { Shield, UserX, UserCheck, Activity, Trash2, Plus } from 'lucide-react';
import { motion } from 'framer-motion';

interface AdminPanelProps {
  users: User[];
  groups: Group[];
  onToggleBlock: (userId: string) => void;
  onDeleteGroup: (groupId: string) => void;
  onAddUser: () => void;
  onClose: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  users,
  groups,
  onToggleBlock,
  onDeleteGroup,
  onAddUser,
  onClose
}) => {
  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      className="absolute top-0 right-0 h-full w-80 bg-white shadow-2xl z-50 border-l border-slate-200 flex flex-col"
    >
      <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
        <div className="flex items-center gap-2">
           <Shield className="text-brand-orange" size={20} />
           <h2 className="font-bold text-slate-800">Admin Control</h2>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600">Close</button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-8">
        
        {/* Quick Actions */}
        <section>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Quick Actions</h3>
          <button 
             onClick={onAddUser}
             className="w-full flex items-center justify-center gap-2 p-3 bg-blue-50 text-brand-blue rounded-lg border border-blue-100 hover:bg-blue-100 transition-colors font-medium text-sm"
          >
             <Plus size={16} /> Add New User
          </button>
        </section>

        {/* User Management */}
        <section>
          <div className="flex items-center justify-between mb-4">
             <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">User Access</h3>
             <span className="bg-slate-100 text-slate-500 text-[10px] px-2 py-0.5 rounded-full">{users.length} Users</span>
          </div>
          
          <div className="space-y-3">
            {users.map(user => (
              <div key={user.id} className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-lg shadow-sm">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${user.allowed === false ? 'bg-red-100 text-red-500' : 'bg-slate-200 text-slate-600'}`}>
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-800">{user.name}</div>
                    <div className="text-[10px] text-slate-400">{user.isAdmin ? 'Admin' : 'Member'}</div>
                  </div>
                </div>
                {!user.isAdmin && (
                  <button
                    onClick={() => onToggleBlock(user.id)}
                    className={`p-1.5 rounded-md transition-colors ${
                      user.allowed === false 
                        ? 'bg-green-50 text-green-600 hover:bg-green-100' 
                        : 'bg-red-50 text-red-600 hover:bg-red-100'
                    }`}
                    title={user.allowed === false ? "Unblock" : "Block"}
                  >
                    {user.allowed === false ? <UserCheck size={16} /> : <UserX size={16} />}
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Group Management */}
        <section>
           <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Groups</h3>
           <div className="space-y-2">
             {groups.map(group => (
               <div key={group.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50">
                  <span className="text-sm text-slate-600">{group.name}</span>
                  <button onClick={() => onDeleteGroup(group.id)} className="text-slate-300 hover:text-red-500 transition-colors">
                     <Trash2 size={14} />
                  </button>
               </div>
             ))}
           </div>
        </section>
        
        {/* System Status */}
        <section className="bg-slate-900 rounded-xl p-4 text-white">
            <div className="flex items-center gap-2 mb-3">
                <Activity size={16} className="text-green-400" />
                <h4 className="font-semibold text-sm">System Status</h4>
            </div>
            <div className="space-y-2 text-xs text-slate-400">
                <div className="flex justify-between">
                    <span>Server Status</span>
                    <span className="text-green-400">Operational</span>
                </div>
                <div className="flex justify-between">
                    <span>Transfer Engine</span>
                    <span className="text-brand-orange">Turbo Mode</span>
                </div>
                <div className="flex justify-between">
                    <span>Active Sessions</span>
                    <span>{users.filter(u => u.isOnline).length}</span>
                </div>
            </div>
        </section>

      </div>
    </motion.div>
  );
};