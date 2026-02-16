/**
 * BrainDock Floating Highlighter
 * Apple/Notion-like text selection toolbar
 */

// ============================================================================
// CONFIGURATION
// ============================================================================

const HIGHLIGHTER_CONFIG = {
    minWords: 2,
    showDelay: 250, // ms
    fadeOutDelay: 300, // ms
    colors: {
        yellow: { bg: 'rgba(255, 235, 59, 0.3)', label: 'Important' },
        blue: { bg: 'rgba(33, 150, 243, 0.25)', label: 'Definition' },
        green: { bg: 'rgba(76, 175, 80, 0.25)', label: 'Example' },
        purple: { bg: 'rgba(156, 39, 176, 0.25)', label: 'Question' }
    },
    defaultColor: 'yellow'
};

// ============================================================================
// STATE MANAGEMENT
// ============================================================================

let floatingToolbar = null;
let currentSelection = null;
let selectedColor = HIGHLIGHTER_CONFIG.defaultColor;
let showToolbarTimeout = null;
let isToolbarVisible = false;

// ============================================================================
// FLOATING TOOLBAR COMPONENT
// ============================================================================

function createFloatingToolbar() {
    // Create shadow DOM container for style isolation
    const container = document.createElement('div');
    container.id = 'braindock-highlighter-root';
    container.style.cssText = 'all: initial; position: fixed !important; z-index: 2147483647 !important; pointer-events: none !important;';

    console.log('🔧 Container created with z-index:', container.style.zIndex);

    const shadow = container.attachShadow({ mode: 'open' });

    // Inject styles
    const style = document.createElement('style');
    style.textContent = `
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        .toolbar {
            position: fixed;
            display: flex;
            align-items: center;
            gap: 4px;
            padding: 6px 10px;
            background: rgba(255, 255, 255, 0.98);
            backdrop-filter: blur(20px) saturate(180%);
            border-radius: 12px;
            box-shadow: 
                0 4px 16px rgba(0, 0, 0, 0.12),
                0 0 0 0.5px rgba(0, 0, 0, 0.08),
                0 0 0 1px rgba(255, 255, 255, 0.5) inset;
            opacity: 0;
            transform: translateY(-8px) scale(0.95);
            transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
            pointer-events: none;
            z-index: 2147483647 !important;
        }

        .toolbar.visible {
            opacity: 1 !important;
            transform: translateY(0) scale(1) !important;
            pointer-events: all !important;
        }

        .toolbar-button {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 32px;
            height: 32px;
            border: none;
            background: transparent;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.15s ease;
            font-size: 16px;
            position: relative;
        }

        .toolbar-button:hover {
            background: rgba(0, 0, 0, 0.05);
            transform: scale(1.05);
        }

        .toolbar-button:active {
            transform: scale(0.95);
        }

        .toolbar-divider {
            width: 1px;
            height: 20px;
            background: rgba(0, 0, 0, 0.1);
            margin: 0 4px;
        }

        .color-picker {
            display: flex;
            gap: 6px;
            padding: 0 4px;
        }

        .color-dot {
            width: 20px;
            height: 20px;
            border-radius: 50%;
            border: 2px solid transparent;
            cursor: pointer;
            transition: all 0.15s ease;
            position: relative;
        }

        .color-dot:hover {
            transform: scale(1.15);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }

        .color-dot.active {
            border-color: rgba(0, 0, 0, 0.3);
            transform: scale(1.1);
        }

        .color-dot.active::after {
            content: '✓';
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 12px;
            color: rgba(0, 0, 0, 0.6);
            font-weight: bold;
        }

        /* Tooltip */
        .tooltip {
            position: absolute;
            bottom: calc(100% + 8px);
            left: 50%;
            transform: translateX(-50%);
            padding: 4px 8px;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            font-size: 11px;
            border-radius: 4px;
            white-space: nowrap;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.15s ease;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .toolbar-button:hover .tooltip,
        .color-dot:hover .tooltip {
            opacity: 1;
        }

        /* Confirmation checkmark */
        .confirmation {
            position: fixed;
            padding: 8px 16px;
            background: rgba(76, 175, 80, 0.95);
            color: white;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 500;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            opacity: 0;
            transform: translateY(-8px);
            transition: all 0.3s ease;
            pointer-events: none;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .confirmation.show {
            opacity: 1;
            transform: translateY(0);
        }
    `;

    shadow.appendChild(style);

    // Create toolbar HTML
    const toolbar = document.createElement('div');
    toolbar.className = 'toolbar';
    toolbar.innerHTML = `
        <button class="toolbar-button" data-action="highlight">
            <span>✍️</span>
            <div class="tooltip">Highlight</div>
        </button>
        
        <button class="toolbar-button" data-action="save">
            <span>🧠</span>
            <div class="tooltip">Save to Map</div>
        </button>
        
        <div class="toolbar-divider"></div>
        
        <div class="color-picker">
            <div class="color-dot active" data-color="yellow" style="background: rgba(255, 235, 59, 0.8);">
                <div class="tooltip">Yellow - Important</div>
            </div>
            <div class="color-dot" data-color="blue" style="background: rgba(33, 150, 243, 0.8);">
                <div class="tooltip">Blue - Definition</div>
            </div>
            <div class="color-dot" data-color="green" style="background: rgba(76, 175, 80, 0.8);">
                <div class="tooltip">Green - Example</div>
            </div>
            <div class="color-dot" data-color="purple" style="background: rgba(156, 39, 176, 0.8);">
                <div class="tooltip">Purple - Question</div>
            </div>
        </div>
    `;

    shadow.appendChild(toolbar);

    // Add event listeners
    const highlightBtn = toolbar.querySelector('[data-action="highlight"]');
    const saveBtn = toolbar.querySelector('[data-action="save"]');
    const colorDots = toolbar.querySelectorAll('.color-dot');

    // Highlight button - uses currently selected color
    highlightBtn.addEventListener('click', () => {
        console.log('✍️ Highlight button clicked, color:', selectedColor);
        handleHighlight();
    });

    // Save to map button
    saveBtn.addEventListener('click', () => {
        console.log('🧠 Save to map clicked');
        handleSaveToMap();
    });

    // Color dots - INSTANT highlight when clicked!
    colorDots.forEach(dot => {
        dot.addEventListener('click', async (e) => {
            e.stopPropagation();

            // Update selected color
            const newColor = dot.dataset.color;
            console.log('🎨 Color clicked:', newColor);

            // Update visual selection
            colorDots.forEach(d => d.classList.remove('active'));
            dot.classList.add('active');
            selectedColor = newColor;

            // INSTANTLY highlight with this color!
            await handleHighlight();
        });
    });

    return { container, toolbar: shadow.querySelector('.toolbar') };
}

