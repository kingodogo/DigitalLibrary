# DigiLib by Kingo - Digital Library

A beautiful, modern digital library application built with React, TypeScript, and Vite. Read books, discover new stories, and manage your personal reading collection.

## Features

- 📚 **Curated Book Collection** - Hand-picked selection of classic literature
- 🔍 **AI-Powered Search** - Search for any book using Gemini AI
- 📖 **Immersive Reader** - Beautiful reading experience with customizable themes
- 💾 **Progress Tracking** - Automatically saves your reading progress
- 📱 **Mobile Responsive** - Works perfectly on all devices
- 🎨 **Beautiful Animations** - Falling flowers and smooth transitions
- ❤️ **Personal Library** - Your own space to collect discovered books
- 👑 **By Kingo** - Created with love and care

## Tech Stack

- **React 19** - Modern UI library
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool
- **React Router** - Client-side routing
- **Lucide React** - Beautiful icons
- **Google Gemini AI** - Book search functionality

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Gemini API Key (for book search feature)

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/kingodogo/DigitalLibrary.git
   cd DigitalLibrary
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
   
   Get your API key from: https://aistudio.google.com/app/apikey

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   
   Navigate to `http://localhost:3000`

## Deployment on Vercel

### Option 1: Deploy via Vercel Dashboard (Recommended)

1. **Push your code to GitHub**
   ```bash
   git push origin Digit-Library
   ```

2. **Go to [Vercel Dashboard](https://vercel.com/dashboard)**

3. **Click "Add New Project"**

4. **Import your GitHub repository**
   - Select `kingodogo/DigitalLibrary`
   - Choose the `Digit-Library` branch

5. **Configure the project**
   - **Framework Preset**: Vite (auto-detected)
   - **Root Directory**: `./` (root)
   - **Build Command**: `npm run build` (auto-detected)
   - **Output Directory**: `dist` (auto-detected)
   - **Install Command**: `npm install` (auto-detected)

6. **Add Environment Variable**
   - Go to "Environment Variables"
   - Add: `GEMINI_API_KEY` = `your_gemini_api_key_here`
   - Make sure it's available for Production, Preview, and Development

7. **Deploy**
   - Click "Deploy"
   - Wait for the build to complete
   - Your app will be live!

### Option 2: Deploy via Vercel CLI

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel
   ```

4. **Add environment variable**
   ```bash
   vercel env add GEMINI_API_KEY
   ```
   Enter your Gemini API key when prompted.

5. **Redeploy with environment variable**
   ```bash
   vercel --prod
   ```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Google Gemini API key for book search | Yes |

## Project Structure

```
.
├── components/          # React components
│   ├── BookCard.tsx    # Book card component
│   ├── Layout.tsx      # Main layout wrapper
│   └── SearchBar.tsx   # Search bar component
├── pages/              # Page components
│   ├── Home.tsx        # Home page
│   ├── Library.tsx     # Library page
│   └── Reader.tsx      # Book reader page
├── constants.ts        # App constants
├── types.ts            # TypeScript types
├── vite.config.ts      # Vite configuration
├── vercel.json         # Vercel deployment config
└── package.json        # Dependencies
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally

## Features in Detail

### Book Reading
- Resume from where you left off
- Customizable themes (Light, Sepia, Dark)
- Adjustable font size
- Keyboard navigation (Arrow keys, Page Up/Down)

### Library Management
- View all curated books
- Search and filter books
- Continue reading section
- Auto-add books from search to library

### Search Functionality
- AI-powered book discovery
- Finds readable versions from Project Gutenberg
- Automatically adds to your library

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is created with love for a special friend. 💝

## Support

For issues or questions, please open an issue on GitHub.

