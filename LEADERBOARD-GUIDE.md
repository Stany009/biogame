# 🏆 Online Leaderboard Feature

## Overview

Your Biodiversity Defender game now includes a **global online leaderboard** that tracks the fastest completion times across all 5 stages! Players can compete to see who can save the planet the quickest.

---

## ✨ Features

### For Players:
- ✅ **Global Rankings** - Compare times with players worldwide
- ✅ **Automatic Sorting** - Fastest times appear at the top
- ✅ **Persistent Storage** - Scores saved permanently online
- ✅ **View Anytime** - Check leaderboard from main menu or after winning
- ✅ **Top 3 Highlights** - Gold, Silver, Bronze medals for top performers
- ✅ **Submit Score** - Enter your name after completing all 5 stages

### For You (Admin):
- 🔐 **Password Protection** - Only you can access admin controls
- 🗑️ **Delete Individual Entries** - Remove specific scores
- 🔄 **Reset Leaderboard** - Clear all entries and start fresh
- 👁️ **Admin Panel** - Easy-to-use management interface

---

## 🎮 How Players Use It

### Viewing the Leaderboard:
1. **From Main Menu**: Click the "🏆 VIEW LEADERBOARD" button
2. **After Winning**: Click "🏆 SUBMIT TO LEADERBOARD" button

### Submitting a Score:
1. Complete all 5 stages
2. Click "SUBMIT TO LEADERBOARD"
3. Enter your name (up to 20 characters)
4. Click "SUBMIT"
5. Your time is now on the global leaderboard!

### What's Tracked:
- **Total Time** - Time to complete all 5 stages (main ranking metric)
- **Score** - Final game score (displayed but not used for ranking)
- **Hero Class** - Guardian, Scout, or Scientist
- **Timestamp** - When the score was submitted

---

## 🔐 Admin Controls

### Default Admin Password:
```
biodiversity2024
```

**⚠️ IMPORTANT: Change this password before deploying!**

### How to Change the Password:

1. Open `components/Leaderboard.tsx`
2. Find this line (around line 18):
   ```typescript
   const ADMIN_PASSWORD = 'biodiversity2024';
   ```
3. Change it to your secure password:
   ```typescript
   const ADMIN_PASSWORD = 'your-secure-password-here';
   ```
4. Save and rebuild the game

### Accessing Admin Panel:

1. Open the leaderboard
2. Scroll to the bottom
3. Click "Admin Access" (small link at bottom)
4. Enter your admin password
5. Click "Login"

### Admin Features:

**Delete Individual Entry:**
- While logged in as admin, each leaderboard entry has a red "Delete" button
- Click to remove that specific entry
- Confirmation dialog appears before deletion

**Reset Entire Leaderboard:**
- Click "Reset All" button in the admin panel
- Confirmation dialog appears
- All entries are permanently deleted
- Cannot be undone!

**Logout:**
- Click "Logout" button to exit admin mode
- Admin controls disappear

---

## 🔧 Technical Details

### Data Storage:
- Uses persistent cloud storage (Claude Artifacts storage API)
- Data is **shared globally** - all players see the same leaderboard
- Automatically syncs across all game instances
- Limited to top 100 entries (configurable)

### Storage Location:
- Stored in the cloud with key: `leaderboard`
- Shared storage (accessible to all players)
- Persistent (survives browser refresh, device changes)

### Data Structure:
```json
{
  "name": "Player Name",
  "totalTime": 450,
  "score": 12500,
  "heroClass": "Guardian",
  "timestamp": 1707552000000
}
```

### Ranking System:
- **Primary:** Sorted by `totalTime` (lowest first)
- Ties broken by submission timestamp (earlier first)
- Top 100 scores kept, older entries auto-removed

---

## 📝 Customization Options

### Change Maximum Entries:
In `components/Leaderboard.tsx`, find:
```typescript
const MAX_ENTRIES = 100;
```
Change to your desired limit (e.g., 50, 200, etc.)

### Change Admin Password:
```typescript
const ADMIN_PASSWORD = 'biodiversity2024';
```
Replace with a strong password!

