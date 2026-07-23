import { Send, Paperclip, Mic, Image as ImageIcon, X } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import TextareaAutosize from 'react-textarea-autosize';

interface ChatInputProps {
  onSend: (content: string, imageBase64?: string) => void;
  isGenerating: boolean;
}

export function ChatInput({ onSend, isGenerating }: ChatInputProps) {
  const [input, setInput] = useState('');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = () => {
    if ((!input.trim() && !imageBase64) || isGenerating) return;
    onSend(input, imageBase64 || undefined);
    setInput('');
    setImageBase64(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Only images are supported for vision right now.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setImageBase64(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full p-4 relative">
      {imageBase64 && (
        <div className="absolute bottom-full mb-4 left-8">
          <div className="relative inline-block border-2 border-blue-500 rounded-xl overflow-hidden bg-white">
            <img src={imageBase64} alt="Attached" className="h-24 w-auto object-cover" />
            <button 
              onClick={() => setImageBase64(null)}
              className="absolute top-1 right-1 bg-gray-900/50 hover:bg-gray-900 rounded-full p-1 text-white transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}
      
      <div className="relative flex items-end bg-[#F0F4F9] dark:bg-[#1E1F22] rounded-3xl p-2 md:p-3 shadow-sm border border-transparent focus-within:border-gray-200 dark:focus-within:border-gray-700 transition-colors">
        <input 
          type="file" 
          accept="image/*" 
          className="hidden" 
          ref={fileInputRef}
          onChange={handleFileChange}
        />
        
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="p-3 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors shrink-0"
        >
          <Paperclip size={20} />
        </button>
        
        <button className="p-3 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors shrink-0 hidden sm:block">
          <Mic size={20} />
        </button>

        <TextareaAutosize
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter a prompt here"
          className="flex-1 max-h-48 overflow-y-auto bg-transparent border-none focus:ring-0 resize-none py-3 px-2 text-gray-900 dark:text-gray-100 placeholder-gray-500 outline-none min-h-[44px]"
          minRows={1}
          maxRows={8}
        />

        <button 
          onClick={handleSubmit}
          disabled={(!input.trim() && !imageBase64) || isGenerating}
          className={`p-3 rounded-full shrink-0 transition-all ml-2
            ${(input.trim() || imageBase64) && !isGenerating 
              ? 'text-gray-900 bg-[#E1E5EA] dark:text-gray-100 dark:bg-[#333538]' 
              : 'text-gray-400 bg-transparent'}`}
        >
          <Send size={20} />
        </button>
      </div>
      <div className="text-center text-xs text-gray-500 mt-3 hidden md:block">
        Gemini may display inaccurate info, including about people, so double-check its responses.
      </div>
    </div>
  );
}
