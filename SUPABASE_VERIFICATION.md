# Supabase: Send Verification Email

To send a verification message when users sign up, configure Supabase Auth as follows.

---

## 1. Enable Email Confirmation

1. Supabase Dashboard → **Authentication** → **Providers**
2. Open **Email**
3. Turn on **Confirm email**
4. (Optional) Enable **Secure email change**

---

## 2. Configure Email Templates

1. Go to **Authentication** → **Email Templates**
2. Edit **Confirm signup**:
   - Subject: e.g. `Confirm your International Hub account`
   - Body: Supabase inserts `{{ .ConfirmationURL }}` — the user clicks this to verify

Example body:
```
Click the link below to verify your account:
{{ .ConfirmationURL }}

If you didn't sign up, you can ignore this email.
```

3. Click **Save**

---

## 3. Set Site URL (required)

1. **Authentication** → **URL Configuration**
2. **Site URL**: your site URL, e.g. `https://yoursite.com` or `http://localhost:5500` for local
3. **Redirect URLs**: add allowed redirect URLs, e.g.:
   - `https://yoursite.com/feed.html`
   - `http://localhost:5500/feed.html`

This controls where users go after email confirmation.

---

## 4. Google Sign-In (optional)

1. **Authentication** → **Providers** → **Google**
2. Enable Google
3. Add Google OAuth Client ID and Secret from [Google Cloud Console](https://console.cloud.google.com/)

---

## 5. Handle Auth State in Your App

Listen for auth changes and redirect after verification:

```javascript
supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'SIGNED_IN' && session) {
    if (session.user.email_confirmed_at) {
      window.location.href = 'feed.html';
    } else {
      // Show: "Check your email to verify"
    }
  }
});
```

---

## Summary

| Step | Location |
|------|----------|
| Enable email confirmation | Auth → Providers → Email |
| Customize verification email | Auth → Email Templates → Confirm signup |
| Set redirect URLs | Auth → URL Configuration |
| Add Supabase keys | `supabase-config.js` |
