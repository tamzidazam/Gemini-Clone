import { Menu, Plus, MessageSquare, Settings, Moon, Sun, HelpCircle, Trash2 } from 'lucide-react';
import { Conversation } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { useState, useEffect } from 'react';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  conversations: Conversation[];
  currentId: string | null;
  onSelect: (id: string) => void;
  onNewChat: () => void;
  onDelete: (id: string) => void;
  toggleTheme: () => void;
  isDark: boolean;
}

export function Sidebar({ isOpen, setIsOpen, conversations, currentId, onSelect, onNewChat, onDelete, toggleTheme, isDark }: SidebarProps) {
  return (
    <div 
      className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#F0F4F9] dark:bg-[#1E1F22] transition-all duration-300 ease-in-out
        ${isOpen ? 'w-64' : 'w-0 -translate-x-full md:w-16 md:translate-x-0'}`}
    >
      <div className="flex items-center p-3">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-gray-700 dark:text-gray-300"
        >
          <Menu size={24} />
        </button>
      </div>

      <div className="px-3 mt-4 flex-shrink-0">
        <button 
          onClick={onNewChat}
          className={`flex items-center gap-3 bg-white dark:bg-[#282A2D] text-gray-700 dark:text-gray-200 rounded-2xl transition-all hover:shadow-md
            ${isOpen ? 'px-4 py-3 w-full' : 'p-3 w-12 h-12 justify-center mx-auto'}`}
        >
          <Plus size={20} />
          {isOpen && <span className="font-medium">New chat</span>}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto mt-6 px-3 no-scrollbar">
        {isOpen && (
          <div className="space-y-1">
            <div className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400">Recent</div>
            {conversations.map(c => (
              <div 
                key={c.id}
                className={`group flex items-center justify-between rounded-full px-3 py-2 cursor-pointer transition-colors
                  ${currentId === c.id ? 'bg-[#E1E5EA] dark:bg-[#333538] text-gray-900 dark:text-gray-100' : 'text-gray-600 dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/5'}`}
                onClick={() => onSelect(c.id)}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <MessageSquare size={16} className="shrink-0" />
                  <span className="truncate text-sm">{c.title || 'New Chat'}</span>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); onDelete(c.id); }}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-opacity"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-3 space-y-1 flex-shrink-0">
        <SidebarItem icon={<Settings size={20} />} label="Settings" isOpen={isOpen} />
        <button 
          onClick={toggleTheme}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-full text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5 transition-colors
            ${!isOpen && 'justify-center'}`}
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
          {isOpen && <span className="text-sm">Theme</span>}
        </button>
        <SidebarItem icon={<HelpCircle size={20} />} label="Help" isOpen={isOpen} />
      </div>
    </div>
  );
}

function SidebarItem({ icon, label, isOpen }: { icon: React.ReactNode, label: string, isOpen: boolean }) {
  return (
    <button className={`w-full flex items-center gap-3 px-3 py-2 rounded-full text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5 transition-colors
      ${!isOpen && 'justify-center'}`}>
      {icon}
      {isOpen && <span className="text-sm">{label}</span>}
    </button>
  );
}
