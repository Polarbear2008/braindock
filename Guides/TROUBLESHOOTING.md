# ✅ Extension Troubleshooting Checklist

## 🔍 Step-by-Step Debugging

Follow these steps **in order** to identify and fix the issue:

---

### Step 1: Reload the Extension

1. Open `chrome://extensions` in Chrome
2. Find "Instant Research Mapper & Smart Quiz Recall"
3. Click the **🔄 Reload** button
4. ✅ Check: Does it reload without errors?

**If you see errors:**
- Read the error message carefully
- Common error: "Manifest file is missing or unreadable" → Check manifest.json syntax
- Common error: "Could not load background script" → Check background.js for syntax errors

---

### Step 2: Check Service Worker Console

1. On `chrome://extensions` page
2. Find your extension
3. Click **"Inspect views: service worker"** (blue link)
4. DevTools opens → Go to **Console** tab
5. ✅ Check: Are there any red error messages?

**What to look for:**
- ✅ **Good**: "Service worker registered" or no errors
- ❌ **Bad**: Import errors, syntax errors, permission errors

**Common errors:**
```
Failed to load module script
→ Fix: Check file paths in imports

Uncaught SyntaxError
→ Fix: Check JavaScript syntax

Cannot read property 'create' of undefined
→ Fix: Check permissions in manifest.json
```

---

### Step 3: Open Test Page

1. Open the test page: `file:///Users/samandar/Documents/instant-research-mapper-extension/test-page.html`
2. Or open any website like Wikipedia
3. Open DevTools (F12 or Cmd+Option+I)
4. Go to **Console** tab
5. ✅ Check: Do you see "Content script received message" logs?

**If NO logs appear:**
- Content script not injected
- Reload the extension (Step 1)
- **Hard refresh** the page (Cmd+Shift+R or Ctrl+Shift+R)

---

### Step 4: Test Context Menu

1. On the test page, **highlight some text**
2. **Right-click** on the highlighted text
3. ✅ Check: Do you see "Add to Research Map" in the menu?

**If NO:**
- Go back to service worker console (Step 2)
- Look for context menu creation errors
- The menu is created on extension install
- Try: Remove and re-add the extension

**If YES:**
- Click "Add to Research Map"
- Continue to Step 5

---

### Step 5: Check Console Logs

After clicking "Add to Research Map", check **both** consoles:

#### A. Service Worker Console
Should show:
```
Context menu clicked, sending GET_SELECTION to tab: [number]
Background received message: SELECTION_CAPTURED
SELECTION_CAPTURED: {textLength: X, sourceUrl: "..."}
Generating knowledge node...
Node generated: {id: "...", mainConcept: "...", ...}
Node saved successfully
```

#### B. Webpage Console
Should show:
```
Content script received message: GET_SELECTION
GET_SELECTION - returning: {textLength: X, url: "..."}
```

**If you see these logs:**
- ✅ Everything is working!
- You should see a notification
- Continue to Step 6

**If you DON'T see these logs:**
- See "Common Issues" section below

---

### Step 6: Verify Storage

1. In service worker console, type:
```javascript
chrome.storage.local.get('researchNodes', (data) => {
  console.log('Stored nodes:', data.researchNodes);
});
```

2. Press Enter
3. ✅ Check: Do you see an array with your captured nodes?

**Expected output:**
```javascript
Stored nodes: [{
  id: "node-1234567890-abc123",
  mainConcept: "Quantum entanglement is",
  subConcepts: ["phenomenon", "particles", ...],
  domain: "physics",
  summary: "...",
  sourceUrl: "...",
  timestamp: 1234567890,
  originalText: "...",
  weak: false,
  relatedTo: []
}]
```

**If empty array `[]`:**
- Nodes aren't being saved
- Check Step 5 logs for errors

---

### Step 7: Test Quiz Generation

1. Click the extension icon in Chrome toolbar
2. Click **"Generate Quiz"** button
3. ✅ Check: Do quiz questions appear?

**If NO questions:**
- Make sure you have at least 1 captured node (Step 6)
- Check popup console for errors:
  - Right-click in popup → Inspect
  - Check Console tab

**If YES:**
- ✅ Quiz is working!
- Try answering questions

---

### Step 8: Test Sidebar

1. Click the extension icon
2. Click **"Open Research Map"** button
3. ✅ Check: Does the sidebar open with your nodes?

**If sidebar doesn't open:**
- Chrome version must be 114+
- Check `chrome://version`
- Try: Right-click extension icon → "Open side panel"

**If sidebar is empty:**
- Check Step 6 (storage)
- Check sidebar console for errors

---

## 🐛 Common Issues & Solutions

### Issue 1: "Could not establish connection"

**Symptoms:** Error in service worker console when clicking context menu

