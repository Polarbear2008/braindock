import { generateQuizFromHighlights, generateQuizWithAI } from './openai-service.js';

// Elements
const nodeList = document.getElementById('nodeList');
const weakNodeList = document.getElementById('weakNodeList');
const searchInput = document.getElementById('searchInput');
const domainFilter = document.getElementById('domainFilter');
const quizSection = document.getElementById('quizSection');
const quizContainer = document.getElementById('quizContainer');

let allNodes = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadNodes();
    setupListeners();
    checkPendingAction();
    setupActionButtons();
});

function setupActionButtons() {
    const generateQuizBtn = document.getElementById('generateQuizBtn');
    const refreshNodesBtn = document.getElementById('refreshNodesBtn');
    const closeQuizBtn = document.getElementById('closeQuizBtn');

    if (generateQuizBtn) {
        generateQuizBtn.addEventListener('click', () => {
            startQuiz('highlights');
        });
    }

    if (refreshNodesBtn) {
        refreshNodesBtn.addEventListener('click', () => {
            loadNodes();
        });
    }

    if (closeQuizBtn) {
        closeQuizBtn.addEventListener('click', () => {
            const quizSection = document.getElementById('quizSection');
            if (quizSection) {
                quizSection.style.display = 'none';
            }
        });
    }
}


async function checkPendingAction() {
    const data = await chrome.storage.local.get(['pendingAction']);
    if (data.pendingAction) {
        console.log('Found pending action:', data.pendingAction);

        // Clear it immediately
        await chrome.storage.local.remove(['pendingAction']);

        // Ensure nodes are loaded first
        await loadNodes();

        if (data.pendingAction === 'GENERATE_QUIZ_HIGHLIGHTS') {
            startQuiz('highlights');
        } else if (data.pendingAction === 'GENERATE_QUIZ_PAGE') {
            startQuiz('page');
        }
    }
}

function setupListeners() {
    searchInput.addEventListener('input', renderNodes);
    domainFilter.addEventListener('change', renderNodes);

    // Listen for messages from popup to trigger actions
    chrome.runtime.onMessage.addListener((msg) => {
        if (msg.type === 'GENERATE_QUIZ_HIGHLIGHTS') {
            startQuiz('highlights');
        } else if (msg.type === 'GENERATE_QUIZ_PAGE') {
            startQuiz('page');
        } else if (msg.type === 'REFRESH_NODES') {
            loadNodes();
        }
    });

    // Listen for storage changes to automatically update when nodes are added/deleted
    chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName === 'local' && changes.researchNodes) {
            console.log('📦 Nodes changed, reloading...');
            loadNodes();

            // Clear quiz if it's currently displayed
            if (quizSection && quizSection.style.display !== 'none') {
                quizSection.style.display = 'none';
                quizContainer.innerHTML = '';
                console.log('🧹 Quiz cleared due to data change');
            }
        }

        // 🔥 FIX: Listen for pendingAction changes (when sidebar is already open)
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
}

function loadNodes() {
    return new Promise((resolve) => {
        chrome.runtime.sendMessage({ type: 'GET_ALL_NODES' }, (response) => {
            if (response && response.success) {
                allNodes = response.nodes || [];
                renderNodes();
                updateStats();
            }
            resolve(allNodes);
        });
    });
}

function updateStats() {
    const totalConceptsEl = document.getElementById('totalConceptsCount');
    const masteryPercentageEl = document.getElementById('masteryPercentage');

    if (totalConceptsEl) {
        totalConceptsEl.textContent = allNodes.length;
    }

    if (masteryPercentageEl) {
        const weak = allNodes.filter(n => n.weak).length;
        const mastery = allNodes.length > 0 ? Math.round(((allNodes.length - weak) / allNodes.length) * 100) : 0;
        masteryPercentageEl.textContent = `${mastery}%`;
    }
}

function renderNodes() {
    const query = searchInput.value.toLowerCase();
    const domain = domainFilter.value;

    const filtered = allNodes.filter(n => {
        const matchText = (n.mainConcept + n.summary).toLowerCase().includes(query);
        const matchDomain = domain === 'all' || n.domain === domain;
        return matchText && matchDomain;
    });

    const regular = filtered.filter(n => !n.weak);
    const weak = filtered.filter(n => n.weak);

    nodeList.innerHTML = regular.length ? '' : '<div class="irm-list-placeholder">No nodes found</div>';
    regular.forEach(n => nodeList.appendChild(createNodeCard(n)));

    weakNodeList.innerHTML = weak.length ? '' : '<div class="irm-list-placeholder">No weak nodes</div>';
    weak.forEach(n => weakNodeList.appendChild(createNodeCard(n, true)));
}

