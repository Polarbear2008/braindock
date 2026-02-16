# Sidebar Quiz Button Bug Fix

## Date: 2025-12-12

## Problem
When the research map sidebar is already open, clicking "Quiz from Highlights" or "Quiz from Page" buttons in the popup doesn't work. Users have to close the sidebar and reopen it for the quiz to generate.

## Root Cause
The sidebar only checks for `pendingAction` on initial load (`DOMContentLoaded`). When the sidebar is already open and the user clicks a quiz button in the popup:

1. Popup sets `pendingAction` in storage
2. Popup opens sidebar (but it's already open, so nothing happens)
3. Sidebar never checks for the new `pendingAction`
4. Quiz doesn't generate ❌

## Solution
Added a **storage change listener** that detects when `pendingAction` is set, even when the sidebar is already open.

### Code Changes (`sidepanel.js`)

```javascript
// Listen for storage changes
chrome.storage.onChanged.addListener((changes, areaName) => {
    // ... existing code ...

    // 🔥 NEW: Listen for pendingAction changes
    if (areaName === 'local' && changes.pendingAction) {
        const pendingAction = changes.pendingAction.newValue;
        if (pendingAction) {
            console.log('🎯 Detected pending action while sidebar open:', pendingAction);
            
            // Clear it immediately
            chrome.storage.local.remove(['pendingAction']);

            // Trigger the appropriate quiz
            if (pendingAction === 'GENERATE_QUIZ_HIGHLIGHTS') {
                startQuiz('highlights');
            } else if (pendingAction === 'GENERATE_QUIZ_PAGE') {
                startQuiz('page');
            }
        }
    }
});
```

## How It Works Now

### Scenario 1: Sidebar Closed
1. User clicks "Quiz from Highlights" in popup
2. Popup sets `pendingAction` in storage
3. Popup opens sidebar
4. Sidebar loads and runs `checkPendingAction()` ✅
5. Quiz generates

### Scenario 2: Sidebar Already Open (FIXED!)
1. User clicks "Quiz from Highlights" in popup
2. Popup sets `pendingAction` in storage
3. **Storage change listener fires** 🔥
4. Sidebar detects the `pendingAction` change
5. Sidebar triggers `startQuiz()` ✅
6. Quiz generates

## Testing

### Test Cases
- [x] Sidebar closed → Click quiz button → Quiz generates
- [x] Sidebar open → Click quiz button → Quiz generates (FIXED!)
- [x] Multiple quiz button clicks work correctly
- [x] Both "Highlights" and "Page" quiz buttons work

### Console Logs
When working correctly, you should see:
```
🎯 Detected pending action while sidebar open: GENERATE_QUIZ_HIGHLIGHTS
🤖 Generating quiz...
```

## Files Modified
- `extension/sidepanel.js` - Added storage listener for `pendingAction`

## Status
✅ **FIXED** - Quiz buttons now work whether sidebar is open or closed!
