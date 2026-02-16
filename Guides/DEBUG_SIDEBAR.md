# 🔍 SIDEBAR DEBUG - Run These Commands

## Step 1: Check Chrome Version

Open a new tab and go to:
```
chrome://version
```

Look for the version number. **Must be 114 or higher** for side panel support.

---

## Step 2: Check Service Worker Console

1. Go to `chrome://extensions`
2. Find "Instant Research Mapper"
3. Click **"Inspect views: service worker"**
4. Keep this console open

---

## Step 3: Test Opening Sidebar

Click extension icon → "Open Research Map"

### What do you see in the console?

**Expected (if working):**
```
📂 Opening sidebar...
✅ Opening sidebar for tab: 123456789
```

**If you see an error, copy it here:**
```
❌ Error opening sidebar: ...
```

---

## Step 4: Check if sidePanel API exists

In the service worker console, run:
```javascript
console.log('sidePanel API:', typeof chrome.sidePanel);
console.log('sidePanel.open:', typeof chrome.sidePanel?.open);
```

**Expected output:**
```
sidePanel API: object
sidePanel.open: function
```

**If you see "undefined":**
- Your Chrome version is too old (need 114+)
- OR the permission isn't working

---

## Step 5: Manual Test

In the service worker console, run:
```javascript
chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
  console.log('Active tab:', tabs[0]);
  
  if (tabs[0] && tabs[0].id) {
    try {
      await chrome.sidePanel.open({ tabId: tabs[0].id });
      console.log('✅ Sidebar opened manually!');
    } catch (error) {
      console.error('❌ Error:', error);
    }
  }
});
```

**What happens?**
- Does sidebar open?
- What error do you see?

---

## Step 6: Check Manifest

Run this in service worker console:
```javascript
fetch(chrome.runtime.getURL('manifest.json'))
  .then(r => r.json())
  .then(manifest => {
    console.log('Permissions:', manifest.permissions);
    console.log('Side panel:', manifest.side_panel);
  });
```

**Expected output:**
```
Permissions: ["contextMenus", "storage", "activeTab", "scripting", "notifications", "sidePanel"]
Side panel: {default_path: "sidebar.html"}
```

---

## 🆘 Alternative: Use Action Popup Instead

If side panel doesn't work, we can convert the sidebar to open as a larger popup.

Would you like me to:
1. Keep debugging the side panel?
2. OR convert to a popup window instead?

---

## 📝 Report Back

Tell me:
1. **Chrome version**: (from chrome://version)
2. **Console output**: When you click "Open Research Map"
3. **Step 4 result**: Does sidePanel API exist?
4. **Step 5 result**: Does manual test work?

Then I can fix it properly!
