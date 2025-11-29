import React, { useState, useRef } from 'react';
import { ImageIcon, Wand2, Upload, RefreshCw, LayoutTemplate, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateImage, editImage } from '../services/geminiService';

type Tab = 'generate' | 'edit';

const ASPECT_RATIOS = [
  "1:1", "2:3", "3:2", "3:4", "4:3", "9:16", "16:9", "21:9"
];

export const ImageStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('generate');
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [isLoading, setIsLoading] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  
  // For Edit Mode
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    setResultImage(null);
    try {
      const result = await generateImage(prompt, aspectRatio);
      setResultImage(result);
    } catch (e) {
      alert("Failed to generate image. Ensure API Key is set.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = async () => {
    if (!prompt.trim() || !selectedFile) return;
    setIsLoading(true);
    setResultImage(null);
    try {
      const result = await editImage(selectedFile, prompt);
      setResultImage(result);
    } catch (e) {
      alert("Failed to edit image.");
    } finally {
      setIsLoading(false);
    }
  };

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <header className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
           <div className="p-2 bg-pink-100 text-pink-600 rounded-lg">
             <ImageIcon size={24} />
           </div>
           <div>
             <h2 className="text-lg font-bold text-slate-800">Image Studio</h2>
             <p className="text-sm text-slate-500">Create & Edit with Gemini</p>
           </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto">
          
          {/* Tabs */}
          <div className="flex p-1 bg-white border border-slate-200 rounded-xl mb-6 w-fit shadow-sm">
             <button 
               onClick={() => { setActiveTab('generate'); setResultImage(null); }}
               className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                 activeTab === 'generate' ? 'bg-pink-50 text-pink-700' : 'text-slate-500 hover:bg-slate-50'
               }`}
             >
                <Wand2 size={16} /> Generate
             </button>
             <button 
               onClick={() => { setActiveTab('edit'); setResultImage(null); }}
               className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                 activeTab === 'edit' ? 'bg-pink-50 text-pink-700' : 'text-slate-500 hover:bg-slate-50'
               }`}
             >
                <LayoutTemplate size={16} /> Edit
             </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
             {/* Controls Column */}
             <div className="space-y-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                  
                  {activeTab === 'generate' ? (
                    <>
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-slate-700 mb-2">Prompt</label>
                        <textarea 
                          value={prompt}
                          onChange={(e) => setPrompt(e.target.value)}
                          placeholder="Describe the image you want to create..."
                          className="w-full h-32 p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-200 focus:border-pink-300 outline-none resize-none text-slate-700"
                        />
                      </div>

                      <div className="mb-6">
                        <label className="block text-sm font-medium text-slate-700 mb-2">Aspect Ratio</label>
                        <div className="grid grid-cols-4 gap-2">
                           {ASPECT_RATIOS.map(ratio => (
                             <button
                               key={ratio}
                               onClick={() => setAspectRatio(ratio)}
                               className={`py-2 px-1 text-xs rounded-lg border transition-all ${
                                 aspectRatio === ratio 
                                   ? 'border-pink-500 bg-pink-50 text-pink-700 font-bold' 
                                   : 'border-slate-200 text-slate-500 hover:border-slate-300'
                               }`}
                             >
                               {ratio}
                             </button>
                           ))}
                        </div>
                      </div>

                      <button
                        onClick={handleGenerate}
                        disabled={isLoading || !prompt.trim()}
                        className="w-full py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl font-medium shadow-lg shadow-pink-200 hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50 disabled:hover:scale-100"
                      >
                         {isLoading ? 'Generating...' : 'Generate Image'}
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="mb-4">
                         <label className="block text-sm font-medium text-slate-700 mb-2">Source Image</label>
                         <div 
                           onClick={() => fileInputRef.current?.click()}
                           className="border-2 border-dashed border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors h-48 relative overflow-hidden"
                         >
                            {previewUrl ? (
                               <img src={previewUrl} alt="Preview" className="absolute inset-0 w-full h-full object-contain p-2" />
                            ) : (
                               <>
                                  <div className="p-3 bg-slate-100 rounded-full text-slate-400 mb-2">
                                     <Upload size={24} />
                                  </div>
                                  <span className="text-sm text-slate-500">Click to upload image</span>
                               </>
                            )}
                            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={onFileSelect} />
                         </div>
                      </div>

                      <div className="mb-6">
                        <label className="block text-sm font-medium text-slate-700 mb-2">Edit Instruction</label>
                        <textarea 
                          value={prompt}
                          onChange={(e) => setPrompt(e.target.value)}
                          placeholder="e.g. 'Add a retro filter', 'Remove background'..."
                          className="w-full h-24 p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-200 focus:border-pink-300 outline-none resize-none text-slate-700"
                        />
                      </div>

                      <button
                        onClick={handleEdit}
                        disabled={isLoading || !prompt.trim() || !selectedFile}
                        className="w-full py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl font-medium shadow-lg shadow-pink-200 hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50 disabled:hover:scale-100"
                      >
                         {isLoading ? 'Processing...' : 'Edit Image'}
                      </button>
                    </>
                  )}

                </div>
             </div>

             {/* Preview/Result Column */}
             <div className="bg-slate-200/50 rounded-2xl border-2 border-dashed border-slate-300 flex items-center justify-center relative min-h-[400px]">
                {isLoading ? (
                   <div className="text-center">
                      <RefreshCw size={40} className="text-pink-400 animate-spin mx-auto mb-3" />
                      <p className="text-slate-500 font-medium">AI is working its magic...</p>
                      <p className="text-xs text-slate-400 mt-1">This may take a few seconds</p>
                   </div>
                ) : resultImage ? (
                   <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full h-full p-4 flex items-center justify-center group">
                      <img src={resultImage} alt="Generated result" className="max-w-full max-h-[500px] rounded-lg shadow-xl" />
                      <a 
                        href={resultImage} 
                        download={`arokon-ai-${Date.now()}.png`}
                        className="absolute bottom-6 right-6 p-3 bg-white text-slate-800 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-50"
                        title="Download"
                      >
                         <Download size={20} />
                      </a>
                   </motion.div>
                ) : (
                   <div className="text-center text-slate-400">
                      <ImageIcon size={48} className="mx-auto mb-2 opacity-50" />
                      <p>Result will appear here</p>
                   </div>
                )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
