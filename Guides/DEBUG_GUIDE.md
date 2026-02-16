# 🐛 Debug Guide - Extension Not Working

## Quick Debugging Steps

### Step 1: Check Extension Loaded Correctly

1. Go to `chrome://extensions`
2. Find "Instant Research Mapper & Smart Quiz Recall"
3. Check for any error messages in red
4. If you see errors, click "Reload" button

### Step 2: Check Service Worker Console

1. On `chrome://extensions` page
2. Find your extension
3. Click **"Inspect views: service worker"** (or "Inspect views: background page")
4. This opens DevTools for the background script
5. Check the **Console** tab for errors

**Common errors:**
- `Cannot read property of undefined`
- `Module not found`
- `Permission denied`

### Step 3: Check Content Script on Webpage

1. Open any webpage (e.g., Wikipedia)
2. Right-click → **Inspect** (or press F12)
3. Go to **Console** tab
4. Look for errors related to the extension

### Step 4: Test Context Menu

1. Highlight some text on a webpage
2. Right-click
3. Do you see "Add to Research Map"?
   - **YES**: Continue to Step 5
   - **NO**: The context menu isn't registering (see fixes below)

### Step 5: Test Message Passing

In the webpage console, type:
```javascript
chrome.runtime.sendMessage({type: 'GET_ALL_NODES'}, (response) => {
  console.log('Response:', response);
});
```

If you get an error, message passing is broken.

---

## Common Issues & Fixes

### Issue 1: Context Menu Not Appearing

**Symptoms**: Right-click doesn't show "Add to Research Map"

**Fix**:
1. Go to `chrome://extensions`
2. Click **Reload** on your extension
3. **Refresh** the webpage you're testing on
4. Try again

### Issue 2: "Cannot read property 'text'"

**Symptoms**: Error in console when clicking context menu

**Fix**: The content script might not be loaded. See fix below.

### Issue 3: Content Script Not Injecting

**Symptoms**: Console shows "Could not establish connection"

**Fix**:
1. Check `manifest.json` has correct `content_scripts` section
2. Reload extension
3. **Hard refresh** webpage (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)

### Issue 4: Storage Not Working

**Symptoms**: Nodes not saving, quiz shows "No nodes"

**Fix**: Check storage in DevTools:
1. Open service worker console (Step 2 above)
2. Type: `chrome.storage.local.get('researchNodes', (data) => console.log(data))`
3. Should show `{researchNodes: [...]}`

---

## Manual Testing Script

Copy this into the **Service Worker Console** to test manually:

```javascript
// Test 1: Check if AI module works
import('./ai.js').then(ai => {
  const node = ai.generateKnowledgeNode('Quantum mechanics is fascinating', 'https://test.com');
  console.log('Generated node:', node);
});

// Test 2: Check storage
chrome.storage.local.get('researchNodes', (data) => {
  console.log('Current nodes:', data.researchNodes || []);
});

// Test 3: Add a test node manually
const testNode = {
  id: 'test-123',
  mainConcept: 'Test Concept',
  subConcepts: ['test', 'debug'],
  domain: 'general',
  summary: 'This is a test node',
  sourceUrl: 'https://test.com',
  timestamp: Date.now(),
  originalText: 'Test text',
  weak: false,
  relatedTo: []
};

chrome.storage.local.get('researchNodes', (data) => {
  const nodes = data.researchNodes || [];
  nodes.push(testNode);
  chrome.storage.local.set({researchNodes: nodes}, () => {
    console.log('Test node added!');
  });
});
```

---

## Check Each Component

### ✅ Manifest.json
- [ ] `"manifest_version": 3`
- [ ] `"permissions"` includes `"contextMenus"`, `"storage"`, `"activeTab"`, `"scripting"`, `"notifications"`
- [ ] `"host_permissions": ["<all_urls>"]`
- [ ] `"background"` has `"type": "module"`

### ✅ Background.js
- [ ] Imports work (check console for import errors)
- [ ] Message listener is registered
- [ ] No syntax errors

### ✅ Content Script
- [ ] Injected on all pages
- [ ] Message listener responds to `GET_SELECTION`
- [ ] Can access `document.getSelection()`

### ✅ Context Menu
- [ ] Created on install
- [ ] Appears when text is selected
- [ ] Sends message to content script

---

## Step-by-Step Verification

Run these in **Service Worker Console**:

```javascript
// 1. Verify storage key
console.log('Storage key:', 'researchNodes');

// 2. Check current nodes
chrome.storage.local.get('researchNodes', (data) => {
  console.log('Nodes count:', (data.researchNodes || []).length);
  console.log('Nodes:', data.researchNodes);
});

// 3. Clear storage (if needed)
// chrome.storage.local.clear(() => console.log('Storage cleared'));

// 4. Test notification
chrome.notifications.create({
  type: 'basic',
  iconUrl: 'icons/icon48.png',
  title: 'Test',
  message: 'Notifications work!',
  silent: true
});
```

---

## If Nothing Works

### Nuclear Option: Complete Reinstall

1. Go to `chrome://extensions`
2. **Remove** the extension
3. Close all Chrome windows
4. Reopen Chrome
5. Go to `chrome://extensions`
6. Enable **Developer mode**
7. Click **Load unpacked**
8. Select the `extension/` folder
9. Test on a **fresh tab** (open new tab, go to Wikipedia)

---

## Report Issues

If still not working, collect this info:

1. **Chrome version**: `chrome://version`
2. **OS**: Mac/Windows/Linux
3. **Error messages**: Copy from console
4. **What happens**: Describe step-by-step
5. **What you expect**: What should happen

---

## Quick Fix Checklist

Try these in order:

1. [ ] Reload extension on `chrome://extensions`
2. [ ] Refresh webpage (Cmd+Shift+R)
3. [ ] Check service worker console for errors
4. [ ] Check webpage console for errors
5. [ ] Remove and re-add extension
6. [ ] Restart Chrome
7. [ ] Try on different website (Wikipedia, Medium)

---

**Most issues are fixed by reloading the extension and refreshing the webpage!**
