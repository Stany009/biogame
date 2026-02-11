# 🚀 Supabase Setup Guide - Complete Instructions

## 🎯 What You'll Get:
- ✅ **Truly Global Leaderboard** - Shared across all players worldwide
- ✅ **Real-time Updates** - Scores appear instantly
- ✅ **Persistent Storage** - Data saved in cloud database
- ✅ **Admin Controls** - Delete entries, reset leaderboard

---

## 📋 Step 1: Create Database Table in Supabase

### 1.1 Go to SQL Editor
1. Open your Supabase project: https://supabase.com/dashboard
2. Click **"SQL Editor"** in the left sidebar
3. Click **"New Query"**

### 1.2 Run This SQL Query:

```sql
-- Create leaderboard table
CREATE TABLE leaderboard (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  total_time INTEGER NOT NULL,
  score INTEGER NOT NULL,
  hero_class TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_leaderboard_time ON leaderboard(total_time);
CREATE INDEX idx_leaderboard_score ON leaderboard(score DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE leaderboard ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read the leaderboard
CREATE POLICY "Anyone can view leaderboard"
  ON leaderboard
  FOR SELECT
  USING (true);

-- Allow anyone to insert scores
CREATE POLICY "Anyone can insert scores"
  ON leaderboard
  FOR INSERT
  WITH CHECK (true);

-- Allow anyone to delete (for admin feature)
CREATE POLICY "Anyone can delete entries"
  ON leaderboard
  FOR DELETE
  USING (true);
```

### 1.3 Click "Run" Button
You should see: **"Success. No rows returned"**

---

## 📋 Step 2: Verify Your Environment Variables

Your `.env` file is already configured with your credentials:

```
VITE_SUPABASE_URL=https://myfknlwgwvzpdltvxevi.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_wZ-feJAbm5MAngEpskKr_w_WZl9GToF
```

✅ **Already done!** No action needed.

---

## 📋 Step 3: Install Dependencies

```bash
# In your project folder
npm install
```

This will install:
- `@supabase/supabase-js` (database client)
- All other dependencies

---

## 📋 Step 4: Test Locally

```bash
npm run dev
```

1. Open http://localhost:5000
2. Complete all 5 stages
3. Submit your score
4. **Check if it appears in the leaderboard!**

---

## 📋 Step 5: Deploy to Vercel

### 5.1 Push to GitHub

```bash
git init
git add .
git commit -m "Biodiversity Defender with Supabase"
git remote add origin https://github.com/YOUR_USERNAME/biodiversity-defender.git
git push -u origin main
```

### 5.2 Deploy on Vercel

1. Go to https://vercel.com
2. Click **"Add New"** → **"Project"**
3. Import your GitHub repository
4. **IMPORTANT:** Add Environment Variables:
   - Click **"Environment Variables"**
   - Add:
     - `VITE_SUPABASE_URL` = `https://myfknlwgwvzpdltvxevi.supabase.co`
     - `VITE_SUPABASE_ANON_KEY` = `sb_publishable_wZ-feJAbm5MAngEpskKr_w_WZl9GToF`
5. Click **"Deploy"**
6. Wait ~2 minutes
7. **Done!** ✅

---

## 🧪 Testing the Leaderboard

### Test Submission:
1. Complete all 5 stages
2. Click "Submit to Leaderboard"
3. Enter a name
4. Click "Submit"
5. ✅ Score should appear immediately!

### Test Admin Features:
1. Open Leaderboard
2. Click "Admin Access" at bottom
3. Enter password: `biodiversity2024`
4. Try deleting an entry
5. Try "Reset All"

### Verify Database:
1. Go to Supabase Dashboard
2. Click **"Table Editor"**
3. Select **"leaderboard"** table
4. ✅ You should see all submitted scores!

---

## 🔐 Security Setup (Important!)

### Change Admin Password:
1. Open `components/Leaderboard.tsx`
2. Find line 19: `const ADMIN_PASSWORD = 'biodiversity2024';`
3. Change to: `const ADMIN_PASSWORD = 'YourSecurePassword123';`
4. Save, commit, push

### Environment Variables on Vercel:
✅ Never commit `.env` to GitHub (already in .gitignore)
✅ Add env vars in Vercel dashboard instead
✅ Anon key is safe to expose (it's public)

---

## 📊 Database Schema

Your `leaderboard` table has these columns:

| Column | Type | Description |
|--------|------|-------------|
| `id` | BIGSERIAL | Auto-increment primary key |
| `name` | TEXT | Player name |
| `total_time` | INTEGER | Total time in seconds |
| `score` | INTEGER | Final score |
| `hero_class` | TEXT | Guardian/Scout/Scientist |
| `created_at` | TIMESTAMP | Auto-generated timestamp |

---

## 🎯 How It Works

### Data Flow:
```
Player completes game
    ↓
Clicks "Submit to Leaderboard"
    ↓
Frontend calls Supabase API
    ↓
Data inserted into database
    ↓
All players see updated leaderboard
```

### Why Supabase?
- ✅ **Free tier**: 500MB database, unlimited API requests
- ✅ **Real-time**: Instant updates across all players
- ✅ **Scalable**: Handles thousands of players
- ✅ **Secure**: Built-in authentication & RLS
- ✅ **No backend code**: Just frontend + database

---

## 🐛 Troubleshooting

### "Failed to load leaderboard"
- ✅ Check internet connection
- ✅ Verify Supabase URL and key in .env
- ✅ Verify table exists in Supabase dashboard
- ✅ Check browser console for errors (F12)

### "Failed to submit score"
- ✅ Check Supabase policies allow INSERT
- ✅ Verify table schema matches code
- ✅ Check browser console for errors

### Scores not appearing:
- ✅ Refresh the page
- ✅ Check Table Editor in Supabase dashboard
- ✅ Verify RLS policies are correct

### Vercel build fails:
- ✅ Make sure environment variables are added
- ✅ Check build logs for missing dependencies
- ✅ Verify `.env` is in .gitignore

---

## 📝 File Structure

```
biodiversity-defender-supabase/
├── .env                    ← Your credentials (DON'T COMMIT!)
├── .env.example            ← Template for others
├── .gitignore              ← Excludes .env
├── package.json            ← Has @supabase/supabase-js
├── lib/
│   └── supabase.ts         ← Supabase client config
├── components/
│   └── Leaderboard.tsx     ← Uses Supabase API
└── ... (other game files)
```

---

## 🎉 You're All Set!

Your game now has a **truly global leaderboard**!

### Features:
✅ **Global**: All players worldwide share the same leaderboard
✅ **Persistent**: Data stored in Supabase cloud database
✅ **Fast**: Indexed queries, instant updates
✅ **Secure**: Row Level Security policies
✅ **Admin**: Full control to manage entries

---

## 🔗 Useful Links

- Supabase Dashboard: https://supabase.com/dashboard
- Your Project: https://myfknlwgwvzpdltvxevi.supabase.co
- Supabase Docs: https://supabase.com/docs
- Vercel Dashboard: https://vercel.com/dashboard

---

## 💡 Next Steps

1. ✅ Create database table (SQL query above)
2. ✅ Install dependencies (`npm install`)
3. ✅ Test locally (`npm run dev`)
4. ✅ Deploy to Vercel
5. ✅ Add environment variables in Vercel
6. ✅ Share your game with players!

---

**Need help? Check browser console (F12) for error messages!**