function createNodeCard(node, isWeak = false) {
    const card = document.createElement('div');
    card.className = `irm-card ${isWeak ? 'weak' : ''}`;
    card.setAttribute('data-domain', node.domain || 'general');

    const domainBar = document.createElement('div');
    domainBar.className = 'irm-card-domain-bar';
    card.appendChild(domainBar);

    const content = document.createElement('div');
    content.className = 'irm-card-content';

    const domainLabel = document.createElement('span');
    domainLabel.className = 'irm-card-domain-label';
    domainLabel.textContent = node.domain || 'General';
    content.appendChild(domainLabel);

    const title = document.createElement('h3');
    title.className = 'irm-card-title';
    title.textContent = node.mainConcept;
    content.appendChild(title);

    const text = document.createElement('p');
    text.className = 'irm-card-text';
    text.textContent = node.summary;
    content.appendChild(text);

    if (node.subConcepts && node.subConcepts.length) {
        const chips = document.createElement('div');
        chips.className = 'irm-chips';
        node.subConcepts.forEach(sub => {
            const chip = document.createElement('span');
            chip.className = 'irm-chip';
            chip.textContent = sub;
            chips.appendChild(chip);
        });
        content.appendChild(chips);
    }

    card.appendChild(content);
    return card;
}

// Quiz Logic
async function startQuiz(type) {
    // Show quiz section
    quizSection.style.display = 'block';
    quizContainer.innerHTML = '<div class="irm-list-placeholder">Generating Quiz...</div>';

    // Scroll to quiz
    quizSection.scrollIntoView({ behavior: 'smooth' });

    try {
        let questions = [];
        let quizMetadata = { type }; // Store quiz type and source info

        if (type === 'highlights') {
            if (allNodes.length === 0) throw new Error("No highlights to quiz on.");
            questions = await generateQuizFromHighlights(allNodes);
            quizMetadata.source = 'highlights';

            // Try to match questions to nodes for better review functionality
            // This is a best-effort mapping based on content similarity
            questions = questions.map((q, idx) => {
                // Strategy 1: Find exact mainConcept match
                let matchingNode = allNodes.find(n =>
                    n.mainConcept && q.question.toLowerCase().includes(n.mainConcept.toLowerCase())
                );

                // Strategy 2: Find partial mainConcept match (reverse)
                if (!matchingNode) {
                    matchingNode = allNodes.find(n =>
                        n.mainConcept && n.mainConcept.toLowerCase().includes(q.question.toLowerCase().split(' ').slice(0, 3).join(' '))
                    );
                }

                // Strategy 3: Match based on summary
                if (!matchingNode) {
                    matchingNode = allNodes.find(n =>
                        n.summary && q.question.toLowerCase().includes(n.summary.toLowerCase().substring(0, 30))
                    );
                }

                // Strategy 4: Match based on original text
                if (!matchingNode) {
                    matchingNode = allNodes.find(n =>
                        n.originalText && q.question.toLowerCase().includes(n.originalText.toLowerCase().substring(0, 30))
                    );
                }

                // Fallback: Round-robin assignment
                if (!matchingNode) {
                    matchingNode = allNodes[idx % allNodes.length];
                    console.warn('⚠️ Could not find exact match for question, using fallback:', q.question.substring(0, 50));
                }

                console.log('✅ Matched question to node:', {
                    question: q.question.substring(0, 50),
                    nodeId: matchingNode?.id,
                    mainConcept: matchingNode?.mainConcept
                });

                return {
                    ...q,
                    nodeId: matchingNode?.id,
                    sourceUrl: matchingNode?.sourceUrl,
                    originalText: matchingNode?.originalText,
                    mainConcept: matchingNode?.mainConcept
                };
            });
        } else {
            // For page quiz, get active tab content
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (!tab) throw new Error("No active tab.");

            // Define extraction function inline to ensure it's serialized correctly
            function getPageContent() {
                const mainContent =
                    document.querySelector('main')?.innerText ||
                    document.querySelector('article')?.innerText ||
                    document.querySelector('[role="main"]')?.innerText ||
                    document.body?.innerText ||
                    '';

                return {
                    content: mainContent.replace(/\s+/g, ' ').trim(),
                    title: document.title,
                    url: window.location.href
                };
            }

            const results = await chrome.scripting.executeScript({
                target: { tabId: tab.id },
                func: getPageContent
            });

            if (!results[0]?.result) throw new Error("Could not read page content. Try refreshing the page.");

            const { content, title, url } = results[0].result;
            if (!content || content.length < 50) throw new Error("Page content is too short to generate a quiz.");

            questions = await generateQuizWithAI(content, title, url);

            // Attach source metadata to each question for review feature
            quizMetadata.source = 'page';
            quizMetadata.url = url;
            quizMetadata.title = title;
            quizMetadata.content = content;

            // Add metadata to each question
            questions = questions.map(q => ({
                ...q,
                sourceUrl: url,
                sourceTitle: title,
                sourceContent: content.substring(0, 500) // Store snippet for text search
            }));
        }

        renderQuiz(questions, quizMetadata);

    } catch (e) {
        console.error("Quiz Generation Error:", e);
        quizContainer.innerHTML = `
            <div class="irm-list-placeholder error" style="color: #DC2626; background: #FEF2F2; border: 1px solid #FECACA;">
                <strong>Error generating quiz:</strong><br>
                ${e.message}<br><br>
                <small>Check console for details.</small>
            </div>`;
    }
}


