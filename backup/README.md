# Cozy Reading Corner 📚

A beautiful, comforting website for book lovers to read full e-books with a delightful reading experience.

## Features

- 📖 **Full Book Reading**: Read complete books directly in your browser
- 🔍 **Book Search**: Search thousands of books from Open Library
- 🎨 **Beautiful UI**: Warm, comforting design with smooth animations
- 📄 **Page Flipping**: Realistic page-flip animations
- ⚡ **Fast Loading**: Optimized lazy loading for quick access
- 💝 **Comforting Messages**: Personalized messages and quotes

## Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm (comes with Node.js)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the backend server:**
   ```bash
   npm run server
   ```
   Or use the batch file:
   ```bash
   start-server.bat
   ```

3. **In a new terminal, start the frontend:**
   ```bash
   npm run dev
   ```

4. **Or start both at once:**
   ```bash
   npm start
   ```
   (This starts both server and frontend together)

5. **Open your browser:**
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:8000`

## Project Structure

```
├── src/
│   ├── main.js              # Entry point
│   ├── app.js               # Main app initialization
│   ├── bookLibrary.js       # Library and search functionality
│   ├── bookReader.js        # Book reader with page flipping
│   ├── bookService.js       # Book fetching service
│   ├── apiService.js        # Backend API client
│   ├── comfortFeatures.js   # Comforting features (quotes, breathing)
│   └── styles.css           # All styles
├── server.js                # Node.js backend server
├── index.html               # Main HTML
└── package.json             # Dependencies and scripts
```

## Available Scripts

- `npm run dev` - Start Vite dev server (frontend only)
- `npm run server` - Start Node.js backend server
- `npm start` - Start both backend and frontend together
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## How It Works

1. **Backend Server** (`server.js`):
   - Fetches books from Open Library API
   - Retrieves full text from Internet Archive or Project Gutenberg
   - Splits text into pages with smart pagination
   - Caches results for faster subsequent loads

2. **Frontend**:
   - Vite-powered modern JavaScript
   - Modular architecture
   - Lazy loading for performance
   - Smooth page-flip animations

## API Endpoints

- `GET /` - Health check
- `GET /api/search?q=query&limit=20` - Search books
- `GET /api/book/:bookId` - Get book details
- `GET /api/book/:bookId/text?source=gutenberg:123` - Get full book text
- `GET /api/book/:bookId/pages?source=gutenberg:123` - Get paginated book text

## Troubleshooting

### Backend not starting?
- Make sure port 8000 is not in use
- Check that Node.js is installed: `node --version`
- Install dependencies: `npm install`

### Books not loading?
- Ensure the backend server is running on port 8000
- Check browser console for errors
- Verify your internet connection (needed for Open Library API)

### Frontend not showing?
- Make sure Vite dev server is running: `npm run dev`
- Check that port 5173 is available
- Clear browser cache and reload

## Technologies Used

- **Frontend**: Vite, Vanilla JavaScript (ES Modules)
- **Backend**: Node.js, Express
- **APIs**: Open Library, Internet Archive, Project Gutenberg
- **Styling**: CSS3 with custom animations

## License

This project is created with love for a special friend. 💝
