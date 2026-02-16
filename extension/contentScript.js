// Content script: runs on all pages.
// - Returns the current text selection when asked.
// - Highlights and scrolls to a specific text snippet when quiz answers are wrong.
// - Uses multiple strategies to find and highlight text

/**
 * Strategy 1: Exact DOM selector (if provided)
 * SUPER fast - uses stored selector path
 */
function highlightBySelector(selector) {
  try {
    const element = document.querySelector(selector);
    if (element) {
      glowReviewElement(element);
      return true;
    }
  } catch (e) {
    console.warn('Selector strategy failed:', e);
  }
  return false;
}

/**
 * Strategy 2: Text search in document.body.innerText
 * Search for exact text match
 */
function findTextMatch(text) {
  const target = text.trim();
  if (!target || target.length < 3) return null;

  // First try: exact match in body text
  const bodyText = document.body.innerText;
  const index = bodyText.indexOf(target);

  if (index !== -1) {
    // Found in body text, now find the DOM node
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      null
    );

    while (walker.nextNode()) {
      const node = walker.currentNode;
      const content = node.textContent || '';
      const nodeIndex = content.indexOf(target);

      if (nodeIndex !== -1) {
        return { node, index: nodeIndex, length: target.length };
      }
    }
  }

  return null;
}

/**
 * Strategy 3: Fuzzy search fallback
 * Use fingerprint to get closest match if text changed slightly
 */
function findFuzzyMatch(text, fingerprint) {
  const target = text.trim().toLowerCase();
  if (!target) return null;

  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    null
  );

  let bestMatch = null;
  let bestScore = 0;

  while (walker.nextNode()) {
    const node = walker.currentNode;
    const content = (node.textContent || '').toLowerCase();

    // Calculate similarity score (simple substring matching)
    const score = calculateSimilarity(content, target);

    if (score > bestScore && score > 0.6) { // 60% similarity threshold
      bestScore = score;
      bestMatch = { node, index: content.indexOf(target.substring(0, 20)), length: text.length };
    }
  }

  return bestMatch;
}

/**
 * Calculate text similarity (simple Jaccard similarity)
 */
function calculateSimilarity(str1, str2) {
  const words1 = new Set(str1.split(/\s+/));
  const words2 = new Set(str2.split(/\s+/));

  const intersection = new Set([...words1].filter(x => words2.has(x)));
  const union = new Set([...words1, ...words2]);

  return intersection.size / union.size;
}

/**
 * Main function: Try all three strategies in order
 */
function highlightAndScroll(text, selector, fingerprint) {
  console.log('🔍 BrainDock: Attempting to highlight text');
  console.log('📝 Text to find:', text?.substring(0, 100));
  console.log('🎯 Text length:', text?.length);

  if (!text || text.trim().length < 3) {
    console.error('❌ Text too short or empty');
    return false;
  }

  // Strategy 1: Exact DOM selector (if provided)
  if (selector && highlightBySelector(selector)) {
    console.log('✅ Strategy 1: Found by selector');
    return true;
  }

  // Strategy 2: Text search - try exact match first
  console.log('🔍 Strategy 2: Trying text search...');
  let match = findTextMatch(text);

  // If exact match fails, try with first 50 characters
  if (!match && text.length > 50) {
    console.log('🔍 Trying partial match (first 50 chars)...');
    match = findTextMatch(text.substring(0, 50));
  }

  // If still no match, try first sentence
  if (!match) {
    const firstSentence = text.split(/[.!?]/)[0];
    if (firstSentence && firstSentence.length > 10) {
      console.log('🔍 Trying first sentence...');
      match = findTextMatch(firstSentence);
    }
  }

  if (match) {
    console.log('✅ Strategy 2: Found by text search');
    highlightTextNode(match);
    return true;
  }

  // Strategy 3: Fuzzy search fallback
  console.log('🔍 Strategy 3: Trying fuzzy search...');
  if (fingerprint) {
    const fuzzyMatch = findFuzzyMatch(text, fingerprint);
    if (fuzzyMatch) {
      console.log('✅ Strategy 3: Found by fuzzy search');
      highlightTextNode(fuzzyMatch);
      return true;
    }
  }

  console.error('❌ Could not find text to highlight');
  console.log('💡 Searched for:', text.substring(0, 100));
  console.log('📄 Page text sample:', document.body.innerText.substring(0, 200));
  return false;
}

/**
 * Highlight a text node match with PERMANENT highlight
 */