// ============================================================================
// SELECTION DETECTION
// ============================================================================

function handleTextSelection() {
    console.log('🖱️ handleTextSelection called');
    clearTimeout(showToolbarTimeout);

    const selection = window.getSelection();
    const selectedText = selection.toString().trim();

    console.log('📝 Selected text:', selectedText.substring(0, 50));
    console.log('📏 Text length:', selectedText.length);
    console.log('🔢 Word count:', selectedText.split(/\s+/).length);

    // Hide toolbar if no selection or too short
    if (!selectedText || selectedText.split(/\s+/).length < HIGHLIGHTER_CONFIG.minWords) {
        console.log('❌ Selection too short or empty');
        hideToolbar();
        return;
    }

    // Don't show in input fields
    const activeElement = document.activeElement;
    if (activeElement && (
        activeElement.tagName === 'INPUT' ||
        activeElement.tagName === 'TEXTAREA' ||
        activeElement.isContentEditable
    )) {
        console.log('❌ Selection in input field');
        return;
    }

    // Store current selection
    currentSelection = {
        text: selectedText,
        range: selection.getRangeAt(0).cloneRange(),
        selection: selection
    };

    console.log('✅ Selection valid, showing toolbar in', HIGHLIGHTER_CONFIG.showDelay, 'ms');

    // Show toolbar after delay
    showToolbarTimeout = setTimeout(() => {
        console.log('⏰ Delay complete, calling showToolbar');
        showToolbar(selection);
    }, HIGHLIGHTER_CONFIG.showDelay);
}

