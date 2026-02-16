# 🔧 Floating Highlighter - Troubleshooting

## Quick Fix Steps

### 1. **Reload the Extension** (Most Common Fix)
```
1. Go to chrome://extensions
2. Find "BrainDock"
3. Click the reload icon (circular arrow)
4. Wait 2-3 seconds
5. Try again on any webpage
```

### 2. **Open Test Page**
```
1. Open: chrome-extension://[your-extension-id]/highlighter-test.html
   OR
2. Drag highlighter-test.html into Chrome
3. Select text (2+ words)
4. Toolbar should appear!
```

### 3. **Check Console for Errors**
```
1. Right-click on any webpage
2. Click "Inspect"
3. Go to "Console" tab
4. Look for errors (red text)
5. Should see: "🎨 BrainDock Floating Highlighter loaded"
```

---

## Common Issues

### Issue 1: "Toolbar doesn't appear at all"

**Cause**: Extension not reloaded after adding new file

**Fix**:
```
1. chrome://extensions
2. Reload BrainDock
3. Refresh the webpage you're testing on
4. Try selecting text again
```

### Issue 2: "Console shows errors"

**Possible Error**: `Uncaught ReferenceError: chrome is not defined`

**Fix**: This is normal on local HTML files. Test on a real website instead.

**Possible Error**: `Cannot read property 'sendMessage' of undefined`

**Fix**: 
```javascript
// In floating-highlighter.js, wrap chrome API calls:
if (typeof chrome !== 'undefined' && chrome.runtime) {
    chrome.runtime.sendMessage({...});
}
```

### Issue 3: "Toolbar appears but doesn't work"

**Cause**: Event listeners not attached

**Fix**: Check browser console for JavaScript errors

### Issue 4: "Works on some sites but not others"

**Cause**: Some sites block content scripts

**Fix**: This is expected. Try on:
- ✅ Wikipedia
- ✅ Medium
- ✅ GitHub
- ✅ News sites
- ❌ chrome:// pages (not allowed)
- ❌ chrome web store (not allowed)

---

## Debugging Checklist

### Step 1: Verify Files Exist
```bash
ls -la extension/ | grep floating
# Should show: floating-highlighter.js
```

### Step 2: Check manifest.json
```json
"content_scripts": [{
    "js": [
        "contentScript.js",
        "floating-highlighter.js"  // ← Should be here
    ]
}]
```

### Step 3: Check Console Messages
Open any webpage, then:
```
F12 → Console tab
Should see:
✅ "BrainDock content script loaded with review feature"
✅ "🎨 BrainDock Floating Highlighter loaded"
```

### Step 4: Test Selection
```
1. Select text: "This is a test selection"
2. Console should show: "📝 Text selected: This is a test..."
3. Wait 250ms
4. Toolbar should appear
```

---

## Manual Testing

### Test on Wikipedia
```
1. Go to: https://en.wikipedia.org/wiki/Machine_learning
2. Select any paragraph (2+ words)
3. Wait 250ms
4. Toolbar should appear above selection
```

### Test Different Scenarios

#### ✅ Should Work:
- Selecting 2+ words in paragraph
- Selecting across multiple lines
- Selecting in headings
- Selecting in lists

#### ❌ Should NOT Work:
- Selecting 1 word only
- Selecting in input fields
- Selecting in textareas
- Selecting in contenteditable divs

---

## Code Verification

### Check if Script is Loading

Add this to the TOP of `floating-highlighter.js`:
```javascript
console.log('🎨 BrainDock Floating Highlighter - Script Executing');
console.log('🔍 Chrome API available:', typeof chrome !== 'undefined');
console.log('📍 Document ready:', document.readyState);
```

### Check if Events are Firing

Add this to test selection detection:
```javascript
document.addEventListener('mouseup', () => {
    console.log('🖱️ Mouse up detected');
    const sel = window.getSelection().toString();
    console.log('📝 Selection:', sel.substring(0, 50));
});
```

---

## Quick Fixes

### Fix 1: Add Error Handling

Wrap the entire script in try-catch:
```javascript
try {
    // ... all the floating highlighter code ...
    console.log('✅ Floating highlighter initialized');
} catch (error) {
    console.error('❌ Floating highlighter error:', error);
}
```

### Fix 2: Add Initialization Check

Add at the end of floating-highlighter.js:
```javascript
// Verify initialization
setTimeout(() => {
    console.log('🔍 Toolbar initialized:', floatingToolbar !== null);
    console.log('🔍 Event listeners attached:', true);
}, 1000);
```

### Fix 3: Force Reload Content Scripts

In manifest.json, change:
```json
"run_at": "document_idle"
// to
"run_at": "document_end"
```

---

## Expected Console Output

When everything works, you should see:
```
✅ BrainDock content script loaded with review feature
💅 Highlight styles injected
🎨 BrainDock Floating Highlighter loaded
📌 Found 0 highlights for this page
```

When you select text:
```
🖱️ Mouse up detected
📝 Selection: This is a test selection
[Toolbar appears]
```

When you click highlight:
```
✨ Permanent highlight created
✅ Highlight saved
```

---

## Still Not Working?

### Last Resort Fixes

#### 1. Clear Extension Data
```
1. chrome://extensions
2. Click "Remove" on BrainDock
3. Reload the extension folder
4. Test again
```

#### 2. Check Permissions
In manifest.json, verify:
```json
"permissions": [
    "activeTab",
    "scripting",
    "storage"
],
"host_permissions": [
    "<all_urls>"
]
```

#### 3. Test in Incognito
```
1. chrome://extensions
2. Enable "Allow in incognito" for BrainDock
3. Open incognito window
4. Test on a website
```

#### 4. Check Chrome Version
```
Minimum required: Chrome 90+
Check: chrome://version
```

---

## Contact Info

If still not working, check:
1. Browser console errors
2. Extension background page errors (chrome://extensions → "Inspect views: background page")
3. Network tab for blocked requests

---

## Quick Test Script

Paste this in the console of any webpage:
```javascript
// Test if floating highlighter is loaded
const test = () => {
    console.log('=== BrainDock Highlighter Test ===');
    console.log('1. Highlighter root:', document.getElementById('braindock-highlighter-root') ? '✅' : '❌');
    console.log('2. Content script:', document.getElementById('braindock-glow-styles') ? '✅' : '❌');
    console.log('3. Chrome API:', typeof chrome !== 'undefined' ? '✅' : '❌');
    
    // Simulate selection
    const range = document.createRange();
    const textNode = document.body.firstChild;
    if (textNode) {
        range.selectNodeContents(textNode);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
        console.log('4. Selection created:', window.getSelection().toString().substring(0, 30));
    }
};

test();
```

---

## Status Indicators

### ✅ Working
- Console shows load messages
- Toolbar appears on selection
- Highlights apply correctly
- No console errors

### ⚠️ Partially Working
- Console shows load messages
- Toolbar doesn't appear
- Check event listeners

### ❌ Not Working
- No console messages
- Extension not loaded
- Reload extension

---

**Most likely fix: Just reload the extension in chrome://extensions!** 🔄
