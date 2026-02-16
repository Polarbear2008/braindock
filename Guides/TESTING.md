# 🧪 Testing Guide

This document provides step-by-step instructions for testing the Instant Research Mapper extension.

## 🚀 Quick Start Testing

### 1. Load the Extension

1. Open Chrome
2. Navigate to `chrome://extensions`
3. Enable **Developer mode** (toggle in top right)
4. Click **Load unpacked**
5. Select the `extension/` folder
6. You should see "Instant Research Mapper & Smart Quiz Recall" appear

### 2. Verify Installation

✅ **Check these items:**
- Extension icon appears in Chrome toolbar
- No errors in the extension card
- Version shows `0.1.0`

## 📋 Feature Testing Checklist

### Test 1: Highlight & Capture

**Objective**: Verify text highlighting and knowledge node creation

1. Navigate to any article (e.g., Wikipedia, Medium, news site)
2. Highlight a paragraph of text
3. Right-click on the highlighted text
4. Verify "Add to Research Map" appears in context menu
5. Click "Add to Research Map"
6. ✅ **Expected**: No visible feedback (silent capture)

**Debug**: Open DevTools → Console to check for errors

### Test 2: View Research Map

**Objective**: Verify sidebar displays captured nodes

1. Click the extension icon in toolbar
2. Click **"Open Research Map"** button
3. ✅ **Expected**: Side panel opens showing your captured nodes
4. Verify node displays:
   - Main concept (title)
   - Domain label
   - Summary text
   - Sub-concepts (if any)

**If no nodes appear**: Check DevTools console for errors

### Test 3: Multiple Captures

**Objective**: Test capturing multiple highlights

1. Highlight and capture 3-5 different text snippets from different articles
2. Use different domains (e.g., science, history, technology)
3. Open Research Map
4. ✅ **Expected**: All nodes appear in the list
5. Verify filtering:
   - Try the domain filter dropdown
   - Try searching for keywords

### Test 4: Related Concepts

**Objective**: Verify automatic concept linking

1. Capture two highlights that share common keywords
   - Example 1: "Quantum mechanics describes particle behavior"
   - Example 2: "Particle physics studies fundamental particles"
2. Open Research Map
3. ✅ **Expected**: Both nodes show "Related: [other concept]" at the bottom

### Test 5: Generate Quiz

**Objective**: Test quiz generation and display

1. Ensure you have at least 2-3 captured nodes
2. Click extension icon
3. Click **"Generate Quiz"** button
4. ✅ **Expected**: 
   - Quiz questions appear (up to 5)
   - Mix of multiple choice and short answer
   - Questions reference your captured concepts

**If "No knowledge nodes yet" appears**: Capture more highlights first

### Test 6: Answer Quiz (Correct)

**Objective**: Test correct answer handling

1. Generate a quiz
2. For a multiple choice question:
   - Select the correct answer
   - Click **"Check Answer"**
3. ✅ **Expected**: 
   - Green "Correct!" message appears
   - Node remains in regular list (not weak)

### Test 7: Answer Quiz (Incorrect)

**Objective**: Test wrong answer handling and highlighting

1. Generate a quiz
2. For a multiple choice question:
   - Select a wrong answer
   - Click **"Check Answer"**
3. ✅ **Expected**:
   - Red "Not quite. We will show you the original context." message
   - Browser opens/focuses the original article
   - Original text is highlighted in yellow
   - Node moves to "Weak Nodes" section in sidebar

**This is the killer feature!** 🎯

### Test 8: Weak Nodes Section

**Objective**: Verify weak node tracking

1. After getting a quiz answer wrong (Test 7)
2. Open Research Map sidebar
3. Scroll to "Weak Nodes" section
4. ✅ **Expected**:
   - Failed concept appears in "Weak Nodes"
   - Card has orange/yellow background
   - Still searchable and filterable

### Test 9: Search & Filter

**Objective**: Test sidebar filtering

1. Capture nodes from multiple domains
2. Open Research Map
3. Test search:
   - Type a keyword in search box
   - ✅ **Expected**: Only matching nodes appear
4. Test domain filter:
   - Select a specific domain (e.g., "Physics")
   - ✅ **Expected**: Only nodes from that domain appear
5. Combine search + filter
   - ✅ **Expected**: Both filters apply

### Test 10: Clear Data

