import { generateKnowledgeNode } from './ai.js';

// Key under which all nodes are stored in chrome.storage.local
const STORAGE_KEY = 'researchNodes';

console.log('🚀 Background script loaded successfully!');
console.log('📦 Storage key:', STORAGE_KEY);

/**
 * Retrieve all knowledge nodes from storage.
 */
async function getAllNodes() {
  return new Promise((resolve) => {
    chrome.storage.local.get({ [STORAGE_KEY]: [] }, (data) => {
      resolve(data[STORAGE_KEY] || []);
    });
  });
}

/**
 * Persist the full nodes array back to storage.
 */
async function saveAllNodes(nodes) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEY]: nodes }, () => resolve());
  });
}

/**
 * Add a new node and compute its related nodes based on overlapping concepts.
 */
async function addNode(newNode) {
  const nodes = await getAllNodes();
  const relatedIds = findRelatedNodes(newNode, nodes).map((n) => n.id);

  const enrichedNewNode = {
    ...newNode,
    weak: false,
    relatedTo: relatedIds,
  };

  // Also update existing nodes to include back-references
  const updatedExisting = nodes.map((node) => {
    if (relatedIds.includes(node.id)) {
      const existingRelated = node.relatedTo || [];
      if (!existingRelated.includes(enrichedNewNode.id)) {
        return {
          ...node,
          relatedTo: [...existingRelated, enrichedNewNode.id],
        };
      }
    }
    return node;
  });

  updatedExisting.push(enrichedNewNode);
  await saveAllNodes(updatedExisting);
  return enrichedNewNode;
}

/**
 * Handle a captured selection - called by contextMenu.js
 * This is exported so contextMenu.js can call it directly
 */