function renderQuiz(questions, metadata = {}) {
    quizContainer.innerHTML = '';
    questions.forEach((q, idx) => {
        const card = document.createElement('div');
        card.className = 'irm-quiz-card';

        const title = document.createElement('div');
        title.className = 'irm-quiz-question';
        title.textContent = `${idx + 1}. ${q.question}`;
        card.appendChild(title);

        const optionsDiv = document.createElement('div');
        q.options.forEach((opt, i) => {
            const option = document.createElement('div');
            option.className = 'irm-quiz-option';
            option.textContent = opt;
            option.onclick = () => {
                // Clear previous selection
                optionsDiv.querySelectorAll('.irm-quiz-option').forEach(el => el.classList.remove('selected'));
                option.classList.add('selected');
            };
            optionsDiv.appendChild(option);
        });
        card.appendChild(optionsDiv);

        const btn = document.createElement('button');
        btn.className = 'irm-check-btn';
        btn.textContent = 'Check Answer';
        btn.onclick = () => {
            const selected = optionsDiv.querySelector('.selected');
            if (!selected) return;

            const selectedText = selected.textContent;
            const isCorrect = selectedText === q.options[q.correctAnswer];

            selected.classList.remove('selected');
            selected.classList.add(isCorrect ? 'correct' : 'incorrect');

            if (!isCorrect) {
                // Highlight correct one
                const correctOpt = optionsDiv.children[q.correctAnswer];
                correctOpt.classList.add('correct');

                // Mark node as weak if it has a nodeId
                if (q.nodeId) {
                    chrome.runtime.sendMessage({
                        type: 'QUIZ_ANSWER_RESULT',
                        nodeId: q.nodeId,
                        correct: false,
                    });
                    console.log('📍 Marked node as weak:', q.nodeId);
                }

                // Add Review button - THE MAGIC! ✨
                const reviewBtn = document.createElement('button');
                reviewBtn.className = 'irm-check-btn';
                reviewBtn.style.background = 'linear-gradient(135deg, hsl(199, 89%, 48%), hsl(199, 89%, 38%))';
                reviewBtn.style.marginTop = '12px';
                reviewBtn.innerHTML = '🔍 Review Concept';
                reviewBtn.onclick = async () => {
                    await reviewConcept(q, reviewBtn);
                };

                // Replace check button with review button
                btn.style.display = 'none';
                card.appendChild(reviewBtn);
            }

            btn.disabled = true;
            btn.textContent = isCorrect ? 'Correct!' : 'Incorrect';
        };
        card.appendChild(btn);

        quizContainer.appendChild(card);
    });
}

/**
 * Review concept - Opens source page and highlights the text
 * This is the KILLER FEATURE! 🔥
 */
