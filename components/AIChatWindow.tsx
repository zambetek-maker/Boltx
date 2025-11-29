import React, { useRef, useEffect, useState } from 'react';
import { AIMessage } from '../types';
import { Send, Bot, Sparkles, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { chatWithAI } from '../services/geminiService';

export const AIChatWindow: React.FC = () => {
  const [messages, setMessages] = useState<AIMessage[]>([
    { id: '1', role: 'model', text: 'Hello! I am your AI assistant. How can I help you today?', timestamp: new Date().toISOString() }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [modelMode, setModelMode] = useState<'fast' | 'smart'>('fast');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMsg: AIMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputText,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      // Pass history excluding the latest user message which is passed as 'newMessage'
      // to avoid duplication if the service handles it, but here service expects pure text.
      // We pass the previous history for context.
      const responseText = await chatWithAI(messages, userMsg.text, modelMode);
      
      const aiMsg: AIMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      const errorMsg: AIMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "I'm sorry, I encountered an error. Please ensure you have selected a valid API Key.",
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative">
      <header className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
             <Bot size={24} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">AI Assistant</h2>
            <p className="text-sm text-slate-500">Powered by Gemini</p>
          </div>
        </div>
        
        <div className="flex bg-slate-100 p-1 rounded-lg">
           <button 
             onClick={() => setModelMode('fast')}
             className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-2 transition-all ${
               modelMode === 'fast' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
             }`}
           >
             <Zap size={14} className={modelMode === 'fast' ? "text-orange-500" : ""} />
             Fast (Flash Lite)
           </button>
           <button 
             onClick={() => setModelMode('smart')}
             className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-2 transition-all ${
               modelMode === 'smart' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
             }`}
           >
             <Sparkles size={14} className={modelMode === 'smart' ? "text-purple-500" : ""} />
             Smart (Pro)
           </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-3 max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${
                  isUser ? 'bg-brand-orange text-white' : 'bg-purple-100 text-purple-600'
                }`}>
                   {isUser ? <div className="font-bold text-xs">YOU</div> : <Bot size={18} />}
                </div>
                
                <div className={`p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
                    isUser
                      ? 'bg-brand-blue text-white rounded-tr-none'
                      : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            </motion.div>
          );
        })}
        
        {isLoading && (
           <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex w-full justify-start">
              <div className="flex gap-3 max-w-[80%]">
                 <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">
                    <Bot size={18} />
                 </div>
                 <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-none border border-slate-100 flex items-center gap-1">
                    <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                 </div>
              </div>
           </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-slate-200">
        <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-purple-200 focus-within:border-purple-300 transition-all">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Ask ${modelMode === 'fast' ? 'Flash Lite' : 'Pro'} anything...`}
            className="flex-1 bg-transparent border-none outline-none text-slate-700 placeholder-slate-400 px-3 py-2"
          />
          <button
            onClick={handleSend}
            disabled={!inputText.trim() || isLoading}
            className={`p-2 rounded-lg transition-all ${
              inputText.trim() && !isLoading
                ? 'bg-purple-600 text-white shadow-md hover:bg-purple-700'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