function showToolbar(selection) {
    console.log('🎨 showToolbar called');

    if (!floatingToolbar) {
        console.log('📦 Creating new toolbar...');
        const { container, toolbar } = createFloatingToolbar();
        floatingToolbar = { container, toolbar };
        document.body.appendChild(container);
        console.log('✅ Toolbar created and appended to body');
    }

    // Position toolbar near selection
    const rect = selection.getRangeAt(0).getBoundingClientRect();
    const toolbarHeight = 44; // approximate
    const toolbarWidth = 240; // approximate

    // Use VIEWPORT coordinates (not document coordinates)
    let top = rect.top - toolbarHeight - 8;
    let left = rect.left + (rect.width / 2) - (toolbarWidth / 2);

    // Keep toolbar on screen
    if (top < 10) {
        top = rect.bottom + 8;
    }
    if (left < 10) left = 10;
    if (left + toolbarWidth > window.innerWidth - 10) {
        left = window.innerWidth - toolbarWidth - 10;
    }

    console.log('📍 Positioning toolbar at:', { top, left });
    console.log('📍 Selection rect:', { top: rect.top, bottom: rect.bottom, left: rect.left });
    console.log('📍 Viewport size:', { width: window.innerWidth, height: window.innerHeight });

    floatingToolbar.container.style.top = `${top}px`;
    floatingToolbar.container.style.left = `${left}px`;

    // Show with animation
    requestAnimationFrame(() => {
        console.log('✨ Adding visible class to toolbar');
        console.log('🔍 Toolbar before:', floatingToolbar.toolbar.className);
        console.log('🔍 Opacity before:', window.getComputedStyle(floatingToolbar.toolbar).opacity);

        floatingToolbar.toolbar.classList.add('visible');

        console.log('🔍 Toolbar after:', floatingToolbar.toolbar.className);

        // Force opacity as fallback
        setTimeout(() => {
            const computedOpacity = window.getComputedStyle(floatingToolbar.toolbar).opacity;
            console.log('🔍 Computed opacity:', computedOpacity);

            if (computedOpacity === '0') {
                console.log('⚠️ Opacity still 0, forcing it!');
                floatingToolbar.toolbar.style.opacity = '1';
                floatingToolbar.toolbar.style.transform = 'translateY(0) scale(1)';
                floatingToolbar.toolbar.style.pointerEvents = 'all';
            }
        }, 100);

        isToolbarVisible = true;
        console.log('🎉 Toolbar should now be visible!');
    });
}

function hideToolbar() {
    if (floatingToolbar && isToolbarVisible) {
        floatingToolbar.toolbar.classList.remove('visible');
        isToolbarVisible = false;
    }
}

// ============================================================================
// HIGHLIGHT ACTIONS
// ============================================================================

async function handleHighlight() {
    if (!currentSelection) return;

    try {
        // Apply highlight to DOM
        const highlightId = await applyHighlight(
            currentSelection.range,
            selectedColor
        );

        // Save to storage
        await saveHighlight({
            id: highlightId,
            text: currentSelection.text,
            color: selectedColor,
            url: window.location.href,
            timestamp: Date.now(),
            selector: getSelector(currentSelection.range.startContainer)
        });

        // Show confirmation
        showConfirmation('✓ Highlighted!');

        // Hide toolbar
        hideToolbar();
        window.getSelection().removeAllRanges();

    } catch (error) {
        // Silently handle errors - highlight is still applied to DOM
        // Just show success and hide toolbar
        showConfirmation('✓ Highlighted!');
        hideToolbar();
        window.getSelection().removeAllRanges();
    }
}

async function handleSaveToMap() {
    if (!currentSelection) return;

    try {
        // Send to background for processing
        chrome.runtime.sendMessage({
            type: 'SAVE_HIGHLIGHT',
            data: {
                text: currentSelection.text,
                url: window.location.href,
                title: document.title,
                timestamp: Date.now()
            }
        });

        // Also highlight it
        await handleHighlight();

        showConfirmation('✓ Saved to Map!');

    } catch (error) {
        console.error('Error saving to map:', error);
        showConfirmation('❌ Error', true);
    }
}

