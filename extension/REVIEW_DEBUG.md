# Review Feature Debugging Guide

## Issue: "Opened" but No Highlight/Scroll

### What I Fixed

1. **Auto-inject content script** if not loaded
2. **Retry logic** with 2 attempts
3. **Better text search** with 3 fallback strategies
4. **Comprehensive logging** to debug issues

### How to Test

#### Step 1: Reload Extension
```
1. Go to chrome://extensions/
2. Find BrainDock
3. Click the reload icon 🔄
```

#### Step 2: Open Console
```
1. Right-click on the page
2. Click "Inspect"
3. Go to "Console" tab
4. Keep it open!
```

#### Step 3: Test Review Feature
```
1. Generate a NEW quiz (important!)
2. Answer wrong ❌
3. Click "🔍 Review Concept"
4. Watch the console logs
```

### What to Look For in Console

#### ✅ Success Logs
```
🔍 BrainDock: Attempting to highlight text
📝 Text to find: [your text]
🎯 Text length: 123
🔍 Strategy 2: Trying text search...
✅ Strategy 2: Found by text search
✨ Glow animation applied
```

#### ❌ Failure Logs

**If you see:**
```
❌ Could not find text to highlight
💡 Searched for: [text]
📄 Page text sample: [page content]
```

**This means:** The text isn't on the page (page changed, or wrong URL)

**If you see:**
```
Message send failed: Receiving end does not exist
🔧 Injecting content script...
✅ Content script injected, retrying...
```

**This means:** Content script wasn't loaded, but we're fixing it!

**If you see:**
```
Failed to inject script: [error]
```

**This means:** Can't inject on this page (chrome:// pages, extension pages, etc.)

### Common Issues & Solutions

#### Issue 1: Text Not Found
**Symptom:** Logs show "Could not find text"
**Cause:** Page content changed or different from when highlighted
**Solution:** 
- Check if the page URL is correct
- Look at "Page text sample" in console
- The text might have been updated

#### Issue 2: Content Script Not Loading
**Symptom:** "Receiving end does not exist"
**Cause:** Content script didn't load on page
**Solution:** 
- Now auto-injects! Should work after retry
- If still fails, page might block scripts

#### Issue 3: Wrong Page Opens
**Symptom:** Different page than expected
**Cause:** sourceUrl is wrong or outdated
**Solution:**
- Check console: "📍 Opening: [url]"
- Verify the URL is correct
- Re-highlight the text to update URL

### Debug Commands

Run these in the console to debug:

```javascript
// Check if content script is loaded
console.log('Content script loaded:', typeof glowReviewElement !== 'undefined');

// Manually test text search
const testText = "your text here";
const bodyText = document.body.innerText;
console.log('Text exists on page:', bodyText.includes(testText));

// See what's being searched
console.log('Page content:', document.body.innerText.substring(0, 500));
```

### Expected Behavior

1. **Click Review** → Console shows: "📍 Opening: [url]"
2. **Page opens** → Console shows: "🔍 BrainDock: Attempting to highlight"
3. **Text found** → Console shows: "✅ Strategy 2: Found by text search"
4. **Glow applied** → Console shows: "✨ Glow animation applied"
5. **Smooth scroll** → Page scrolls to highlighted text
6. **Blue glow** → Text pulses with blue highlight for 1.5s

### Still Not Working?

If it still doesn't work after following all steps:

1. **Check the console logs** - What's the last message?
2. **Copy the error** - Share the exact error message
3. **Check the URL** - Is it the right page?
4. **Check the text** - Does it exist on the page?
5. **Try a different page** - Some pages block scripts

### Test on These Pages (Should Work)

✅ Wikipedia articles
✅ Medium articles  
✅ Blog posts
✅ News articles
✅ Documentation sites

### Won't Work on These Pages

❌ chrome:// pages (browser restriction)
❌ chrome-extension:// pages (browser restriction)
❌ Some banking/secure sites (CSP restrictions)
❌ PDF files (different rendering)

---

**Next Steps:**
1. Reload extension
2. Open console
3. Test review feature
4. Share console logs if it doesn't work