### Modify Display:
Edit the leaderboard component to:
- Change colors/styling
- Add more stats
- Modify ranking display
- Customize medals/icons

---

## 🚀 Deployment Notes

### Before Deploying:
1. ✅ **Change admin password** - Don't use default!
2. ✅ **Test leaderboard locally** - Make sure it works
3. ✅ **Test admin controls** - Verify delete/reset functions

### After Deploying:
1. The leaderboard will be **empty** initially
2. First player to complete all stages can submit
3. Leaderboard grows as more players finish
4. You can manage it anytime via admin panel

### Important Security Notes:
- Admin password is stored in client-side code
- For production, consider backend authentication
- Current setup is suitable for casual games
- Don't share admin password with players!

---

## 🎯 Usage Examples

### Scenario 1: First Player
```
1. Player completes all 5 stages in 7m 30s
2. Clicks "SUBMIT TO LEADERBOARD"
3. Enters name "SpeedRunner"
4. Becomes #1 on leaderboard!
```

### Scenario 2: Beating High Score
```
1. Player sees current best time is 7m 30s
2. Plays and completes in 6m 45s
3. Submits score
4. Takes #1 spot, previous #1 moves to #2
```

### Scenario 3: Admin Cleanup
```
1. You notice a suspicious entry
2. Open leaderboard
3. Click "Admin Access"
4. Login with your password
5. Click "Delete" on the entry
6. Entry removed from leaderboard
```

### Scenario 4: Reset for New Season
```
1. Want to start fresh rankings
2. Login to admin panel
3. Click "Reset All"
4. Confirm the reset
5. Leaderboard cleared, ready for new competition!
```

---

## 🐛 Troubleshooting

### Leaderboard shows "Loading..." forever
- Check browser console for errors
- Verify storage API is working
- Try refreshing the page

### Can't submit score
- Make sure you completed all 5 stages
- Check that you entered a valid name
- Try refreshing and submitting again

### Admin login not working
- Verify password is correct (case-sensitive)
- Check `Leaderboard.tsx` for current password
- Clear browser cache and try again

### Scores not appearing
- Check browser console for storage errors
- Ensure game is deployed (storage works after deployment)
- Local development may have storage limitations

### Lost admin password
1. Open `components/Leaderboard.tsx`
2. Find `const ADMIN_PASSWORD = '...'`
3. See your password there
4. Or change it to a new one

---

## 📊 Leaderboard Display

### Main Screen:
```
🏆 GLOBAL LEADERBOARD
Fastest Planet Saviors

🥇 #1  PlayerOne      5:30  (Guardian)
🥈 #2  SpeedMaster    5:45  (Scout)
🥉 #3  EcoWarrior     6:12  (Scientist)
   #4  NatureFan      6:30  (Guardian)
   #5  QuickPlayer    6:45  (Scout)
   ...
```

### Admin View (when logged in):
```
Same as above, but each entry has:
[Delete] button on the right
Plus admin panel at bottom with:
- [Reset All] button
- [Logout] button
```

---

## 💡 Pro Tips

### For Players:
- Practice stages individually to learn enemy patterns
- Choose the hero class that fits your playstyle
- Faster isn't always better - stay alive!
- Check leaderboard for target times

### For You (Admin):
- Monitor leaderboard regularly
- Remove cheating/invalid entries
- Consider seasonal resets (monthly/quarterly)
- Announce top players on social media
- Use leaderboard as engagement tool

### Growing Competition:
- Share your game URL on social media
- Create challenges (beat time X to win Y)
- Feature top players
- Reset periodically for fresh competition
- Add rewards for top 3

---

## 🎉 What Makes This Special

Your leaderboard is:
- ✅ **Truly Online** - Not just local storage
- ✅ **Real-time** - Updates as players submit
- ✅ **Persistent** - Survives refreshes and device changes
- ✅ **Global** - Players worldwide compete
- ✅ **Managed** - You control the data
- ✅ **Professional** - Polished UI with medals

---

## 📞 Need Help?

Common issues and solutions are in the Troubleshooting section above. For code changes, edit `components/Leaderboard.tsx`.

---

**Your game now has a competitive edge that keeps players coming back! 🏆**
