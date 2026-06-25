# 🔐 Admin Quick Reference Card

## Default Credentials
```
Admin Password: biodiversity2024
```
⚠️ **CHANGE THIS BEFORE DEPLOYING!**

---

## How to Change Admin Password

1. Open: `components/Leaderboard.tsx`
2. Find line 18: `const ADMIN_PASSWORD = 'biodiversity2024';`
3. Change to: `const ADMIN_PASSWORD = 'YourSecurePassword123';`
4. Save and rebuild: `npm run build`

---

## How to Access Admin Panel

1. Open the game
2. Click **"🏆 VIEW LEADERBOARD"** (main menu)
3. Scroll to bottom
4. Click **"Admin Access"**
5. Enter password
6. Click **"Login"**

---

## Admin Actions

### Delete Single Entry
- Click **"Delete"** button next to any entry
- Confirm deletion
- Entry removed immediately

### Reset All Scores
- Click **"Reset All"** in admin panel
- Confirm reset
- All entries permanently deleted

### Logout
- Click **"Logout"** button
- Admin controls disappear

---

## Important Notes

✅ Password is stored in client-side code  
✅ Use a strong password  
✅ Don't share password with players  
✅ Resetting leaderboard cannot be undone  
✅ Admin panel only visible when logged in  

---

## File to Edit
```
components/Leaderboard.tsx
Line 18: const ADMIN_PASSWORD = '...';
```

---

## Quick Commands

```bash
# Change password, then rebuild
npm run build

# Deploy updated version
# (Use your deployment method from START-HERE.md)
```

---

**Keep this card safe - it has your admin info!** 🔒
