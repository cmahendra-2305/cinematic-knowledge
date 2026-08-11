# 🎬 Google Sheets ↔ MongoDB Sync — Setup Guide

## Overview

This integration lets you **view and edit** your Cinematic Knowledge MongoDB data directly in Google Sheets using a custom sync menu.

| Sheet Tab | Pull ✅ | Push ✅ | Notes |
|---|---|---|---|
| 📹 Videos | ✅ | ✅ | Edit any field and push back |
| 🤝 Collaborations | ✅ | ✅ (Status only) | Update deal status from Sheets |
| 📬 Contacts | ✅ | ❌ Read-only | Form submissions, view only |

---

## Step 1 — Add `SHEETS_SYNC_KEY` to Your `.env`

Open your `.env` file (in the project root) and add:

```env
SHEETS_SYNC_KEY=my_super_secret_key_2026
```

> **Tip:** Generate a strong random key with PowerShell:
> ```powershell
> -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})
> ```

---

## Step 2 — Expose Your Local Server (Skip if Deployed)

If your server runs on `localhost`, Google Sheets can't reach it directly. Use **ngrok** to create a public tunnel:

### Install ngrok
1. Go to [https://ngrok.com/download](https://ngrok.com/download) and download the Windows version
2. Sign up for a free account at [https://dashboard.ngrok.com](https://dashboard.ngrok.com)
3. Get your auth token from the dashboard and run:
   ```powershell
   ngrok config add-authtoken YOUR_TOKEN_HERE
   ```

### Start the tunnel (run this every time you want to sync)
```powershell
ngrok http 5000
```

You'll see output like:
```
Forwarding  https://abc123xyz.ngrok-free.app -> http://localhost:5000
```

Copy that `https://abc123xyz.ngrok-free.app` URL — you'll use it in Step 4.

> **Note:** The ngrok URL changes every time you restart ngrok (on free plan). Update `SERVER_URL` in the Apps Script when it changes.

---

## Step 3 — Create a New Google Sheet

1. Go to [https://sheets.google.com](https://sheets.google.com)
2. Click **+ Blank** to create a new spreadsheet
3. Rename it: **"Cinematic Knowledge — Data Manager"**

---

## Step 4 — Add the Apps Script

1. In your Google Sheet, click **Extensions → Apps Script**
2. Delete all existing code in `Code.gs`
3. Open the file: [`google-sheets/CinematicSync.gs`](../google-sheets/CinematicSync.gs)
4. Copy the entire contents and paste into the Apps Script editor
5. **Edit the top two lines:**

```javascript
var SERVER_URL = 'https://abc123xyz.ngrok-free.app'; // ← Your ngrok or live URL
var SHEETS_SYNC_KEY = 'my_super_secret_key_2026';    // ← Must match your .env
```

6. Click **💾 Save** (Ctrl+S)

---

## Step 5 — Authorize the Script

1. Click **Run → Run function → onOpen** (or just reload the Sheet)
2. Click **Review permissions** → Choose your Google account
3. Click **Advanced → Go to Cinematic Knowledge (unsafe)** → **Allow**

> This is safe — it's your own script accessing your own server.

---

## Step 6 — Test the Sync

1. Make sure your server is running (`npm run dev`) and ngrok is active
2. Reload the Google Sheet — you'll see **🎬 Cinematic Sync** in the menu bar
3. Click **🎬 Cinematic Sync → ⬇️ Pull from MongoDB**
4. Wait a few seconds — three tabs will be created with your real data!

---

## Using the Sync

### Pull (MongoDB → Sheets)
Click **🎬 Cinematic Sync → ⬇️ Pull from MongoDB**
- Overwrites the Sheet tabs with the latest MongoDB data
- Do this first before editing

### Push Videos (Sheets → MongoDB)
1. Edit any row in the **📹 Videos** tab
2. Click **🎬 Cinematic Sync → ⬆️ Push Videos → MongoDB**
3. Confirm the prompt — changes are saved to MongoDB instantly

### Push Collaboration Status
1. Change the **Status** column in the **🤝 Collaborations** tab
   - Valid values: `New`, `Contacted`, `Negotiating`, `Accepted`, `Completed`, `Rejected`
2. Click **🎬 Cinematic Sync → ⬆️ Push Collaborations → MongoDB**

---

## Troubleshooting

| Problem | Solution |
|---|---|
| `❌ Connection Error` | Check that `npm run dev` is running AND ngrok is active |
| `401 Unauthorized` | `SHEETS_SYNC_KEY` in `.env` doesn't match the one in the script |
| `500 Server Error` | Check your terminal for the error message |
| ngrok URL changed | Update `SERVER_URL` in the Apps Script and save |
| Sheet tabs not appearing | Run Pull first — tabs are auto-created on first pull |

---

## If Your Server Is Already Deployed Online

If your server is on Render, Railway, Heroku, or a VPS — skip ngrok entirely.

Just set:
```javascript
var SERVER_URL = 'https://your-app.onrender.com'; // your live URL
```

And make sure `SHEETS_SYNC_KEY` is set in your deployment's environment variables too.

---

## API Endpoints (Reference)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/sheets/sync` | `x-sheets-key` header | Pull all data |
| `POST` | `/api/sheets/videos` | `x-sheets-key` header | Push video edits |
| `POST` | `/api/sheets/collaborations` | `x-sheets-key` header | Push collaboration status |
