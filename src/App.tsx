import { useEffect, useState } from 'react';
import { useChat } from './hooks/useChat';
import { Sidebar } from './components/Sidebar';
import { ChatArea } from './components/ChatArea';
import { ChatInput } from './components/ChatInput';
import { ChevronDown } from 'lucide-react';

export default function App() {
  const {
    conversations,
    currentConversationId,
    setCurrentConversationId,
    messages,
    sendMessage,
    isSidebarOpen,
    setIsSidebarOpen,
    createNewChat,
    deleteChat,
    isGenerating,
    stopGeneration,
    model,
    setModel
  } = useChat();

  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark') || 
        window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark(!isDark);

  return (
    <div className="flex h-screen bg-white dark:bg-[#131314] text-gray-900 dark:text-gray-100 overflow-hidden font-sans">
      <Sidebar 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen} 
        conversations={conversations}
        currentId={currentConversationId}
        onSelect={setCurrentConversationId}
        onNewChat={createNewChat}
        onDelete={deleteChat}
        toggleTheme={toggleTheme}
        isDark={isDark}
      />
      
      <main className={`flex-1 flex flex-col transition-all duration-300 ease-in-out relative
        ${isSidebarOpen ? 'md:ml-64 ml-0' : 'md:ml-16 ml-0'}`}>
        
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-medium text-gray-700 dark:text-gray-200">Gemini Clone</h1>
            <div className="relative group">
              <button className="flex items-center gap-1 text-sm text-gray-500 bg-gray-100 dark:bg-[#282A2D] px-3 py-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                {model}
                <ChevronDown size={14} />
              </button>
              {/* Dropdown for model selection */}
              <div className="absolute top-full left-0 mt-1 w-48 bg-white dark:bg-[#282A2D] rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                {['gpt-3.5-turbo', 'gpt-4', 'gemini-pro', 'llama-3-8b'].map(m => (
                  <button 
                    key={m}
                    onClick={() => setModel(m)}
                    className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 first:rounded-t-xl last:rounded-b-xl"
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 cursor-pointer"></div>
        </header>

        {/* Main Chat Area */}
        <ChatArea messages={messages} isGenerating={isGenerating} />

        {/* Input Area */}
        <div className="w-full shrink-0">
          <ChatInput onSend={sendMessage} isGenerating={isGenerating} />
        </div>
      </main>
    </div>
  );
}
