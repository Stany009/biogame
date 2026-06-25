# 🚀 Quick Deploy - Step by Step

## Option 1: Netlify Drag & Drop (5 minutes)

### Step 1: Build the game
```bash
npm install
npm run build
```

### Step 2: Deploy
1. Go to https://app.netlify.com/drop
2. Drag the `dist` folder onto the page
3. Done! Your game is live 🎉

---

## Option 2: Vercel (GitHub Integration)

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

### Step 2: Deploy on Vercel
1. Go to https://vercel.com/new
2. Import your GitHub repository
3. Click "Deploy"
4. Done! Auto-deploys on every push 🎉

---

## Option 3: Netlify CLI (Automated)

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build the game
npm run build

# Login and deploy
netlify login
netlify deploy --prod --dir=dist
```

---

## Option 4: GitHub Pages (Free Forever)

### If you don't have a repository yet:
```bash
# Initialize git
git init
git add .
git commit -m "Initial commit"

# Create repository on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/biodiversity-defender.git
git push -u origin main
```

### Enable GitHub Pages:
1. Go to your repo Settings → Pages
2. Source: Deploy from a branch
3. Branch: Select `gh-pages` (create it if needed)

### Deploy:
```bash
# Build the game
npm run build

# Deploy
./deploy-github.sh
```

Or manually:
```bash
npm run build
git subtree push --prefix dist origin gh-pages
```

Your game will be at: `https://YOUR_USERNAME.github.io/biodiversity-defender`

---

## Testing Locally Before Deploy

```bash
# Development mode (with hot reload)
npm run dev

# Production preview (test the actual build)
npm run build
npm run preview
```

---

## Need Help?

- **Build errors**: Delete `node_modules` and `package-lock.json`, then run `npm install` again
- **Deployment issues**: Check that `dist` folder exists after building
- **Game not loading**: Check browser console (F12) for errors

---

## 🎯 You're Ready!

Choose your favorite deployment method above and get your game online in minutes!
