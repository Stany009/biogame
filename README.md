# 🎮 Biodiversity Defender - Supabase Edition

Complete game with **GLOBAL LEADERBOARD** powered by Supabase!

---

## 🚀 Quick Start (5 Minutes)

### Step 1: Create Database Table
1. Go to https://supabase.com/dashboard
2. Open SQL Editor
3. Copy and run the SQL from `SUPABASE-SETUP.md` (Step 1.2)
4. Click "Run"

### Step 2: Install & Run
```bash
npm install
npm run dev
```
Open http://localhost:5000

### Step 3: Deploy to Vercel
```bash
git init
git add .
git commit -m "Supabase leaderboard"
git remote add origin YOUR_GITHUB_URL
git push -u origin main
```

Then on Vercel:
1. Import repository
2. Add environment variables:
   - `VITE_SUPABASE_URL` = `https://myfknlwgwvzpdltvxevi.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `sb_publishable_wZ-feJAbm5MAngEpskKr_w_WZl9GToF`
3. Deploy!

---

## ✅ What's Fixed

All previous bugs + Supabase integration:
- ✅ **Global Leaderboard** - Truly shared across all players
- ✅ **Real-time Updates** - Scores appear instantly  
- ✅ **Admin Controls** - Delete entries, reset board
- ✅ **Title fixed** - Shows "BIODIVERSITY DEFENDER" completely
- ✅ **Score calculated** - Not 0 anymore
- ✅ **Layout fixed** - Victory screen fits properly

---

## 📚 Documentation

- **`SUPABASE-SETUP.md`** - Complete setup instructions
- **`.env`** - Your credentials (already configured!)

---

## 🔐 Admin Password

Default: `biodiversity2024`

Change in `components/Leaderboard.tsx` line 19

---

**Your game with global leaderboard is ready!** 🎉
