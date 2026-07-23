import { useState, useEffect, useRef } from 'react';
import { Conversation, Message } from '../types';
import { v4 as uuidv4 } from 'uuid';

export function useChat() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [model, setModel] = useState('gpt-3.5-turbo'); // Default, user can change
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (currentConversationId) {
      loadConversation(currentConversationId);
    } else {
      setMessages([]);
    }
  }, [currentConversationId]);

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/conversations');
      const data = await res.json();
      setConversations(data);
    } catch (e) {
      console.error('Failed to fetch conversations', e);
    }
  };

  const loadConversation = async (id: string) => {
    try {
      const res = await fetch(`/api/conversations/${id}`);
      const data = await res.json();
      setMessages(data.messages || []);
    } catch (e) {
      console.error('Failed to load conversation', e);
    }
  };

  const createNewChat = async () => {
    try {
      const res = await fetch('/api/conversations', { method: 'POST' });
      const data = await res.json();
      await fetchConversations();
      setCurrentConversationId(data.id);
    } catch (e) {
      console.error('Failed to create chat', e);
    }
  };

  const deleteChat = async (id: string) => {
    try {
      await fetch(`/api/conversations/${id}`, { method: 'DELETE' });
      await fetchConversations();
      if (currentConversationId === id) {
        setCurrentConversationId(null);
      }
    } catch (e) {
      console.error('Failed to delete chat', e);
    }
  };

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsGenerating(false);
    }
  };

  const saveMessage = async (convoId: string, message: Message) => {
    try {
      await fetch(`/api/conversations/${convoId}/messages`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });
      // Refresh list to update titles/times
      fetchConversations();
    } catch (e) {
      console.error('Failed to save message', e);
    }
  };

  const sendMessage = async (content: string, imageBase64?: string) => {
    if (!content.trim() && !imageBase64) return;
    if (isGenerating) return;

    let convoId = currentConversationId;
    if (!convoId) {
      // Create new chat if none selected
      const res = await fetch('/api/conversations', { method: 'POST' });
      const newConvo = await res.json();
      convoId = newConvo.id;
      setCurrentConversationId(convoId);
      await fetchConversations();
    }

    const messageContent = imageBase64 
      ? [{ type: 'text', text: content }, { type: 'image_url', image_url: { url: imageBase64 } }]
      : content;

    const userMsg: Message = {
      id: uuidv4(),
      role: 'user',
      content: typeof messageContent === 'string' ? messageContent : 'Image attached', // In real app, store full object, but for simplicity here we keep it text or stringified
      createdAt: Date.now(),
    };
    
    // For simplicity in this UI, we'll store the text representation in local state, 
    // but we need to send the proper payload to the API.
    setMessages((prev) => [...prev, userMsg]);
    await saveMessage(convoId!, userMsg);

    setIsGenerating(true);
    abortControllerRef.current = new AbortController();

    const assistantMsgId = uuidv4();
    setMessages((prev) => [
      ...prev,
      { id: assistantMsgId, role: 'assistant', content: '', createdAt: Date.now() },
    ]);

    try {
      // Prepare messages for API
      const apiMessages = [...messages, userMsg].map(m => ({
        role: m.role,
        content: m.content
      }));

      // Replace last message with vision array if we have an image
      if (imageBase64) {
        apiMessages[apiMessages.length - 1].content = messageContent as any;
      }

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages, model }),
        signal: abortControllerRef.current.signal,
      });

      if (!res.ok) {
        throw new Error(await res.text());
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n').filter(line => line.trim().startsWith('data: '));
          
          for (const line of lines) {
            const dataStr = line.replace(/^data: /, '').trim();
            if (dataStr === '[DONE]') continue;
            try {
              const data = JSON.parse(dataStr);
              if (data.content) {
                assistantContent += data.content;
                setMessages(prev => prev.map(m => 
                  m.id === assistantMsgId ? { ...m, content: assistantContent } : m
                ));
              }
            } catch (e) {
              console.error('Error parsing stream chunk', e);
            }
          }
        }
      }

      const finalAssistantMsg: Message = {
        id: assistantMsgId,
        role: 'assistant',
        content: assistantContent,
        createdAt: Date.now(),
      };
      await saveMessage(convoId!, finalAssistantMsg);

    } catch (e: any) {
      if (e.name === 'AbortError') {
        console.log('Aborted');
      } else {
        console.error('Chat error', e);
        setMessages(prev => [
          ...prev,
          { id: uuidv4(), role: 'system', content: `Error: ${e.message}`, createdAt: Date.now() }
        ]);
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  return {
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
  };
}