export async function handleSelectionCaptured(text, sourceUrl) {
  const rawText = (text || '').trim();

  console.log('📝 handleSelectionCaptured called:', { textLength: rawText.length, sourceUrl });

  if (!rawText) {
    console.warn('⚠️ No text provided');
    return { success: false, error: 'No text selected.' };
  }

  try {
    console.log('🧠 Generating knowledge node...');
    const node = generateKnowledgeNode(rawText, sourceUrl);
    console.log('✅ Node generated:', node);

    await addNode(node);
    console.log('💾 Node saved successfully');

    // Show success notification
    chrome.notifications.create({
      type: 'basic',
      iconUrl: chrome.runtime.getURL('Assets/favicon_io/apple-touch-icon.png'),
      title: 'Added to Research Map',
      message: `Captured: ${node.mainConcept}`,
      silent: true
    });

    return { success: true, node };
  } catch (error) {
    console.error('❌ Error processing selection:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Update a single node by id.
 */
async function updateNode(updatedNode) {
  const nodes = await getAllNodes();
  const nextNodes = nodes.map((node) =>
    node.id === updatedNode.id ? { ...node, ...updatedNode } : node
  );
  await saveAllNodes(nextNodes);
}

/**
 * Find related nodes based on mainConcept and subConcept overlap.
 */
function findRelatedNodes(targetNode, nodes) {
  const targetTokens = new Set([
    (targetNode.mainConcept || '').toLowerCase(),
    ...(targetNode.subConcepts || []).map((s) => s.toLowerCase()),
  ].filter(Boolean));

  return nodes.filter((node) => {
    if (node.id === targetNode.id) return false;
    const tokens = new Set([
      (node.mainConcept || '').toLowerCase(),
      ...(node.subConcepts || []).map((s) => s.toLowerCase()),
    ].filter(Boolean));

    for (const t of targetTokens) {
      if (tokens.has(t)) return true;
    }
    return false;
  });
}

/**
 * Mark a node as weak when the user answers a quiz question incorrectly.
 */
async function markNodeWeak(nodeId) {
  const nodes = await getAllNodes();
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) return;

  node.weak = true;
  await updateNode(node);

  // After marking weak, attempt to scroll & highlight the original text.
  await focusTabAndHighlight(node);
}

/**
 * Focus or open a tab for the node's sourceUrl and ask the content script to highlight the text.
 */
async function focusTabAndHighlight(node) {
  const targetUrl = node.sourceUrl;
  if (!targetUrl) {
    console.log('⚠️ No sourceUrl for highlighting');
    return;
  }

  const highlightText = node.originalText || node.mainConcept || '';
  if (!highlightText) {
    console.log('⚠️ No text to highlight');
    return;
  }

  console.log('🔍 Looking for tab with URL:', targetUrl);

  const tabs = await new Promise((resolve) => {
    chrome.tabs.query({}, (allTabs) => {
      resolve(allTabs.filter((t) => t.url && t.url.startsWith(targetUrl)));
    });
  });

  if (tabs.length > 0) {
    const tab = tabs[0];
    console.log('✅ Found existing tab:', tab.id);
    chrome.tabs.update(tab.id, { active: true }, () => {
      chrome.tabs.sendMessage(tab.id, {
        type: 'HIGHLIGHT_TEXT',
        text: highlightText,
      }, (response) => {
        if (chrome.runtime.lastError) {
          console.log('⚠️ Could not highlight (content script not available):', chrome.runtime.lastError.message);
          console.log('💡 Tip: Refresh the page and try again');
        } else {
          console.log('✅ Highlight message sent');
        }
      });
    });
    return;
  }

  // No existing tab, open a new one and wait for it to finish loading
  console.log('📂 Opening new tab for:', targetUrl);
  chrome.tabs.create({ url: targetUrl, active: true }, (tab) => {
    if (!tab || !tab.id) return;
    const listener = (tabId, changeInfo) => {
      if (tabId === tab.id && changeInfo.status === 'complete') {
        chrome.tabs.onUpdated.removeListener(listener);
        console.log('✅ New tab loaded, sending highlight message');
        chrome.tabs.sendMessage(tab.id, {
          type: 'HIGHLIGHT_TEXT',
          text: highlightText,
        }, (response) => {
          if (chrome.runtime.lastError) {
            console.log('⚠️ Could not highlight:', chrome.runtime.lastError.message);
          } else {
            console.log('✅ Text highlighted in new tab');
          }
        });
      }
    };
    chrome.tabs.onUpdated.addListener(listener);
  });
}

// Handle messages from popup, contextMenu helper, and content scripts.
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Background received message:', message.type, sender);

  if (message.type === 'SELECTION_CAPTURED') {
    // From contextMenu.js after user chose "Add to Research Map".
    const rawText = (message.text || '').trim();
    const sourceUrl = message.sourceUrl || (sender.tab && sender.tab.url) || '';

    console.log('SELECTION_CAPTURED:', { textLength: rawText.length, sourceUrl });

    if (!rawText) {
      console.warn('No text provided in SELECTION_CAPTURED');
      sendResponse({ success: false, error: 'No text selected.' });
      return;
    }

    (async () => {
      try {
        console.log('Generating knowledge node...');
        const node = generateKnowledgeNode(rawText, sourceUrl);
        console.log('Node generated:', node);

        await addNode(node);
        console.log('Node saved successfully');

        // Show success notification
        chrome.notifications.create({
          type: 'basic',
          iconUrl: chrome.runtime.getURL('Assets/favicon_io/apple-touch-icon.png'),
          title: 'Added to Research Map',
          message: `Captured: ${node.mainConcept}`,
          silent: true
        });

        sendResponse({ success: true, node });
      } catch (error) {
        console.error('Error processing SELECTION_CAPTURED:', error);
        sendResponse({ success: false, error: error.message });
      }
    })();

    return true; // async response
  }

  if (message.type === 'GET_ALL_NODES') {
    (async () => {
      const nodes = await getAllNodes();
      sendResponse({ success: true, nodes });
    })();
    return true;
  }

  if (message.type === 'CLEAR_ALL_DATA') {
    (async () => {
      await saveAllNodes([]);
      sendResponse({ success: true });
    })();
    return true;
  }

  if (message.type === 'QUIZ_ANSWER_RESULT') {
    if (!message.correct && message.nodeId) {
      (async () => {
        await markNodeWeak(message.nodeId);
      })();
    }
    // No structured response needed
    return false;
  }

  if (message.type === 'OPEN_SIDEBAR') {
    console.log('📂 Opening sidebar...');
    // Open the side panel for the current/active tab
    (async () => {
      try {
        // Check if sidePanel API is available
        if (!chrome.sidePanel) {
          console.warn('⚠️ Side Panel API not available, opening as popup window instead');
          // Fallback: Open as popup window
          chrome.windows.create({
            url: chrome.runtime.getURL('research-map.html'),
            type: 'popup',
            width: 600,
            height: 800
          });
          sendResponse({ success: true, method: 'window' });
          return;
        }

        // Get the active tab
        const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });

        if (activeTab && activeTab.id) {
          console.log('✅ Opening sidebar for tab:', activeTab.id);
          await chrome.sidePanel.open({ tabId: activeTab.id });
          sendResponse({ success: true, method: 'sidePanel' });
        } else {
          console.error('❌ No active tab found');
          sendResponse({ success: false, error: 'No active tab' });
        }
      } catch (error) {
        console.error('❌ Error opening sidebar:', error);
        console.log('🔄 Trying fallback: opening as popup window');

        // Fallback: Open as popup window
        try {
          chrome.windows.create({
            url: chrome.runtime.getURL('research-map.html'),
            type: 'popup',
            width: 600,
            height: 800
          });
          sendResponse({ success: true, method: 'window-fallback' });
        } catch (fallbackError) {
          console.error('❌ Fallback also failed:', fallbackError);
          sendResponse({ success: false, error: fallbackError.message });
        }
      }
    })();
    return true;
  }

  return false;
});

