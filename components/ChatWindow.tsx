import React, { useRef, useEffect, useState } from 'react';
import { Message, User, TransferProgress, Group } from '../types';
import { Send, Paperclip, FileText, Check, MoreVertical, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { summarizeConversation } from '../services/geminiService';

interface ChatWindowProps {
  currentUser: User;
  recipient?: User;
  group?: Group;
  messages: Message[];
  onSendMessage: (text: string) => void;
  onSendFile: (file: File) => void;
  transferProgress: TransferProgress | null;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  currentUser,
  recipient,
  group,
  messages,
  onSendMessage,
  onSendFile,
  transferProgress,
}) => {
  const [inputText, setInputText] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const title = group ? group.name : recipient?.name || 'Unknown';
  const subtitle = group 
    ? `${group.memberIds.length} members` 
    : (recipient?.isOnline ? 'Active now' : 'Offline');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, transferProgress]);

  // Clear summary when switching chats
  useEffect(() => {
    setSummary(null);
  }, [group?.id, recipient?.id]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText);
    setInputText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onSendFile(e.target.files[0]);
    }
  };

  const handleSummarize = async () => {
    setIsSummarizing(true);
    const result = await summarizeConversation(messages);
    setSummary(result);
    setIsSummarizing(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative">
      {/* Header */}
      <header className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between shadow-sm z-10">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            {title}
            {group && <span className="px-2 py-0.5 rounded-full bg-blue-100 text-brand-blue text-[10px] font-medium uppercase tracking-wide">Group</span>}
          </h2>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          {group && (
            <button 
              onClick={handleSummarize}
              disabled={isSummarizing}
              className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-md text-sm transition-colors border border-purple-200"
            >
              <Sparkles size={16} />
              {isSummarizing ? 'Summarizing...' : 'Summarize'}
            </button>
          )}
          <button className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors">
            <MoreVertical size={20} />
          </button>
        </div>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 relative">
        {/* Summary Block */}
        <AnimatePresence>
          {summary && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white border border-purple-100 rounded-xl p-4 shadow-sm mb-6 max-w-3xl mx-auto"
            >
              <div className="flex items-start gap-3">
                 <div className="p-2 bg-purple-100 rounded-lg text-purple-600 mt-1">
                    <Sparkles size={18} />
                 </div>
                 <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                        <h4 className="font-semibold text-slate-800 text-sm">AI Summary</h4>
                        <button onClick={() => setSummary(null)} className="text-xs text-slate-400 hover:text-slate-600">Dismiss</button>
                    </div>
                    <div className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">
                      {summary}
                    </div>
                 </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {messages.length === 0 && (
           <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
             <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mb-3">
                <FileText size={32} />
             </div>
             <p>No messages yet. Start the conversation!</p>
           </div>
        )}

        {messages.map((msg) => {
          const isMe = msg.senderId === currentUser.id;
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex flex-col max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
                {!isMe && <span className="text-xs text-slate-500 mb-1 ml-1">{msg.senderName}</span>}
                
                <div
                  className={`px-4 py-3 rounded-2xl shadow-sm text-sm ${
                    isMe
                      ? 'bg-brand-blue text-white rounded-br-none'
                      : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none'
                  }`}
                >
                  {msg.text}
                  {msg.file && (
                    <div className={`mt-2 p-3 rounded-lg flex items-center gap-3 ${isMe ? 'bg-white/10' : 'bg-slate-50 border border-slate-200'}`}>
                      <div className="p-2 bg-white rounded-md shadow-sm">
                        <FileText size={20} className="text-brand-orange" />
                      </div>
                      <div>
                        <div className="font-medium truncate max-w-[150px]">{msg.file.name}</div>
                        <div className={`text-xs ${isMe ? 'text-blue-100' : 'text-slate-500'}`}>
                          {(msg.file.size / 1024).toFixed(1)} KB • Completed
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 mt-1 mx-1">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </motion.div>
          );
        })}

        {/* Active Transfer Progress Indicator */}
        <AnimatePresence>
          {transferProgress && !transferProgress.isComplete && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex justify-end w-full"
            >
              <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-lg w-[300px]">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                     <div className="w-8 h-8 rounded bg-brand-orange/10 flex items-center justify-center text-brand-orange">
                       <FileText size={16} />
                     </div>
                     <div className="text-sm font-medium text-slate-800 truncate max-w-[140px]">
                       {transferProgress.fileName}
                     </div>
                  </div>
                  <span className="text-xs text-brand-blue font-mono font-bold">
                    {Math.round((transferProgress.transferred / transferProgress.total) * 100)}%
                  </span>
                </div>
                
                {/* Progress Bar */}
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-brand-blue to-brand-orange"
                    initial={{ width: 0 }}
                    animate={{ width: `${(transferProgress.transferred / transferProgress.total) * 100}%` }}
                    transition={{ ease: "linear" }}
                  />
                </div>
                <div className="mt-2 text-[10px] text-slate-400 flex justify-between">
                   <span>Ultra-Fast Link™ Active</span>
                   <span>{(transferProgress.transferred / 1024 / 1024).toFixed(2)} MB</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-200">
        <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-brand-blue/20 focus-within:border-brand-blue/50 transition-all">
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-slate-400 hover:text-brand-orange hover:bg-orange-50 rounded-lg transition-colors"
            title="Attach file"
          >
            <Paperclip size={20} />
          </button>
          
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="flex-1 bg-transparent border-none outline-none text-slate-700 placeholder-slate-400 px-2 py-1"
          />
          
          <button
            onClick={handleSend}
            disabled={!inputText.trim()}
            className={`p-2 rounded-lg transition-all ${
              inputText.trim()
                ? 'bg-brand-blue text-white shadow-md hover:bg-blue-600'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Send size={18} />
          </button>
        </div>
        <div className="text-center mt-2">
            <span className="text-[10px] text-slate-300">Enter to send • Shift + Enter for new line</span>
        </div>
      </div>
    </div>
  );
};