# 🗺️ Research Map Testing Guide

## Quick Test Steps

### Step 1: Reload Extension
1. On `chrome://extensions` (just opened for you)
2. Find "Instant Research Mapper"
3. Click **🔄 RELOAD**

### Step 2: Verify You Have Nodes
In the service worker console, run:
```javascript
chrome.storage.local.get('researchNodes', (data) => {
  console.log('Nodes:', data.researchNodes);
  console.log('Count:', (data.researchNodes || []).length);
});
```

You should see the nodes you captured earlier.

### Step 3: Test Opening Sidebar

**Method 1: From Popup**
1. Click extension icon
2. Click **"Open Research Map"** button
3. Sidebar should open on the right side

**Method 2: Right-click Extension Icon**
1. Right-click the extension icon in toolbar
2. Select "Open side panel"
3. Sidebar should open

### Step 4: What You Should See in Sidebar

```
Research Map
━━━━━━━━━━━━━━━━━━━━━━

[Search box]
[Domain filter dropdown]

Knowledge Nodes
━━━━━━━━━━━━━━━━━━━━━━

┌─────────────────────────┐
│ Quantum entanglement is │
│ physics                 │
│ Summary text here...    │
│ Sub-concepts: ...       │
│ Related: ...            │
└─────────────────────────┘

┌─────────────────────────┐
│ Another concept...      │
│ ...                     │
└─────────────────────────┘

Weak Nodes
━━━━━━━━━━━━━━━━━━━━━━

[Nodes you got wrong in quiz]
```

---

## 🐛 If Sidebar Doesn't Open

### Check 1: Chrome Version
```bash
# Open chrome://version
# Look for version number
# Must be 114 or higher
```

### Check 2: Console Errors
1. Open service worker console
2. Look for errors when clicking "Open Research Map"
3. Should see:
```
📂 Opening sidebar...
✅ Opening sidebar for tab: [number]
```

### Check 3: Try Alternative Method
If popup button doesn't work:
1. Right-click extension icon
2. Click "Open side panel"
3. This uses Chrome's native method

### Check 4: Verify Manifest
The manifest should have:
```json
"side_panel": {
  "default_path": "sidebar.html"
}
```

---

## 🧪 Test Sidebar Features

Once sidebar is open, test:

### 1. Search
- Type in search box
- Should filter nodes by keyword

### 2. Domain Filter
- Select a domain (e.g., "Physics")
- Should show only nodes from that domain

### 3. View Nodes
- Should see all your captured nodes
- Each showing:
  - Main concept (title)
  - Domain label
  - Summary
  - Sub-concepts
  - Related concepts

### 4. Weak Nodes Section
- Should show nodes you got wrong in quiz
- Orange/yellow background
- Separate section at bottom

---

## 📊 Expected Behavior

### When Sidebar Opens:
```
Service Worker Console:
📂 Opening sidebar...
✅ Opening sidebar for tab: 123456789
```

### Sidebar Content:
- ✅ Shows all captured nodes
- ✅ Search works
- ✅ Filter works
- ✅ Scrollable if many nodes
- ✅ Weak nodes in separate section

---

## 🔧 Quick Fixes

### Fix 1: If "No active tab found"
```javascript
// In service worker console:
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  console.log('Active tabs:', tabs);
});
```

Should show at least one tab.

### Fix 2: If sidebar API not available
```javascript
// Check if API exists:
console.log('SidePanel API:', typeof chrome.sidePanel);
```

Should show "object", not "undefined".

### Fix 3: Force open sidebar
```javascript
// In service worker console:
chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
  if (tabs[0]) {
    await chrome.sidePanel.open({ tabId: tabs[0].id });
    console.log('✅ Sidebar opened!');
  }
});
```

---

## ✅ Success Checklist

- [ ] Extension reloaded
- [ ] Have nodes in storage
- [ ] Clicked "Open Research Map"
- [ ] Sidebar opened on right side
- [ ] Can see all nodes
- [ ] Search works
- [ ] Filter works
- [ ] Weak nodes section visible

---

## 💡 Pro Tips

1. **Sidebar stays open** - Once opened, it stays until you close it
2. **Per-tab** - Each tab can have its own sidebar
3. **Refresh** - If nodes don't update, close and reopen sidebar
4. **Resize** - You can resize the sidebar by dragging

---

## 🆘 Still Not Working?

Tell me:
1. What happens when you click "Open Research Map"?
2. Any errors in service worker console?
3. Chrome version? (check chrome://version)
4. Can you right-click icon → "Open side panel"?

---

**Try it now and let me know what happens!** 🗺️
