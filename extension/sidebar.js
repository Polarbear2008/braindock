const searchInput = document.getElementById('searchInput');
const domainFilter = document.getElementById('domainFilter');
const nodeList = document.getElementById('nodeList');
const weakNodeList = document.getElementById('weakNodeList');

let allNodes = [];

console.log('🗺️ Sidebar script loaded!');

/**
 * Load all nodes from background.
 */
function loadNodes() {
  console.log('📡 Requesting nodes from background...');
  chrome.runtime.sendMessage({ type: 'GET_ALL_NODES' }, (response) => {
    if (!response || !response.success) {
      console.error('❌ Failed to load nodes:', response);
      nodeList.textContent = 'Failed to load nodes.';
      return;
    }
    console.log('✅ Nodes loaded:', response.nodes.length);
    allNodes = response.nodes || [];
    render();
  });
}

/**
 * Render nodes into the sidebar using current filters.
 */
function render() {
  const query = (searchInput.value || '').toLowerCase();
  const domain = domainFilter.value || 'all';

  const matchesFilter = (node) => {
    const inDomain = domain === 'all' || node.domain === domain;
    const text = `${node.mainConcept} ${node.summary}`.toLowerCase();
    const inSearch = !query || text.includes(query);
    return inDomain && inSearch;
  };

  const regularNodes = allNodes.filter((n) => !n.weak && matchesFilter(n));
  const weakNodes = allNodes.filter((n) => n.weak && matchesFilter(n));

  nodeList.innerHTML = '';
  weakNodeList.innerHTML = '';

  if (!regularNodes.length) {
    const emptyState = document.createElement('div');
    emptyState.className = 'irm-empty-state';
    emptyState.innerHTML = '<p>No nodes yet.</p><p>Highlight text and use "Add to Research Map".</p>';
    nodeList.appendChild(emptyState);
  } else {
    regularNodes.forEach((node) => {
      nodeList.appendChild(renderNodeCard(node));
    });
  }

  if (!weakNodes.length) {
    const emptyState = document.createElement('div');
    emptyState.className = 'irm-empty-state';
    emptyState.innerHTML = '<p>No weak nodes.</p><p>Great job remembering things! 🎉</p>';
    weakNodeList.appendChild(emptyState);
  } else {
    weakNodes.forEach((node) => {
      const card = renderNodeCard(node);
      card.classList.add('weak');
      weakNodeList.appendChild(card);
    });
  }
}

/**
 * Render a single node as a card.
 */
function renderNodeCard(node) {
  const card = document.createElement('div');
  card.className = 'irm-card irm-node-card';

  const title = document.createElement('h3');
  title.textContent = node.mainConcept || 'Untitled concept';
  card.appendChild(title);

  const meta = document.createElement('div');
  meta.className = 'irm-meta';
  meta.setAttribute('data-domain', node.domain || 'general');
  meta.textContent = node.domain || 'general';
  card.appendChild(meta);

  const summary = document.createElement('p');
  summary.textContent = node.summary || '';
  card.appendChild(summary);

  // Add key insight if available
  if (node.keyInsight) {
    const insight = document.createElement('div');
    insight.className = 'irm-key-insight';
    insight.textContent = '💡 ' + node.keyInsight;
    card.appendChild(insight);
  }

  if (Array.isArray(node.subConcepts) && node.subConcepts.length) {
    const subs = document.createElement('p');
    subs.className = 'irm-subconcepts';
    subs.textContent = 'Sub-concepts: ' + node.subConcepts.join(', ');
    card.appendChild(subs);
  }

  if (Array.isArray(node.relatedTo) && node.relatedTo.length) {
    const related = document.createElement('p');
    related.className = 'irm-related';
    const names = node.relatedTo
      .map((id) => allNodes.find((n) => n.id === id))
      .filter(Boolean)
      .map((n) => n.mainConcept);
    if (names.length) {
      related.textContent = 'Related: ' + names.join(' · ');
      card.appendChild(related);
    }
  }

  return card;
}

searchInput.addEventListener('input', render);

domainFilter.addEventListener('change', render);

loadNodes();