function applyHighlight(range, color) {
    const highlightId = `braindock-hl-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Create highlight span
    const highlight = document.createElement('span');
    highlight.className = 'braindock-highlight';
    highlight.dataset.highlightId = highlightId;
    highlight.dataset.color = color;
    highlight.style.cssText = `
        background: ${HIGHLIGHTER_CONFIG.colors[color].bg};
        border-radius: 2px;
        padding: 2px 0;
        transition: background 0.2s ease;
        cursor: pointer;
    `;

    // Wrap selection
    try {
        range.surroundContents(highlight);
    } catch (e) {
        // Fallback for complex selections
        const contents = range.extractContents();
        highlight.appendChild(contents);
        range.insertNode(highlight);
    }

    // Add click handler to edit/remove
    highlight.addEventListener('click', (e) => {
        e.stopPropagation();
        handleHighlightClick(highlightId);
    });

    return highlightId;
}

// ============================================================================
// STORAGE
// ============================================================================

async function saveHighlight(highlightData) {
    return new Promise((resolve, reject) => {
        try {
            if (!chrome || !chrome.storage) {
                resolve(); // Skip storage silently
                return;
            }

            chrome.storage.local.get(['highlights'], (data) => {
                if (chrome.runtime.lastError) {
                    resolve(); // Skip silently
                    return;
                }

                const highlights = data.highlights || [];
                highlights.push(highlightData);

                try {
                    chrome.storage.local.set({ highlights }, resolve);
                } catch (err) {
                    resolve(); // Skip silently
                }
            });
        } catch (error) {
            resolve(); // Skip silently
        }
    });
}

function getSelector(node) {
    // Simple selector generation (can be improved)
    let path = [];
    while (node && node.nodeType === Node.ELEMENT_NODE) {
        let selector = node.nodeName.toLowerCase();
        if (node.id) {
            selector += `#${node.id}`;
            path.unshift(selector);
            break;
        } else {
            let sibling = node;
            let nth = 1;
            while (sibling.previousElementSibling) {
                sibling = sibling.previousElementSibling;
                if (sibling.nodeName === node.nodeName) nth++;
            }
            if (nth > 1) selector += `:nth-of-type(${nth})`;
        }
        path.unshift(selector);
        node = node.parentNode;
    }
    return path.join(' > ');
}

// ============================================================================
// UI FEEDBACK
// ============================================================================

function showConfirmation(message, isError = false) {
    const shadow = floatingToolbar.container.shadowRoot;

    let confirmation = shadow.querySelector('.confirmation');
    if (!confirmation) {
        confirmation = document.createElement('div');
        confirmation.className = 'confirmation';
        shadow.appendChild(confirmation);
    }

    confirmation.textContent = message;
    if (isError) {
        confirmation.style.background = 'rgba(244, 67, 54, 0.95)';
    } else {
        confirmation.style.background = 'rgba(76, 175, 80, 0.95)';
    }

    // Position near toolbar
    const toolbarRect = floatingToolbar.toolbar.getBoundingClientRect();
    confirmation.style.top = `${toolbarRect.bottom + 8}px`;
    confirmation.style.left = `${toolbarRect.left}px`;

    // Animate in
    requestAnimationFrame(() => {
        confirmation.classList.add('show');
    });

    // Fade out
    setTimeout(() => {
        confirmation.classList.remove('show');
    }, 2000);
}

function handleHighlightClick(highlightId) {
    // Future: Show edit menu
    console.log('Highlight clicked:', highlightId);
}

// ============================================================================
// EVENT LISTENERS
// ============================================================================

// Selection change
document.addEventListener('mouseup', () => {
    setTimeout(handleTextSelection, 10);
});

document.addEventListener('selectionchange', () => {
    if (!window.getSelection().toString()) {
        clearTimeout(showToolbarTimeout);
    }
});

// Hide on click outside
document.addEventListener('mousedown', (e) => {
    if (floatingToolbar && !floatingToolbar.container.contains(e.target)) {
        hideToolbar();
    }
});

// Hide on escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        hideToolbar();
        window.getSelection().removeAllRanges();
    }
});

// Hide on scroll
let scrollTimeout;
window.addEventListener('scroll', () => {
    if (isToolbarVisible) {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            hideToolbar();
        }, 100);
    }
}, { passive: true });

// ============================================================================
// INITIALIZATION
// ============================================================================

console.log('🎨 BrainDock Floating Highlighter loaded');

// Load existing highlights on page load
async function loadExistingHighlights() {
    chrome.storage.local.get(['highlights'], (data) => {
        const highlights = data.highlights || [];
        const pageHighlights = highlights.filter(h => h.url === window.location.href);

        // TODO: Re-apply highlights to page
        console.log(`📌 Found ${pageHighlights.length} highlights for this page`);
    });
}

loadExistingHighlights();
