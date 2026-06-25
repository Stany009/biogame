# ✅ Deployment Checklist - Get Online in 3 Steps!

## 🎯 OPTION 1: Netlify Drop (Easiest - 5 Minutes)

### Step 1: Build Your Game
```bash
npm install
npm run build
```
✅ Check: You should now have a `dist` folder

### Step 2: Upload to Netlify
1. Go to: https://app.netlify.com/drop
2. Drag your `dist` folder onto the page
3. Wait for upload to complete

### Step 3: Play!
✅ You'll get a URL like: `https://your-game-xyz.netlify.app`
✅ Share this URL with anyone to play your game!

**Customize URL:** Click "Site settings" → "Change site name"

---

## 🎯 OPTION 2: Netlify + GitHub (Best - Auto-Deploy)

### Step 1: Push to GitHub
```bash
# If you don't have git initialized:
git init
git add .
git commit -m "Biodiversity Defender - ready to deploy"

# Create a repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/biodiversity-defender.git
git push -u origin main
```

### Step 2: Connect to Netlify
1. Go to: https://app.netlify.com/
2. Click "Add new site" → "Import an existing project"
3. Choose GitHub and authorize
4. Select your repository
5. Settings auto-fill:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Click "Deploy site"

### Step 3: Auto-Deploy Forever!
✅ Your game is live!
✅ Every time you push to GitHub, it auto-deploys!
✅ Get a custom URL in settings

---

## 🎯 OPTION 3: Vercel (Alternative)

### Same as Netlify but use:
- https://vercel.com/new instead
- Everything else is identical!

---

## 🎯 OPTION 4: GitHub Pages (100% Free)

### Step 1: Push to GitHub (same as Option 2)

### Step 2: Deploy
```bash
npm run build
git subtree push --prefix dist origin gh-pages
```

### Step 3: Enable Pages
1. Go to your repo → Settings → Pages
2. Source: "gh-pages" branch
3. Save

✅ Your game: `https://YOUR_USERNAME.github.io/biodiversity-defender`

---

## 🔍 Quick Test Before Deploy

```bash
# Run this first to test locally:
npm run dev

# Open: http://localhost:5000
# Play the game to make sure it works!
```

---

## ❓ Common Issues

### "npm: command not found"
→ Install Node.js from https://nodejs.org/

### Build creates empty dist folder
→ Run: `rm -rf node_modules package-lock.json && npm install`

### Game doesn't load online
→ Make sure you deployed the `dist` folder, not the root folder

### Changes not showing
→ Hard refresh: Ctrl+F5 (Windows) or Cmd+Shift+R (Mac)

---

## 🎉 You're Done!

Pick your favorite option above and follow the steps.

**In less than 10 minutes, your game will be playable online!**

Share your URL and let people play! 🎮🌍
