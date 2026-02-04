# Admin Setup Guide

## Quick Setup (For Development/Testing)

If you're having trouble accessing the admin page, you can manually set yourself as admin using one of these methods:

### Method 1: Browser Console (Easiest - Development Only)

1. Log in to your account (regular login)
2. Open browser console (F12)
3. You should see a green message: "🔧 Admin Helper Available"
4. Run this command:

```javascript
window.setCurrentUserAsAdmin()
```

This will automatically set your current user as admin. Then refresh the page and navigate to `/admin/dashboard`.

**Note:** This only works in development mode. In production, use Method 2 or 3.

### Method 2: Using Firestore Console

1. Go to Firebase Console → Firestore Database
2. Navigate to `userRoles` collection
3. Create a new document with ID = your user ID (from Firebase Auth)
4. Add these fields:
   - `userId`: (your user ID)
   - `role`: `admin`
   - `createdAt`: (current timestamp)

### Method 3: Update Firestore Rules (For Development)

If you want to allow admin creation without codes during development, temporarily update your Firestore rules:

```javascript
// In firestore.rules, modify the userRoles create rule:
allow create: if isOwner(userId) &&
               !exists(/databases/$(database)/documents/userRoles/$(userId)) &&
               request.resource.data.keys().hasOnly(['userId', 'role', 'createdAt', 'codeHash']) &&
               request.resource.data.userId == request.auth.uid &&
               (
                 request.resource.data.role == 'citizen' ||
                 request.resource.data.role == 'admin' // Allow admin creation
               );
```

**⚠️ Warning:** Only do this in development. Remove this in production!

## Production Setup

For production, you need to:

1. **Create Admin Codes Collection:**
   - In Firestore, create a collection called `adminCodes`
   - Create documents with IDs that are SHA-256 hashes of your admin codes
   - Example: If your admin code is "my-secret-code-123", hash it and create a document with that hash as the ID

2. **Use Bootstrap Admin Email:**
   - Update `firestore.rules` line 27 with your admin email
   - Deploy the rules
   - Log in with that email and you'll automatically get admin access

## Troubleshooting

### "Access denied" error
- Check that your `userRoles` document exists with `role: "admin"`
- Check browser console for detailed error messages
- Verify you're logged in with the correct account

### "Failed to set admin role" error
- This usually means Firestore security rules are blocking the operation
- Use Method 1 or 2 above to manually set the role
- Or temporarily relax the rules for development

### Still can't access?
1. Check browser console for errors
2. Verify your user ID matches the document ID in `userRoles`
3. Try logging out and back in
4. Clear browser cache and try again

## Testing Admin Access

After setting yourself as admin:
1. Go to `/admin/login`
2. Log in (you don't need the admin code if you're already admin)
3. You should be redirected to `/admin/dashboard`

