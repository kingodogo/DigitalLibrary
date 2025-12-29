# Quick Start Guide 🚀

## One-Command Setup

Just run:
```bash
npm install
npm start
```

This will:
1. Install all dependencies
2. Start the backend server (port 8000)
3. Start the frontend dev server (port 5173)

Then open: **http://localhost:5173**

---

## Manual Setup

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start Backend
```bash
npm run server
```
Or use: `start-server.bat`

### Step 3: Start Frontend (new terminal)
```bash
npm run dev
```

---

## What Changed?

✅ **No Python needed!** Everything is now JavaScript/Node.js
✅ **Simpler setup** - Just `npm install` and `npm start`
✅ **Same functionality** - All features work exactly the same

---

## Troubleshooting

**Port already in use?**
- Backend uses port 8000
- Frontend uses port 5173
- Close other apps using these ports

**Dependencies not installing?**
- Make sure Node.js is installed: `node --version`
- Try: `npm cache clean --force` then `npm install`

**Server not starting?**
- Check: `node --version` (need v16+)
- Make sure all dependencies installed: `npm install`
