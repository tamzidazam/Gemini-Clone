# Gemini Clone - AI Chat Application

This is a pixel-perfect, full-fledged clone of Google's Gemini web interface, designed to run perfectly on a Debian single-board computer (like a Raspberry Pi or similar). It uses a modern React frontend (Next.js/Vite style) and a lightweight Express backend that connects directly to your local `9Router` instance.

## 📋 Prerequisites

Before we start, you need to have a few basic tools installed on your Debian board.

1. **Open your terminal** on the Debian board.
2. **Update your package list**:
   ```bash
   sudo apt update
   ```
3. **Install Node.js and npm**: 
   (We recommend using Node.js version 18 or 20 for best compatibility).
   ```bash
   sudo apt install -y curl
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt install -y nodejs
   ```
4. **Verify the installation**:
   ```bash
   node -v
   npm -v
   ```
   *You should see version numbers printed for both commands.*

---

## 🚀 Project Setup

1. **Create a folder for the project**:
   ```bash
   mkdir -p ~/gemini-clone
   cd ~/gemini-clone
   ```
2. **Place the files**:
   Transfer all the provided files (from this codebase) into the `~/gemini-clone` folder. Make sure the folder structure remains exactly the same as provided (e.g., `src/`, `package.json`, `server.ts`).

---

## ⚙️ Configuration

We need to tell the application where your `9Router` is located.

1. **Create the environment file**:
   In your project directory (`~/gemini-clone`), copy the example environment file:
   ```bash
   cp .env.example .env
   ```
2. **Edit the `.env` file**:
   Open it with a text editor like `nano`:
   ```bash
   nano .env
   ```
3. **Set your variables**:
   Ensure it looks like this (adjust the IP or Port if your 9Router is configured differently):
   ```env
   # Local Storage JSON path
   DB_FILE_PATH=./data/db.json
   
   # 9Router configuration
   ROUTER_API_BASE="http://localhost:20128/v1"
   ROUTER_API_KEY="sk-dummy"
   ```
   *Press `CTRL + X`, then `Y`, then `Enter` to save and exit.*

---

## 📦 Installation & Running

1. **Install all dependencies**:
   Run this command inside your project folder. It will download everything needed to run the app.
   ```bash
   npm install
   ```
   *Note: This might take a minute or two depending on your board's speed.*

2. **Build the application for production**:
   This packages the frontend UI and the backend server into an optimized, lightweight bundle.
   ```bash
   npm run build
   ```

3. **Start the server**:
   ```bash
   npm start
   ```
   *You should see a message saying: `Server running on http://0.0.0.0:3000`*

---

## 🌐 Network Access

Since you bound the server to `0.0.0.0`, you can access this website from **any device on your local network** (like your phone or laptop).

1. **Find your Debian board's IP address**:
   Open a new terminal tab on your board (or stop the server temporarily with `CTRL+C`) and type:
   ```bash
   hostname -I
   ```
   *It will print an IP address, e.g., `192.168.1.50`.*

2. **Access the app**:
   Open a web browser on your phone or laptop and go to:
   ```
   http://192.168.1.50:3000
   ```
   *(Replace `192.168.1.50` with your actual IP address).*

---

## 🔧 Troubleshooting

Here are common issues beginners face and exactly how to fix them:

**1. "Port 3000 is already in use"**
* **Why it happens:** Another program is using the port.
* **How to fix:** Find the process and kill it.
  ```bash
  sudo lsof -i :3000
  # Look for the PID (Process ID), then run:
  sudo kill -9 <PID>
  ```
  *Alternatively, edit `server.ts` and change `const PORT = 3000;` to `3001`.*

**2. 9Router connection refused / API Errors**
* **Why it happens:** The chatting app can't talk to `9Router`.
* **How to fix:** 
  - Ensure 9Router is currently running on the board.
  - Verify the port. If 9Router runs on `8080`, change `ROUTER_API_BASE` in your `.env` file to `http://localhost:8080/v1`.
  - Restart the chatting app (`CTRL+C` then `npm start`).

**3. "Missing dependencies" / "Module not found"**
* **Why it happens:** `npm install` failed or was interrupted.
* **How to fix:** 
  Delete the `node_modules` folder and try again:
  ```bash
  rm -rf node_modules package-lock.json
  npm install
  ```

**4. Changes I made to the code aren't showing up**
* **Why it happens:** You are running the production build (`npm start`), which uses the old, compiled files.
* **How to fix:** Rebuild the app!
  ```bash
  npm run build
  npm start
  ```
  *(If you want to edit code live, run `npm run dev` instead).*
