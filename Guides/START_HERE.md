# 🔍 IMMEDIATE DEBUGGING STEPS

## Follow These Steps EXACTLY:

### Step 1: Reload Extension (CRITICAL!)

1. Go to `chrome://extensions`
2. Find "Instant Research Mapper"
3. Click the **🔄 RELOAD** button
4. Wait 2 seconds

### Step 2: Open Service Worker Console

1. Still on `chrome://extensions`
2. Find your extension
3. Click **"Inspect views: service worker"** (blue link)
4. DevTools opens
5. Look at the Console tab

**✅ You should see:**
```
🚀 Background script loaded successfully!
📦 Storage key: researchNodes
📋 Context menu script loaded!
```

**❌ If you DON'T see these:**
- There's a loading error
- Look for RED error messages
- Tell me what the error says

---

### Step 3: Check Current Storage

In the **Service Worker Console**, copy/paste this:

```javascript
chrome.storage.local.get('researchNodes', (data) => {
  console.log('📊 Current storage:', data);
  console.log('📈 Number of nodes:', (data.researchNodes || []).length);
});
```

Press Enter.

**What do you see?**
- `Number of nodes: 0` → Storage is empty (expected if you haven't captured anything)
- `Number of nodes: X` → You have X nodes saved

---

### Step 4: Open Test Page

1. Open new tab
2. Go to: `file:///Users/samandar/Documents/instant-research-mapper-extension/test-page.html`
3. Press **F12** (or Cmd+Option+I) to open DevTools
4. Go to **Console** tab

**✅ You should see:**
```
Content script received message: ...
```
(might not appear until you interact)

---

### Step 5: Test Capture

1. On the test page, **highlight this text:**
   > "Quantum entanglement is a phenomenon where two or more particles become correlated"

2. **Right-click** on the highlighted text

3. **Do you see "Add to Research Map"?**
   - ✅ YES → Click it, go to Step 6
   - ❌ NO → STOP, tell me, there's a context menu issue

---

### Step 6: Watch BOTH Consoles

After clicking "Add to Research Map", watch **BOTH** console tabs:

#### Service Worker Console should show:
```
📋 Context menu clicked, sending GET_SELECTION to tab: [number]
🔔 Background received message: SELECTION_CAPTURED
📝 SELECTION_CAPTURED: {textLength: X, sourceUrl: "..."}
🧠 Generating knowledge node...
✅ Node generated: {id: "...", mainConcept: "...", ...}
💾 Node saved successfully
```

#### Webpage Console should show:
```
📨 Content script received message: GET_SELECTION
📤 GET_SELECTION - returning: {textLength: X, url: "..."}
```

**CRITICAL QUESTION:**
- Do you see ALL these logs? YES / NO
- If NO, which ones are missing?

---

### Step 7: Check Storage Again

In **Service Worker Console**:

```javascript
chrome.storage.local.get('researchNodes', (data) => {
  console.log('📊 After capture - nodes:', data.researchNodes);
  console.log('📈 Count:', (data.researchNodes || []).length);
});
```

**Expected:** Should show 1 node (or more if you captured multiple times)

---

### Step 8: Test Quiz

1. Click the extension icon in Chrome toolbar
2. Click **"Generate Quiz"** button

**What happens?**
- ✅ Quiz appears → SUCCESS!
- ❌ "No knowledge nodes yet" → Nodes didn't save

---

## 🐛 Troubleshooting Based on Results

### If Step 2 shows errors:
**Tell me the exact error message**

Common errors:
- `Cannot find module './ai.js'` → File path issue
- `Unexpected token` → Syntax error
- `Permission denied` → Manifest issue

### If Step 5 - No context menu:
Run this in Service Worker Console:

```javascript
chrome.contextMenus.create({
  id: 'test-menu-debug',
  title: 'DEBUG: Test Menu',
  contexts: ['selection']
}, () => {
  if (chrome.runtime.lastError) {
    console.error('❌ Context menu error:', chrome.runtime.lastError);
  } else {
    console.log('✅ Test menu created!');
  }
});
```

### If Step 6 - Missing logs:

**If NO logs in Service Worker:**
- Context menu not triggering
- Check Step 5 again
- Reload extension

**If NO logs in Webpage:**
- Content script not loaded
- Hard refresh page (Cmd+Shift+R)
- Try different website

**If logs appear but node doesn't save:**
- Check for errors in the logs
- Run Step 7 to verify

### If Step 8 - No quiz:

**But Step 7 shows nodes exist:**
- Popup not reading storage correctly
- Right-click in popup → Inspect
- Check popup console for errors

**And Step 7 shows no nodes:**
- Nodes aren't being saved
- Check Step 6 logs for errors
- Look for error in "Node saved successfully" step

---

## 🧪 Manual Test (If Nothing Works)

If the automatic capture isn't working, let's test manually:

### Test 1: Can we save to storage?

```javascript
chrome.storage.local.set({
  researchNodes: [{
    id: 'manual-test-123',
    mainConcept: 'Manual Test Node',
    subConcepts: ['test'],
    domain: 'general',
    summary: 'This is a manually created test node',
    sourceUrl: 'https://test.com',
    timestamp: Date.now(),
    originalText: 'Manual test',
    weak: false,
    relatedTo: []
  }]
}, () => {
  console.log('✅ Manual node saved!');
  
  // Verify
  chrome.storage.local.get('researchNodes', (data) => {
    console.log('✅ Verified:', data.researchNodes);
  });
});
```

**If this works:**
- Storage is fine
- Problem is in the capture flow

**If this fails:**
- Storage permission issue
- Check manifest.json

### Test 2: Can AI module work?

```javascript
import('./ai.js').then(ai => {
  const node = ai.generateKnowledgeNode(
    'Quantum mechanics is fascinating',
    'https://test.com'
  );
  console.log('✅ AI generated:', node);
}).catch(err => {
  console.error('❌ AI error:', err);
});
```

**If this works:**
- AI module is fine

**If this fails:**
- Module import issue
- Check file exists

---

## 📋 Report Back

After following ALL steps above, tell me:

1. **Step 2:** What logs do you see? Any errors?
2. **Step 3:** How many nodes in storage?
3. **Step 5:** Does context menu appear? YES/NO
4. **Step 6:** Which logs appear? Which are missing?
5. **Step 7:** How many nodes after capture?
6. **Step 8:** Does quiz work? YES/NO

**Copy/paste any error messages exactly as they appear!**

---

## 🎯 Most Likely Issues

Based on "No knowledge nodes yet":

1. **Nodes aren't being saved** (most likely)
   - Check Step 6 logs
   - Look for errors in save process

2. **Context menu not triggering**
   - Check Step 5
   - Reload extension

3. **Content script not loaded**
   - Check webpage console
   - Hard refresh page

4. **Storage permission missing**
   - Check manifest.json
   - Should have `"storage"` in permissions

---

**Start with Step 1 and work through each step!** 🚀
