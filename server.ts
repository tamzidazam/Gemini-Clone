import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { OpenAI } from 'openai';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { Conversation, Message } from './src/types';

// Simple JSON file DB
const DB_FILE = process.env.DB_FILE_PATH || './data/db.json';
const ensureDB = () => {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify([]));
};

const getConversations = (): Conversation[] => {
  ensureDB();
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
};

const saveConversations = (conversations: Conversation[]) => {
  ensureDB();
  fs.writeFileSync(DB_FILE, JSON.stringify(conversations, null, 2));
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // Initialize OpenAI client pointing to 9Router
  const openai = new OpenAI({
    baseURL: process.env.ROUTER_API_BASE || 'http://localhost:20128/v1',
    apiKey: process.env.ROUTER_API_KEY || 'sk-dummy',
  });

  // API Routes
  app.get('/api/conversations', (req, res) => {
    try {
      const convos = getConversations();
      // Only return metadata to save bandwidth
      const meta = convos.map(c => ({ id: c.id, title: c.title, updatedAt: c.updatedAt }));
      meta.sort((a, b) => b.updatedAt - a.updatedAt);
      res.json(meta);
    } catch (err) {
      res.status(500).json({ error: 'Failed to load conversations' });
    }
  });

  app.get('/api/conversations/:id', (req, res) => {
    try {
      const convos = getConversations();
      const convo = convos.find(c => c.id === req.params.id);
      if (convo) res.json(convo);
      else res.status(404).json({ error: 'Not found' });
    } catch (err) {
      res.status(500).json({ error: 'Failed to load conversation' });
    }
  });

  app.post('/api/conversations', (req, res) => {
    try {
      const convos = getConversations();
      const newConvo: Conversation = {
        id: uuidv4(),
        title: 'New Chat',
        updatedAt: Date.now(),
        messages: [],
      };
      convos.push(newConvo);
      saveConversations(convos);
      res.json(newConvo);
    } catch (err) {
      res.status(500).json({ error: 'Failed to create conversation' });
    }
  });

  app.put('/api/conversations/:id/messages', (req, res) => {
    try {
      const { message } = req.body;
      const convos = getConversations();
      const convo = convos.find(c => c.id === req.params.id);
      if (convo) {
        convo.messages.push(message);
        convo.updatedAt = Date.now();
        // Generate title if it's the first user message
        if (convo.messages.length === 1 && message.role === 'user') {
          // Fallback title, usually we'd ask AI to generate one
          convo.title = typeof message.content === 'string' 
            ? message.content.slice(0, 30) + '...' 
            : 'New Conversation';
        }
        saveConversations(convos);
        res.json(convo);
      } else {
        res.status(404).json({ error: 'Not found' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Failed to add message' });
    }
  });

  app.delete('/api/conversations/:id', (req, res) => {
    try {
      const convos = getConversations();
      const filtered = convos.filter(c => c.id !== req.params.id);
      saveConversations(filtered);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: 'Failed to delete' });
    }
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const { messages, model = 'gpt-3.5-turbo' } = req.body;

      const response = await openai.chat.completions.create({
        model,
        messages,
        stream: true,
      });

      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      for await (const chunk of response) {
        const content = chunk.choices[0]?.delta?.content || '';
        if (content) {
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }
      res.write('data: [DONE]\n\n');
      res.end();
    } catch (error: any) {
      console.error('Chat API Error:', error);
      res.status(500).json({ error: error.message || 'Error communicating with 9Router' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