**Objective**: Test data deletion

1. Click extension icon
2. Click **"Clear Data"** button
3. Confirm the dialog
4. ✅ **Expected**:
   - All nodes deleted
   - Research Map shows "No nodes yet"
   - Quiz shows "No knowledge nodes yet"

**⚠️ Warning**: This cannot be undone!

## 🔍 Advanced Testing

### Test 11: Cross-Tab Highlighting

**Objective**: Verify highlighting works across tabs

1. Capture a highlight from Article A
2. Close the tab
3. Get a quiz question wrong for that node
4. ✅ **Expected**: Extension opens Article A in new tab and highlights text

### Test 12: Complex Text Highlighting

**Objective**: Test edge cases

1. Try highlighting:
   - Text with special characters (quotes, symbols)
   - Very long paragraphs (500+ words)
   - Text with line breaks
   - Text in different languages
2. ✅ **Expected**: All should capture successfully

### Test 13: Storage Limits

**Objective**: Test with many nodes

1. Capture 20+ highlights from various sources
2. Open Research Map
3. ✅ **Expected**: 
   - All nodes load
   - Scrolling works smoothly
   - Search/filter still responsive

### Test 14: Short Answer Evaluation

**Objective**: Test short answer grading

1. Generate a quiz with short answer questions
2. Try different answers:
   - Exact match
   - Partial match (some keywords)
   - Completely wrong
3. ✅ **Expected**: 
   - Exact/partial matches marked correct
   - Wrong answers marked incorrect

**Note**: Current evaluation is very permissive (by design)

## 🐛 Common Issues & Solutions

### Issue: Context menu doesn't appear
**Solution**: 
- Reload the extension
- Refresh the webpage
- Check if text is actually selected

### Issue: Sidebar doesn't open
**Solution**:
- Chrome version must be 114+
- Try right-clicking extension icon → "Open side panel"
- Check DevTools console for errors

### Issue: Highlighting doesn't work
**Solution**:
- Some websites block DOM manipulation
- Try on a different site (Wikipedia usually works)
- Check if original page is still available

### Issue: Quiz shows no questions
**Solution**:
- Capture at least 1 highlight first
- Check DevTools console for errors
- Try clicking "Generate Quiz" again

### Issue: Related concepts not showing
**Solution**:
- Concepts must share keywords to be related
- Try capturing highlights with overlapping terms
- Check that nodes have sub-concepts extracted

## 📊 Test Results Template

Use this to track your testing:

```
✅ Test 1: Highlight & Capture - PASS
✅ Test 2: View Research Map - PASS
✅ Test 3: Multiple Captures - PASS
✅ Test 4: Related Concepts - PASS
✅ Test 5: Generate Quiz - PASS
✅ Test 6: Answer Quiz (Correct) - PASS
✅ Test 7: Answer Quiz (Incorrect) - PASS
✅ Test 8: Weak Nodes Section - PASS
✅ Test 9: Search & Filter - PASS
✅ Test 10: Clear Data - PASS
```

## 🔧 Developer Testing

### Check Console Logs

1. Open DevTools (F12)
2. Go to Console tab
3. Look for errors or warnings
4. Background service worker logs: `chrome://extensions` → "Inspect views: service worker"

### Check Storage

1. Open DevTools
2. Go to Application tab
3. Expand "Storage" → "Local Storage"
4. Find `chrome-extension://[your-extension-id]`
5. Check `researchNodes` key
6. Should contain array of node objects

### Verify Permissions

1. Go to `chrome://extensions`
2. Click "Details" on your extension
3. Scroll to "Permissions"
4. ✅ **Should have**:
   - Read and change all your data on all websites
   - Display notifications
   - Modify data you copy and paste

## 🎯 Success Criteria

Your extension is working correctly if:

- ✅ Can capture highlights from any website
- ✅ Nodes appear in Research Map with correct data
- ✅ Quiz generates questions from your highlights
- ✅ Wrong answers trigger highlighting on original page
- ✅ Weak nodes are tracked separately
- ✅ Search and filtering work smoothly
- ✅ Related concepts are linked automatically

## 📝 Reporting Issues

If you find bugs, note:
1. What you were doing
2. What you expected
3. What actually happened
4. Console errors (if any)
5. Chrome version
6. Website URL (if relevant)

---

**Happy Testing! 🧪✨**
