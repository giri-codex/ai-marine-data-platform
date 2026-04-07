# Admin Dashboard - Header Features Guide

## 🌓 Theme Toggle (Moon/Sun Icon)

### Functionality
- **Click the moon/sun icon** in the top-right to toggle between dark and light modes
- Theme preference is **automatically saved** to localStorage
- Works across all pages with persistence

### Implementation
- Uses `next-themes` library
- Automatic class-based theme switching
- Stored key: `oceanus-theme`
- Default theme: `dark`

### Code Location
- [src/App.tsx](src/App.tsx) - Theme provider wrapper
- [src/components/admin/AdminHeader.jsx](src/components/admin/AdminHeader.jsx) - Theme toggle button

---

## 🔔 Notifications (Bell Icon)

### Features
1. **Notification Badge** - Red dot appears when there are unread notifications
2. **Dropdown Menu** - Click bell icon to see all notifications
3. **Unread Counter** - Shows count of new/unread notifications
4. **Notification Details**
   - Title
   - Message
   - Timestamp (formatted: "Just now", "15m ago", "2h ago", etc.)
   - Read/Unread indicator

### Default Notifications
The system comes with 3 sample notifications:
```
1. New Dataset Uploaded (15 minutes ago, UNREAD)
2. Prediction Complete (45 minutes ago, UNREAD)
3. Data Approval Pending (2 hours ago, READ)
```

### Notification Actions
- **Click notification** - Mark as read
- **Mark all read button** - Mark all notifications as read
- **Clear button** - Remove all notifications

### Implementation Details
- Notifications stored in component state (`useState`)
- Toast notifications on action completion
- Responsive dropdown menu
- Timestamp formatting with automatic relative times

### Real-Time Integration (When Backend Ready)
To connect real notifications from your backend:

```javascript
// Add this in AdminHeader.jsx useEffect
useEffect(() => {
  const socket = io(import.meta.env.VITE_API_URL);
  
  socket.on('new-notification', (notification) => {
    setNotifications(prev => [notification, ...prev]);
    toast.info(notification.title);
  });

  return () => socket.off('new-notification');
}, []);
```

### Code Location
- [src/components/admin/AdminHeader.jsx](src/components/admin/AdminHeader.jsx) - Full notifications dropdown

---

## 👤 User Menu (Admin Avatar - AU)

### Features
1. **Admin Avatar Display** - Shows "AU" (Admin User initials)
2. **Dropdown Menu** - Click avatar to open user menu
3. **Email Display** - Shows admin email (admin@oceanus.dev)
4. **Logout Button** - One-click logout with confirmation

### Logout Functionality
When you click the **Logout** button:
1. Token removed from localStorage
2. User data cleared from localStorage
3. Success notification displayed
4. Automatically redirected to login page (`/`)

### Implementation Details
```javascript
const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  toast.success("Logged out successfully");
  navigate("/");
};
```

### Code Location
- [src/components/admin/AdminHeader.jsx](src/components/admin/AdminHeader.jsx) - User dropdown menu

---

## 📋 Usage Examples

### Example 1: Switching Theme
```
1. User clicks the moon icon (in dark mode)
2. Page switches to light theme immediately
3. Sun icon appears instead of moon
4. Theme preference saved to localStorage
5. Next visit will use the saved theme
```

### Example 2: Viewing Notifications
```
1. User sees red dot on bell icon
2. Clicks bell icon to open dropdown
3. Sees "3 new" badge and list of notifications
4. Clicks on unread notification to mark as read
5. Clicks "Mark all read" to clear unread indicator
```

### Example 3: Logging Out
```
1. User clicks avatar (AU)
2. Dropdown appears with email and logout button
3. Clicks "Logout"
4. Success message appears
5. Automatically redirected to login page
6. Token and user data cleared from browser
```

---

## 🔗 Integration with Backend

### To Enable Real Notifications

Update `backend/routes/admin.js`:
```javascript
// Send notification to admin when dataset is uploaded
router.post('/notify-admin', (req, res) => {
  const io = req.app.get('io');
  io.to('admin').emit('new-notification', {
    id: Date.now(),
    title: 'New Dataset',
    message: req.body.message,
    timestamp: new Date(),
    read: false
  });
});
```

Subscribe in AdminHeader:
```javascript
useEffect(() => {
  const socket = io(API_URL);
  socket.on('admin-notifications', (notification) => {
    setNotifications(prev => [notification, ...prev]);
  });
}, []);
```

---

## 💾 LocalStorage Keys Used

| Key | Purpose | Example |
|-----|---------|---------|
| `oceanus-theme` | Stores theme preference | `"dark"` or `"light"` |
| `token` | JWT authentication token | `"eyJhbGc..."` |
| `user` | User profile data | `{"id": "123", "role": "admin"}` |

---

## 🎨 Styling

All buttons use the existing design system:
- **Rounded full** - 10px border radius
- **Secondary background** - Uses CSS var `--secondary`
- **Hover state** - Increased opacity with `hover:bg-secondary/80`
- **Transition** - Smooth 300ms color transition

---

## 🐛 Testing Checklist

- [ ] Click moon icon - Theme should toggle
- [ ] Refresh page - Theme preference should persist
- [ ] Click bell icon - Notification dropdown should open
- [ ] Click notification - Should mark as read (no dot)
- [ ] Click "Mark all read" - All notifications marked
- [ ] Click "Clear" - All notifications removed
- [ ] Click avatar (AU) - User menu should open
- [ ] Click "Logout" - Should redirect to login page
- [ ] Check localStorage - Token should be removed after logout

---

## 📝 Future Enhancements

1. **Real-time notifications** - Connect to Socket.io events
2. **Notification history** - Save notifications to MongoDB
3. **Notification categories** - Filter by type (data, alerts, system)
4. **Sound alerts** - Play sound for critical notifications
5. **Email notifications** - Send email for important events
6. **Notification preferences** - User-configurable notification settings
7. **Dark mode detection** - Auto-detect system preference

---

## ✅ Features Implemented

✓ Theme toggle (Light/Dark mode)
✓ Theme persistence
✓ Notification dropdown
✓ Unread badge indicator
✓ Notification actions (mark read, clear)
✓ User menu
✓ Logout functionality
✓ Toast notifications
✓ Responsive design
✓ Smooth transitions & animations
