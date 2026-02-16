# Weak Nodes Fix

## Issue
The "Weak Nodes" feature was not working. Incorrectly answered quiz questions were not adding the concept to the "Weak Nodes" list.

## Diagnosis
1. **Missing Message Dispatch**: In `sidepanel.js`, when a user answered incorrectly, the code handled the UI updates (showing X and checkmark) and added the "Review" button, but failed to send the `QUIZ_ANSWER_RESULT` message to the background script.
2. **Unreliable Node Linking**: The logic to link generated questions back to their source nodes (via `nodeId`) was brittle, relying only on simple inclusion. If `nodeId` was missing, the background script couldn't mark the specific node as weak.

## Fix Applied

### 1. Updated `sidepanel.js` - Quiz Answer Handler
Added the message dispatch logic:
```javascript
if (!isCorrect && q.nodeId) {
    chrome.runtime.sendMessage({
        type: 'QUIZ_ANSWER_RESULT',
        nodeId: q.nodeId,
        correct: false,
    });
}
```

### 2. Updated `sidepanel.js` - Question Matching Strategy
Improved the algorithm that links AI-generated questions to existing Knowledge Nodes. It now uses a 4-step strategy:
1. **Exact Concept Match**: Checks if the question contains the exact Main Concept.
2. **Partial/Reverse Match**: Checks if the Main Concept contains the first few words of the question.
3. **Summary Match**: Checks if the question is found in the node's summary.
4. **Original Text Match**: Checks if the question is found in the original highlighted text.

This ensures that `nodeId` is almost always attached to the question object, enabling the weak node tracking to work.

### 3. Updated `quiz-page.js`
Applied the same node matching logic to the full-page quiz interface (`quiz-page.js`) to ensure that quizzes taken there also correctly track weak nodes. This involved adding the `nodeId` to the question objects after finding the matching node from the loaded highlights.

## Verification
- Take a quiz in the SIDE PANEL or on the QUIZ PAGE.
- Answer a question incorrectly.
- The node associated with that question should now appear in the "Weak Nodes" section.
- The background script receives the event and updates `chrome.storage.local`.