// ============================================================================
// Context Menu Setup
// ============================================================================

const MENU_ID = 'instant-research-add-node';

/**
 * Create the custom context menu item on install/update.
 */
function createContextMenu() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: 'Add to Research Map',
      contexts: ['selection'],
    });
    console.log('📋 Context menu created!');
  });
}

chrome.runtime.onInstalled.addListener((details) => {
  console.log('🔧 Extension installed/updated');
  createContextMenu();

  // Open onboarding page on fresh install
  if (details.reason === 'install') {
    console.log('🎉 First time install - opening onboarding page');
    chrome.tabs.create({
      url: chrome.runtime.getURL('onboarding.html')
    });
  }

  // Set up uninstall URL for feedback
  // Note: Chrome requires a web URL (https://), not a chrome-extension:// URL
  // You should host the feedback page on your website or use a service like Google Forms
  // For now, we'll use a placeholder - replace with your actual feedback page URL
  const feedbackUrl = 'https://braindock.com/feedback'; // TODO: Replace with your actual feedback URL

  chrome.runtime.setUninstallURL(feedbackUrl, () => {
    if (chrome.runtime.lastError) {
      console.warn('⚠️ Could not set uninstall URL:', chrome.runtime.lastError.message);
      // Fallback: use a web-hosted feedback page if you have one
      // chrome.runtime.setUninstallURL('https://braindock.com/feedback');
    } else {
      console.log('✅ Uninstall URL set to:', feedbackUrl);
    }
  });
});

/**
 * When user clicks the menu, capture the selection
 */
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== MENU_ID || !tab || tab.id === undefined) {
    console.log('⚠️ Context menu clicked but conditions not met:', { menuItemId: info.menuItemId, tab });
    return;
  }

  console.log('📋 Context menu clicked for tab:', tab.id);

  // Try to get selection from content script
  chrome.tabs.sendMessage(
    tab.id,
    { type: 'GET_SELECTION' },
    (response) => {
      // Check for errors (content script not loaded)
      if (chrome.runtime.lastError) {
        console.log('⚠️ Content script not available:', chrome.runtime.lastError.message);
        console.log('📌 Using fallback selection from context menu');

        // Use the selection from context menu info as fallback
        const text = info.selectionText || '';
        if (text) {
          console.log('📝 Fallback text length:', text.length);
          handleSelectionCaptured(text, tab.url || '');
        } else {
          console.error('❌ No selection text available');
        }
        return;
      }

      // Got response from content script
      const text = response && response.text ? response.text : '';
      const sourceUrl = response && response.sourceUrl ? response.sourceUrl : tab.url || '';

      console.log('📨 Got selection from content script, length:', text.length);
      handleSelectionCaptured(text, sourceUrl);
    }
  );
});
