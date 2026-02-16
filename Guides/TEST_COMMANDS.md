# 🧪 Test Commands for Service Worker Console

## Step 1: Check if storage is working

Copy and paste this into the **Service Worker Console**:

```javascript
chrome.storage.local.get('researchNodes', (data) => {
  console.log('Current nodes in storage:', data.researchNodes);
  console.log('Number of nodes:', (data.researchNodes || []).length);
});
```

**Expected:** Should show an array (empty `[]` or with nodes)

---

## Step 2: Test AI module manually

```javascript
import('./ai.js').then(ai => {
  const testNode = ai.generateKnowledgeNode('Quantum mechanics is the study of matter and energy at atomic scales', 'https://test.com');
  console.log('Generated node:', testNode);
}).catch(error => {
  console.error('Error importing ai.js:', error);
});
```

**Expected:** Should show a node object with mainConcept, domain, etc.

---

## Step 3: Manually add a test node

```javascript
const testNode = {
  id: `node-${Date.now()}-test`,
  mainConcept: 'Quantum Mechanics Test',
  subConcepts: ['quantum', 'mechanics', 'physics'],
  domain: 'physics',
  summary: 'Quantum mechanics is the study of matter and energy at atomic scales',
  sourceUrl: 'https://test.com',
  timestamp: Date.now(),
  originalText: 'Quantum mechanics is the study of matter and energy at atomic scales',
  weak: false,
  relatedTo: []
};

chrome.storage.local.get('researchNodes', (data) => {
  const nodes = data.researchNodes || [];
  nodes.push(testNode);
  chrome.storage.local.set({researchNodes: nodes}, () => {
    console.log('✅ Test node added! Total nodes:', nodes.length);
    console.log('Node:', testNode);
  });
});
```

**Expected:** Should log "✅ Test node added!"

---

## Step 4: Verify the node was saved

```javascript
chrome.storage.local.get('researchNodes', (data) => {
  console.log('✅ Nodes in storage:', data.researchNodes);
});
```

**Expected:** Should show the test node you just added

---

## Step 5: Test message passing

```javascript
chrome.runtime.sendMessage({type: 'GET_ALL_NODES'}, (response) => {
  console.log('GET_ALL_NODES response:', response);
});
```

**Expected:** Should show `{success: true, nodes: [...]}`

---

## Step 6: Check for errors in background script

Look at the console output. Do you see any of these logs when you click "Add to Research Map"?

- ✅ "Context menu clicked, sending GET_SELECTION to tab: X"
- ✅ "Background received message: SELECTION_CAPTURED"
- ✅ "Generating knowledge node..."
- ✅ "Node generated: {...}"
- ✅ "Node saved successfully"

---

## Step 7: Clear storage (if needed)

If you want to start fresh:

```javascript
chrome.storage.local.clear(() => {
  console.log('✅ Storage cleared!');
});
```

---

## What to Report Back

After running these commands, tell me:

1. **Step 1 result:** How many nodes? Empty or has data?
2. **Step 2 result:** Did AI module work? Any errors?
3. **Step 3 result:** Did manual node save work?
4. **Step 4 result:** Can you see the saved node?
5. **Step 6:** Do you see ANY console logs when clicking "Add to Research Map"?

---

## Common Issues

### If Step 1 shows `undefined`:
- Storage permission missing
- Check manifest.json has `"storage"` in permissions

### If Step 2 fails with import error:
- Module path issue
- Check that ai.js exists in extension folder

### If Step 3 works but real capture doesn't:
- Message passing issue
- Content script not loaded
- Check webpage console for errors

### If you see NO logs in Step 6:
- Context menu not triggering background script
- Check contextMenu.js is loaded
- Try reloading extension

---

## Quick Debug: Check What's Loaded

```javascript
console.log('Background script loaded!');
console.log('Storage key:', 'researchNodes');
```

This should always work if the service worker is running.