**Cause:** Content script not injected

**Fix:**
1. Reload extension
2. **Hard refresh** webpage (Cmd+Shift+R)
3. Try on a different website
4. Check if content script is blocked (some sites block extensions)

---

### Issue 2: Context menu not appearing

**Symptoms:** Right-click doesn't show "Add to Research Map"

**Cause:** Context menu not created

**Fix:**
1. Check service worker console for errors
2. Reload extension
3. If still not working, try this in service worker console:
```javascript
chrome.contextMenus.create({
  id: 'test-menu',
  title: 'Test Menu',
  contexts: ['selection']
});
```
If this errors, there's a permission issue.

---

### Issue 3: Notification not showing

**Symptoms:** No toast notification after capturing

**Cause:** Notifications permission missing or blocked

**Fix:**
1. Check manifest.json has `"notifications"` permission
2. Check Chrome notification settings
3. Try manually:
```javascript
chrome.notifications.create({
  type: 'basic',
  iconUrl: 'icons/icon48.png',
  title: 'Test',
  message: 'Testing notifications',
  silent: true
});
```

---

### Issue 4: Nodes not saving

**Symptoms:** Storage is empty after capturing

**Cause:** Storage permission or async issue

**Fix:**
1. Check manifest.json has `"storage"` permission
2. Check service worker console for errors in `addNode` function
3. Try manually saving:
```javascript
chrome.storage.local.set({
  researchNodes: [{
    id: 'test-123',
    mainConcept: 'Test',
    domain: 'general',
    summary: 'Test node',
    timestamp: Date.now()
  }]
}, () => console.log('Saved!'));
```

---

### Issue 5: Quiz not generating

**Symptoms:** "No knowledge nodes yet" message

**Cause:** No nodes in storage OR quiz.js import error

**Fix:**
1. Verify storage has nodes (Step 6)
2. Check popup console for import errors
3. Try manually in popup console:
```javascript
chrome.runtime.sendMessage({type: 'GET_ALL_NODES'}, (response) => {
  console.log('Nodes:', response);
});
```

---

## 🔧 Manual Tests

### Test 1: Manual Node Creation

In service worker console:
```javascript
// Create test node
const testNode = {
  id: `node-${Date.now()}-test`,
  mainConcept: 'Test Concept',
  subConcepts: ['test', 'debug'],
  domain: 'general',
  summary: 'This is a test node for debugging',
  sourceUrl: 'https://test.com',
  timestamp: Date.now(),
  originalText: 'Test text for debugging',
  weak: false,
  relatedTo: []
};

// Save it
chrome.storage.local.get('researchNodes', (data) => {
  const nodes = data.researchNodes || [];
  nodes.push(testNode);
  chrome.storage.local.set({researchNodes: nodes}, () => {
    console.log('Test node added! Total nodes:', nodes.length);
  });
});
```

### Test 2: Clear Storage

If you want to start fresh:
```javascript
chrome.storage.local.clear(() => {
  console.log('Storage cleared!');
});
```

### Test 3: View All Storage

```javascript
chrome.storage.local.get(null, (data) => {
  console.log('All storage:', data);
});
```

---

## 📋 Quick Checklist

Before asking for help, verify:

- [ ] Extension loaded without errors on `chrome://extensions`
- [ ] Service worker console shows no red errors
- [ ] Content script logs appear on webpage console
- [ ] Context menu appears when text is highlighted
- [ ] Clicking context menu triggers console logs
- [ ] Storage contains nodes after capturing
- [ ] Quiz generates from stored nodes
- [ ] Sidebar opens and shows nodes

---

## 🆘 Still Not Working?

If you've tried everything above:

1. **Collect information:**
   - Chrome version: `chrome://version`
   - OS: Mac/Windows/Linux
   - All error messages from consoles
   - Screenshots of the issue

2. **Try nuclear option:**
   - Remove extension completely
   - Close all Chrome windows
   - Restart computer
   - Reload extension
   - Test on fresh tab

3. **Check file integrity:**
   ```bash
   cd /Users/samandar/Documents/instant-research-mapper-extension/extension
   ls -la
   ```
   
   Should show:
   - manifest.json
   - background.js
   - contextMenu.js
   - contentScript.js
   - ai.js
   - quiz.js
   - popup.html/js
   - sidebar.html/js
   - styles.css
   - icons/ folder

---

## 💡 Pro Tips

1. **Always check BOTH consoles:**
   - Service worker console (background)
   - Webpage console (content script)

2. **Reload extension after ANY code change**

3. **Hard refresh webpage after reloading extension**

4. **Use test-page.html for consistent testing**

5. **Check console logs - they tell you everything!**

---

**The logs are your friend! 🔍**
