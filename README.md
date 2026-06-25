# 🎮 Biodiversity Defender - Web Game

> **Ready to Deploy!** This game is fully configured for web deployment and can be online in 5 minutes.

![Game Banner](https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6)

## 🚀 Deploy Your Game Online

**👉 [START HERE - Deployment Checklist](START-HERE.md)** - Choose your hosting platform and follow the steps!

### Quick Deploy Options:
- **[Netlify Drop](https://app.netlify.com/drop)** - Easiest! Just drag & drop (5 minutes)
- **[Netlify + GitHub](https://app.netlify.com/)** - Best! Auto-deploy on every push (10 minutes)
- **[Vercel](https://vercel.com/new)** - Great alternative to Netlify (10 minutes)
- **[GitHub Pages](https://pages.github.com/)** - Free forever (15 minutes)

📚 **Detailed guides:**
- [START-HERE.md](START-HERE.md) - Quick checklist
- [COMPLETE-DEPLOYMENT-GUIDE.md](COMPLETE-DEPLOYMENT-GUIDE.md) - Full instructions
- [QUICK-DEPLOY.md](QUICK-DEPLOY.md) - Command reference

---

## 🎮 About the Game

**Biodiversity Defender** is a thrilling browser-based action game where you defend ecosystems from environmental threats!

### Features:
- ⚔️ **3 Hero Classes**: Guardian, Scout, Scientist - each with unique abilities
- 🌍 **Multiple Biomes**: Forest, Desert, Arctic, Ocean, Volcano
- 🎯 **Quest System**: Complete missions to earn XP and rewards
- ⚡ **Weapon Upgrades**: Common, Rare, and Legendary weapons
- 👹 **Boss Battles**: Challenging bosses at the end of each stage
- 📊 **Stats Tracking**: Monitor your performance
- 🏆 **Global Leaderboard**: Compete worldwide for fastest completion times! (NEW!)
- 📱 **PWA Support**: Install and play offline!

### How to Play:
- **Move**: WASD or Arrow Keys
- **Attack**: Left-click or Space
- **Pause**: ESC key
- Complete quests shown in the HUD
- Defeat enemies and collect items
- Level up and upgrade your character

---

## 💻 Local Development

### Prerequisites
- Node.js 18 or higher

### Quick Start
```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open http://localhost:5000 in your browser

### Build for Production
```bash
npm run build
```

The optimized game will be in the `dist` folder.

### Test Production Build
```bash
npm run preview
```

---

## 🛠️ Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Lightning-fast build tool
- **HTML5 Canvas** - Game rendering
- **Recharts** - Statistics visualization
- **Persistent Storage** - Cloud-based leaderboard

---

## 🏆 Leaderboard Feature

The game includes a **global online leaderboard** that tracks the fastest completion times!

### For Players:
- View global rankings from the main menu
- Submit your time after completing all 5 stages
- Compete for the top spot

### For You (Game Owner):
- **Admin password**: `biodiversity2024` (⚠️ Change this before deploying!)
- Access admin panel to delete entries or reset the leaderboard
- Full control over leaderboard data

**📖 Complete guide:** See [LEADERBOARD-GUIDE.md](LEADERBOARD-GUIDE.md) for:
- How to change admin password
- Managing leaderboard entries
- Resetting scores
- Troubleshooting

---

## 🎨 Customization

Want to modify the game? Here's where to look:

### `constants.ts` - Game Configuration
- Character stats and abilities
- Enemy behaviors and difficulty
- Weapon properties and rarities
- Quest objectives
- Color schemes and visuals

### `game/GameEngine.ts` - Core Game Logic
- Physics and collision
- Enemy AI
- Combat systems
- Progression mechanics

### `components/` - UI Components
- `Menu.tsx` - Main menu and character selection
- `HUD.tsx` - In-game interface
- `GameContainer.tsx` - Game wrapper

---

## 📦 Project Structure

```
biodiversity-defender-web/
├── components/              # React components
│   ├── GameContainer.tsx   # Main game wrapper
│   ├── HUD.tsx            # Heads-up display
│   └── Menu.tsx           # Menus and dialogs
├── game/                   # Game engine
│   └── GameEngine.ts      # Core game logic
├── constants.ts           # Game configuration
├── types.ts              # TypeScript definitions
├── App.tsx               # Root component
├── index.html            # Entry point
├── vite.config.ts        # Build config
├── netlify.toml          # Netlify config
├── vercel.json           # Vercel config
└── manifest.json         # PWA manifest
```

---

## 🌐 Browser Support

✅ Chrome/Edge (recommended)  
✅ Firefox  
✅ Safari  
✅ Any modern browser with Canvas support  

---

## 🎯 Game Statistics Tracked

The game tracks and displays:
- Total play time
- Enemies killed
- Damage dealt and taken
- Stage completion times
- Quests completed
- Final score

---

## 📱 Progressive Web App

Your game includes full PWA support:
- Install as standalone app
- Works offline after first visit
- App-like experience on mobile
- Add to home screen

---

## 🆘 Troubleshooting

### Build Issues
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Game Won't Load
- Check browser console (F12) for errors
- Verify `dist` folder exists after building
- Test with `npm run preview` before deploying

### Performance Issues
- Ensure you're using a modern browser
- Try clearing browser cache
- Check system requirements

---

## 📄 License

Free to use, modify, and deploy!

---

## 🎉 Ready to Deploy?

**[👉 Click here to start deployment](START-HERE.md)**

Get your game online in just a few minutes and share it with the world!

---

**Defend biodiversity, save the planet! 🌱🛡️**