function highlightTextNode(match) {
  try {
    const range = document.createRange();
    range.setStart(match.node, match.index);
    range.setEnd(match.node, match.index + match.length);

    // Create permanent highlight span
    const highlightSpan = document.createElement('span');
    highlightSpan.className = 'braindock-permanent-highlight';
    highlightSpan.style.cssText = `
      background-color: #ffeb3b !important;
      padding: 2px 4px !important;
      border-radius: 3px !important;
      box-shadow: 0 2px 8px rgba(255, 235, 59, 0.3) !important;
      transition: all 0.3s ease !important;
    `;

    try {
      range.surroundContents(highlightSpan);

      // Scroll to it and add initial pulse
      highlightSpan.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest"
      });

      // Add initial pulse animation to draw attention
      highlightSpan.classList.add('braindock-review-pulse');
      setTimeout(() => {
        highlightSpan.classList.remove('braindock-review-pulse');
      }, 1500);

      console.log('✨ Permanent highlight created');

    } catch (e) {
      // Fallback if surroundContents fails (complex DOM structure)
      console.warn('Could not wrap text, using mark instead');

      // Create a mark element as fallback
      const mark = document.createElement('mark');
      mark.className = 'braindock-permanent-highlight';
      mark.style.cssText = `
        background-color: #ffeb3b !important;
        padding: 2px 4px !important;
        border-radius: 3px !important;
        box-shadow: 0 2px 8px rgba(255, 235, 59, 0.3) !important;
      `;
      mark.textContent = match.node.textContent.substring(match.index, match.index + match.length);

      // Insert the mark
      const parent = match.node.parentElement;
      if (parent) {
        parent.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });
        parent.classList.add('braindock-review-pulse');
        setTimeout(() => {
          parent.classList.remove('braindock-review-pulse');
        }, 1500);
      }
    }
  } catch (e) {
    console.error('Error highlighting text node:', e);
  }
}

/**
 * Animate scroll & pulse for element-based highlighting
 * Used when we have a specific element to highlight
 */
function glowReviewElement(el) {
  if (!el) return;

  // Smooth scroll to center
  el.scrollIntoView({
    behavior: "smooth",
    block: "center",
    inline: "nearest"
  });

  // Add permanent highlight background
  const originalBackground = el.style.background;
  const originalBoxShadow = el.style.boxShadow;

  el.style.background = '#ffeb3b';
  el.style.boxShadow = '0 2px 8px rgba(255, 235, 59, 0.3)';
  el.style.borderRadius = '6px';
  el.style.padding = '4px';

  // Add initial pulse to draw attention
  el.classList.add("braindock-review-pulse");

  setTimeout(() => {
    el.classList.remove("braindock-review-pulse");
  }, 1500);

  console.log('✨ Permanent highlight applied to element');
}

/**
 * Inject CSS for highlight and pulse animation
 */
function injectGlowStyles() {
  if (document.getElementById('braindock-glow-styles')) return;

  const style = document.createElement('style');
  style.id = 'braindock-glow-styles';
  style.textContent = `
    /* Permanent highlight style */
    .braindock-permanent-highlight {
      background-color: #ffeb3b !important;
      padding: 2px 4px !important;
      border-radius: 3px !important;
      box-shadow: 0 2px 8px rgba(255, 235, 59, 0.3) !important;
      transition: all 0.3s ease !important;
    }
    
    .braindock-permanent-highlight:hover {
      background-color: #fdd835 !important;
      box-shadow: 0 4px 12px rgba(255, 235, 59, 0.5) !important;
    }

    /* Initial pulse animation to draw attention */
    .braindock-review-pulse {
      animation: braindockPulse 1.5s ease-out !important;
    }

    @keyframes braindockPulse {
      0% { 
        transform: scale(1);
        box-shadow: 0 2px 8px rgba(255, 235, 59, 0.3);
      }
      50% { 
        transform: scale(1.02);
        box-shadow: 0 8px 24px rgba(255, 235, 59, 0.6);
      }
      100% { 
        transform: scale(1);
        box-shadow: 0 2px 8px rgba(255, 235, 59, 0.3);
      }
    }
  `;
  document.head.appendChild(style);
  console.log('💅 Highlight styles injected');
}

// Inject styles on load
injectGlowStyles();

// Listen for messages from extension
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Content script received message:', message.type);

  if (message.type === 'GET_SELECTION') {
    const selection = document.getSelection();
    const text = selection ? selection.toString() : '';
    console.log('GET_SELECTION - returning:', { textLength: text.length, url: window.location.href });
    sendResponse({ text, sourceUrl: window.location.href });
    return true;
  }

  if (message.type === 'HIGHLIGHT_TEXT') {
    console.log('HIGHLIGHT_TEXT - highlighting:', message.text?.substring(0, 50));
    if (typeof message.text === 'string' && message.text.trim()) {
      const success = highlightAndScroll(
        message.text,
        message.selector,
        message.fingerprint
      );
      sendResponse({ success });
    }
    return true;
  }

  if (message.type === 'REVIEW_CONCEPT') {
    console.log('🔍 REVIEW_CONCEPT - Opening review for:', message.conceptId);
    if (message.text) {
      const success = highlightAndScroll(
        message.text,
        message.selector,
        message.fingerprint
      );
      sendResponse({ success });
    }
    return true;
  }

  return false;
});

console.log('✅ BrainDock content script loaded with review feature');