async function reviewConcept(question, button) {
    console.log('🔍 Reviewing concept:', question);

    // Show loading state
    const originalText = button.innerHTML;
    button.innerHTML = '⏳ Opening source...';
    button.disabled = true;

    try {
        let sourceUrl, textToHighlight, conceptId;

        // Check if question has sourceUrl attached (both page and highlight quizzes now have this)
        if (question.sourceUrl) {
            sourceUrl = question.sourceUrl;
            textToHighlight = question.originalText || question.question;
            conceptId = question.nodeId || 'page-quiz-' + Date.now();
            console.log('✅ Using question metadata');
            console.log('📍 Source URL:', sourceUrl);
            console.log('📝 Text to highlight:', textToHighlight?.substring(0, 50));
        } else {
            // Highlight-based quiz - find the node
            console.log('🔍 Searching for node. Question:', question.question);
            console.log('📚 Total nodes:', allNodes.length);

            // Try multiple strategies to find the node
            let node = allNodes.find(n =>
                question.question.includes(n.mainConcept)
            );

            if (!node) {
                // Try reverse - does mainConcept include part of question?
                node = allNodes.find(n =>
                    n.mainConcept && question.question.toLowerCase().includes(n.mainConcept.toLowerCase())
                );
            }

            if (!node) {
                // Try matching with original text
                node = allNodes.find(n =>
                    n.originalText && question.question.includes(n.originalText.substring(0, 30))
                );
            }

            if (!node) {
                // Last resort: find any node with matching keywords
                const questionWords = question.question.toLowerCase().split(' ');
                node = allNodes.find(n => {
                    const nodeText = (n.mainConcept + ' ' + n.summary + ' ' + (n.originalText || '')).toLowerCase();
                    return questionWords.some(word => word.length > 4 && nodeText.includes(word));
                });
            }

            console.log('🎯 Found node:', node ? node.mainConcept : 'NONE');

            if (!node) {
                console.error('❌ Could not find matching node');
                console.log('Available nodes:', allNodes.map(n => n.mainConcept));
                button.innerHTML = '❌ Source not found';
                setTimeout(() => {
                    button.innerHTML = originalText;
                    button.disabled = false;
                }, 2000);
                return;
            }

            sourceUrl = node.sourceUrl;
            textToHighlight = node.originalText || node.summary;
            conceptId = node.id;
            console.log('💡 Highlight-based quiz detected');
            console.log('📍 Source URL:', sourceUrl);
        }

        if (!sourceUrl) {
            button.innerHTML = '❌ No source URL';
            setTimeout(() => {
                button.innerHTML = originalText;
                button.disabled = false;
            }, 2000);
            return;
        }

        console.log('📍 Opening:', sourceUrl);
        console.log('📝 Highlighting:', textToHighlight?.substring(0, 50));

        // Helper function to send highlight message with retry
        async function sendHighlightMessage(tabId, retryCount = 0) {
            return new Promise((resolve) => {
                chrome.tabs.sendMessage(tabId, {
                    type: 'REVIEW_CONCEPT',
                    text: textToHighlight,
                    conceptId: conceptId
                }, (response) => {
                    if (chrome.runtime.lastError) {
                        console.warn('Message send failed:', chrome.runtime.lastError.message);

                        // If content script not loaded, inject it
                        if (chrome.runtime.lastError.message.includes('Receiving end does not exist') && retryCount < 2) {
                            console.log('🔧 Injecting content script...');
                            chrome.scripting.executeScript({
                                target: { tabId: tabId },
                                files: ['contentScript.js']
                            }).then(() => {
                                console.log('✅ Content script injected, retrying...');
                                setTimeout(() => sendHighlightMessage(tabId, retryCount + 1).then(resolve), 500);
                            }).catch(err => {
                                console.error('Failed to inject script:', err);
                                resolve(false);
                            });
                        } else {
                            resolve(false);
                        }
                    } else {
                        console.log('✅ Highlight message sent successfully');
                        resolve(true);
                    }
                });
            });
        }

        // Check if tab with this URL already exists
        const tabs = await chrome.tabs.query({});
        const existingTab = tabs.find(tab => tab.url && tab.url.startsWith(sourceUrl));

        if (existingTab) {
            // Focus existing tab and highlight
            await chrome.tabs.update(existingTab.id, { active: true });

            // Wait a bit for tab to be ready, then send message
            setTimeout(async () => {
                const success = await sendHighlightMessage(existingTab.id);
                if (!success) {
                    console.warn('⚠️ Could not highlight text on existing tab');
                }
            }, 500);
        } else {
            // Open new tab
            const newTab = await chrome.tabs.create({
                url: sourceUrl,
                active: true
            });

            // Wait for page to load, then highlight
            chrome.tabs.onUpdated.addListener(function listener(tabId, changeInfo) {
                if (tabId === newTab.id && changeInfo.status === 'complete') {
                    chrome.tabs.onUpdated.removeListener(listener);

                    setTimeout(async () => {
                        const success = await sendHighlightMessage(newTab.id);
                        if (!success) {
                            console.warn('⚠️ Could not highlight text on new tab');
                        }
                    }, 1000);
                }
            });
        }

        button.innerHTML = '✅ Opened!';
        setTimeout(() => {
            button.innerHTML = originalText;
            button.disabled = false;
        }, 2000);

    } catch (error) {
        console.error('Error reviewing concept:', error);
        button.innerHTML = '❌ Error';
        setTimeout(() => {
            button.innerHTML = originalText;
            button.disabled = false;
        }, 2000);
    }
}
