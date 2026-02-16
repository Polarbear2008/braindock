import { extractPageContent } from './openai-service.js';

const openSidePanelBtn = document.getElementById('openSidePanelBtn');
const openDashboardBtn = document.getElementById('openDashboardBtn');
const generateQuizHighlightsBtn = document.getElementById('generateQuizHighlightsBtn');
const generateQuizPageBtn = document.getElementById('generateQuizPageBtn');
const clearDataBtn = document.getElementById('clearDataBtn');

// Open Dashboard (New Tab)
if (openDashboardBtn) {
  openDashboardBtn.addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('newtab.html') });
    window.close();
  });
}

// Open Side Panel
openSidePanelBtn.addEventListener('click', async () => {
  // Opening side panel programmatically requires user gesture, which click is.
  // However, chrome.sidePanel.open requires a tabId or windowId.
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab) {
    chrome.sidePanel.open({ tabId: tab.id });
    window.close();
  }
});

// Generate Quiz (Highlights) -> Open Side Panel & Trigger
generateQuizHighlightsBtn.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab) {
    // Set pending action in storage
    await chrome.storage.local.set({ pendingAction: 'GENERATE_QUIZ_HIGHLIGHTS' });

    // Open side panel
    await chrome.sidePanel.open({ tabId: tab.id });
    window.close();
  }
});

// Generate Quiz (Page) -> Open Side Panel & Trigger
generateQuizPageBtn.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab) {
    // Set pending action in storage
    await chrome.storage.local.set({ pendingAction: 'GENERATE_QUIZ_PAGE' });

    // Open side panel
    await chrome.sidePanel.open({ tabId: tab.id });
    window.close();
  }
});

clearDataBtn.addEventListener('click', () => {
  if (confirm('Clear all data?')) {
    chrome.runtime.sendMessage({ type: 'CLEAR_ALL_DATA' });
    window.close();
  }
});
