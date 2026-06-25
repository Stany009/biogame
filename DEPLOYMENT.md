# Biodiversity Defender - Web Deployment Guide

## 🎮 About the Game
Biodiversity Defender is an action-packed browser-based game where you protect ecosystems from threats. Choose your hero class, level up, complete quests, and defend biodiversity across multiple stages!

## 🚀 Quick Deploy Options

### Option 1: Netlify (Recommended - Easiest)
1. Go to [netlify.com](https://www.netlify.com/)
2. Sign up/login with GitHub
3. Click "Add new site" → "Deploy manually"
4. Drag and drop the `dist` folder after building
5. Your game is live!

**Or use Netlify CLI:**
```bash
npm install -g netlify-cli
npm run build
netlify deploy --prod --dir=dist
```

### Option 2: Vercel (Great for React Apps)
1. Go to [vercel.com](https://vercel.com/)
2. Sign up/login with GitHub
3. Click "Add New" → "Project"
4. Import your GitHub repository
5. Vercel auto-detects Vite settings
6. Click "Deploy"

**Or use Vercel CLI:**
```bash
npm install -g vercel
npm run build
vercel --prod
```

### Option 3: GitHub Pages (Free Forever)
1. Push your code to GitHub
2. Go to repository Settings → Pages
3. Build and deploy:

```bash
npm run build
# Push the dist folder to gh-pages branch
git subtree push --prefix dist origin gh-pages
```

4. Your game will be at: `https://yourusername.github.io/biogame`

### Option 4: Render
1. Go to [render.com](https://render.com/)
2. Create new "Static Site"
3. Connect your GitHub repo
4. Build command: `npm run build`
5. Publish directory: `dist`

## 🛠️ Local Development

### Prerequisites
- Node.js 18+ installed

### Setup
```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

The game will open at `http://localhost:5173`

### Build for Production
```bash
npm run build
```

This creates an optimized build in the `dist` folder.

### Preview Production Build
```bash
npm run preview
```

## 📁 Project Structure
```
biodiversity-defender-web/
├── components/          # React components
│   ├── GameContainer.tsx
│   ├── HUD.tsx
│   └── Menu.tsx
├── game/               # Game engine
│   └── GameEngine.ts
├── constants.ts        # Game configuration
├── types.ts           # TypeScript types
├── App.tsx            # Main app component
├── index.html         # Entry HTML
└── vite.config.ts     # Build configuration
```

## 🎯 Game Features
- 3 Hero Classes: Guardian, Scout, Scientist
- Multiple biomes and stages
- Quest system
- Weapon upgrades (Common, Rare, Legendary)
- Boss battles
- Leveling and progression system
- Stats tracking

## 🔧 Customization
Edit `constants.ts` to customize:
- Player stats
- Enemy behaviors
- Weapon properties
- Quest objectives
- Stage configurations
- Color schemes

## 📱 PWA Support
The game includes PWA support (manifest.json, service-worker.js) so players can install it on their devices!

## 🐛 Troubleshooting

### Build fails
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Game doesn't load
- Check browser console for errors
- Ensure you built with `npm run build`
- Verify all assets are included in `dist` folder

## 📊 Performance
The game is optimized for:
- Fast loading (< 1MB total)
- 60 FPS gameplay
- Mobile and desktop browsers
- Modern browsers (Chrome, Firefox, Safari, Edge)

## 🎨 Technologies Used
- React 19
- TypeScript
- Vite (build tool)
- HTML5 Canvas (rendering)
- Recharts (stats visualization)

## 📄 License
This is a personal project. Feel free to modify and deploy!

---

Enjoy defending biodiversity! 🌱🛡️
