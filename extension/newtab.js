// Knowledge Dashboard Logic
let allNodes = [];
let currentNodeIndex = 0;

// DOM Elements
const currentDateEl = document.getElementById('currentDate');
const recentTopicsList = document.getElementById('recentTopicsList');
const conceptsProgress = document.getElementById('conceptsProgress');
const conceptsProgressBar = document.getElementById('conceptsProgressBar');
const quizzesProgress = document.getElementById('quizzesProgress');
const quizzesProgressBar = document.getElementById('quizzesProgressBar');
const activeConceptCard = document.getElementById('activeConceptCard');
const activeConceptTitle = document.getElementById('activeConceptTitle');
const activeConceptDescription = document.getElementById('activeConceptDescription');
const activeConceptTags = document.getElementById('activeConceptTags');
const knowledgeMapContainer = document.getElementById('knowledgeMapContainer');
const quizPreviewCard = document.getElementById('quizPreviewCard');
const quizQuestion = document.getElementById('quizQuestion');
const quizOptionsGrid = document.getElementById('quizOptionsGrid');

document.addEventListener('DOMContentLoaded', () => {
    setupDate();
    loadDashboard();
});

function setupDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateEl.textContent = new Date().toLocaleDateString('en-US', options);
}

// Export and share functions removed for simplicity

function loadDashboard() {
    chrome.storage.local.get(['researchNodes'], (data) => {
        allNodes = data.researchNodes || [];

        if (allNodes.length === 0) {
            showEmptyState();
            return;
        }

        renderRecentTopics();
        renderProgress();
        renderActiveConcept();
        renderKnowledgeMap();
        renderQuizPreview();
    });
}

function showEmptyState() {
    activeConceptTitle.textContent = 'No Concepts Yet';
    activeConceptDescription.textContent = 'Start highlighting text on any webpage to create your first concept!';
    activeConceptTags.innerHTML = '';

    recentTopicsList.innerHTML = '<div style="padding: 12px; color: var(--muted-foreground); font-size: 13px;">No topics yet</div>';

    conceptsProgress.textContent = '0/0';
    conceptsProgressBar.style.width = '0%';
    quizzesProgress.textContent = '0/0';
    quizzesProgressBar.style.width = '0%';
}

function renderRecentTopics() {
    // Get last 3 unique topics
    const recentTopics = [...new Set(allNodes.slice(-3).map(n => n.mainConcept))];

    recentTopicsList.innerHTML = '';
    recentTopics.forEach((topic, index) => {
        const topicItem = document.createElement('div');
        topicItem.className = `irm-topic-item ${index === 0 ? 'active' : ''}`;
        topicItem.innerHTML = `
            <span>${topic}</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
        `;
        topicItem.addEventListener('click', () => {
            const nodeIndex = allNodes.findIndex(n => n.mainConcept === topic);
            if (nodeIndex !== -1) {
                currentNodeIndex = nodeIndex;
                renderActiveConcept();
                renderKnowledgeMap();

                // Update active state
                document.querySelectorAll('.irm-topic-item').forEach(item => item.classList.remove('active'));
                topicItem.classList.add('active');
            }
        });
        recentTopicsList.appendChild(topicItem);
    });
}

function renderProgress() {
    const totalConcepts = allNodes.length;
    const masteredConcepts = allNodes.filter(n => !n.weak).length;

    // Concepts progress - show total vs mastered
    conceptsProgress.textContent = `${masteredConcepts}/${totalConcepts}`;
    const conceptsPercentage = totalConcepts > 0 ? (masteredConcepts / totalConcepts) * 100 : 0;
    conceptsProgressBar.style.width = `${conceptsPercentage}%`;

    // Quizzes progress - get from storage
    chrome.storage.local.get(['quizHistory'], (data) => {
        const quizHistory = data.quizHistory || [];
        const totalQuizzes = quizHistory.length;
        const passedQuizzes = quizHistory.filter(q => q.passed).length;

        quizzesProgress.textContent = `${passedQuizzes}/${totalQuizzes}`;
        const quizzesPercentage = totalQuizzes > 0 ? (passedQuizzes / totalQuizzes) * 100 : 0;
        quizzesProgressBar.style.width = `${quizzesPercentage}%`;
    });
}

function renderActiveConcept() {
    if (allNodes.length === 0) return;

    const node = allNodes[currentNodeIndex] || allNodes[0];

    activeConceptTitle.textContent = node.mainConcept || 'Untitled Concept';
    activeConceptDescription.textContent = node.summary || 'No description available.';

    // Render tags
    activeConceptTags.innerHTML = '';
    if (node.domain) {
        const domainTag = document.createElement('span');
        domainTag.className = 'irm-concept-tag';
        domainTag.textContent = node.domain;
        activeConceptTags.appendChild(domainTag);
    }

    if (node.subConcepts && node.subConcepts.length > 0) {
        node.subConcepts.slice(0, 3).forEach(subConcept => {
            const tag = document.createElement('span');
            tag.className = 'irm-concept-tag';
            tag.textContent = subConcept;
            activeConceptTags.appendChild(tag);
        });
    }
}

function renderKnowledgeMap() {
    if (allNodes.length === 0) return;

    const currentNode = allNodes[currentNodeIndex] || allNodes[0];
    const relatedNodes = findRelatedNodes(currentNode);

    knowledgeMapContainer.innerHTML = '';

    // Previous node
    if (relatedNodes.prev) {
        const prevNode = createMapNode(relatedNodes.prev.mainConcept.substring(0, 3).toUpperCase(), 'accent');
        knowledgeMapContainer.appendChild(prevNode);
        knowledgeMapContainer.appendChild(createConnector());
    }

    // Current node (primary)
    const currentMapNode = createMapNode(currentNode.mainConcept.substring(0, 3).toUpperCase(), 'primary');
    knowledgeMapContainer.appendChild(currentMapNode);

    // Next node
    if (relatedNodes.next) {
        knowledgeMapContainer.appendChild(createConnector());
        const nextNode = createMapNode(relatedNodes.next.mainConcept.substring(0, 3).toUpperCase(), 'muted');
        knowledgeMapContainer.appendChild(nextNode);
    }
}

function findRelatedNodes(currentNode) {
    const currentIndex = allNodes.indexOf(currentNode);
    return {
        prev: currentIndex > 0 ? allNodes[currentIndex - 1] : null,
        next: currentIndex < allNodes.length - 1 ? allNodes[currentIndex + 1] : null
    };
}

function createMapNode(text, type) {
    const node = document.createElement('div');
    node.className = `irm-map-node ${type}`;
    node.textContent = text;
    return node;
}

function createConnector() {
    const connector = document.createElement('div');
    connector.className = 'irm-map-connector';
    return connector;
}

function renderQuizPreview() {
    if (allNodes.length === 0) {
        // Show empty state
        quizQuestion.textContent = 'No concepts available for quiz';
        quizOptionsGrid.innerHTML = '<div style="text-align: center; padding: 20px; color: var(--muted-foreground);">Create some concepts first!</div>';
        return;
    }

    // Always generate fresh quiz from current concepts
    // Don't use cached quiz to ensure it's always up-to-date
    generateAIQuiz();
}

async function generateAIQuiz() {
    const currentNode = allNodes[currentNodeIndex] || allNodes[0];

    // Show loading state
    quizQuestion.textContent = 'Generating quiz question...';
    quizOptionsGrid.innerHTML = '<div style="text-align: center; padding: 20px; color: var(--muted-foreground);">🤖 AI is thinking...</div>';

    try {
        // Import the quiz generation function
        const { generateQuizFromHighlights } = await import('./openai-service.js');

        // Generate quiz from the current concept
        const quizData = await generateQuizFromHighlights([currentNode]);

        if (quizData && quizData.length > 0) {
            const quiz = quizData[0];
            displayQuiz(quiz.question, quiz.options, quiz.correctAnswer);
        } else {
            throw new Error('No quiz generated');
        }
    } catch (error) {
        console.error('Quiz generation error:', error);
        // Fallback to simple quiz
        quizQuestion.textContent = `What is "${currentNode.mainConcept}"?`;
        const options = [
            currentNode.summary.substring(0, 60) + '...',
            'A completely different concept',
            'An unrelated topic',
            'Something else entirely'
        ];
        displayQuiz(quizQuestion.textContent, options, 0);
    }
}

function displayQuiz(question, options, correctIndex) {
    quizQuestion.textContent = question;

    quizOptionsGrid.innerHTML = '';
    options.forEach((option, index) => {
        const optionEl = document.createElement('div');
        optionEl.className = 'irm-quiz-preview-option';
        optionEl.textContent = option;
        optionEl.dataset.index = index;
        optionEl.dataset.correct = index === correctIndex;

        optionEl.addEventListener('click', () => {
            document.querySelectorAll('.irm-quiz-preview-option').forEach(el => {
                el.classList.remove('selected', 'correct', 'incorrect');
            });
            optionEl.classList.add('selected');
        });
        quizOptionsGrid.appendChild(optionEl);
    });

    // Add check button
    addCheckButton(correctIndex);
}

function addCheckButton(correctIndex) {
    // Remove existing check button if any
    const existingBtn = document.getElementById('checkQuizBtn');
    if (existingBtn) existingBtn.remove();

    const checkBtn = document.createElement('button');
    checkBtn.id = 'checkQuizBtn';
    checkBtn.className = 'btn-primary';
    checkBtn.textContent = 'Check Answer';
    checkBtn.style.cssText = 'width: 100%; margin-top: 16px; padding: 12px;';

    checkBtn.addEventListener('click', () => {
        const selected = document.querySelector('.irm-quiz-preview-option.selected');
        if (!selected) {
            alert('Please select an answer first!');
            return;
        }

        const isCorrect = selected.dataset.correct === 'true';

        // Clear previous states
        document.querySelectorAll('.irm-quiz-preview-option').forEach(el => {
            el.classList.remove('selected', 'correct', 'incorrect');
        });

        // Show correct/incorrect
        if (isCorrect) {
            selected.classList.add('correct');
            checkBtn.textContent = '✓ Correct!';
            checkBtn.style.background = 'hsl(142, 71%, 45%)';
            checkBtn.disabled = true;

            // Reset after 2 seconds
            setTimeout(() => {
                document.querySelectorAll('.irm-quiz-preview-option').forEach(el => {
                    el.classList.remove('correct', 'incorrect');
                });
                checkBtn.textContent = 'Check Answer';
                checkBtn.style.background = '';
                checkBtn.disabled = false;
            }, 2000);
        } else {
            selected.classList.add('incorrect');
            // Highlight the correct answer
            const correctOption = document.querySelector(`.irm-quiz-preview-option[data-index="${correctIndex}"]`);
            if (correctOption) {
                correctOption.classList.add('correct');
            }
            checkBtn.textContent = '✗ Incorrect';
            checkBtn.style.background = 'hsl(0, 84%, 60%)';
            checkBtn.disabled = true;

            // Mark node as weak
            const currentNode = allNodes[currentNodeIndex] || allNodes[0];
            if (currentNode && currentNode.id) {
                chrome.runtime.sendMessage({
                    type: 'QUIZ_ANSWER_RESULT',
                    nodeId: currentNode.id,
                    correct: false,
                });
            }

            // Add Review Concept button - THE MAGIC! ✨
            const reviewBtn = document.createElement('button');
            reviewBtn.className = 'btn-primary';
            reviewBtn.style.cssText = 'width: 100%; margin-top: 12px; padding: 12px; background: linear-gradient(135deg, hsl(199, 89%, 48%), hsl(199, 89%, 38%));';
            reviewBtn.innerHTML = '🔍 Review Concept';
            reviewBtn.onclick = async () => {
                await reviewConcept(currentNode, reviewBtn);
            };

            quizPreviewCard.appendChild(reviewBtn);
        }
    });

    quizPreviewCard.appendChild(checkBtn);
}

/**
 * Review concept - Opens source page and highlights the text
 * This is the KILLER FEATURE! 🔥
 */
async function reviewConcept(node, button) {
    console.log('🔍 Reviewing concept:', node);

    // Show loading state
    const originalText = button.innerHTML;
    button.innerHTML = '⏳ Opening source...';
    button.disabled = true;

    try {
        const sourceUrl = node.sourceUrl;
        const textToHighlight = node.originalText || node.summary;
        const conceptId = node.id;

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

// Listen for storage changes to immediately reload when nodes are added/deleted
chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local' && changes.researchNodes) {
        console.log('📦 Nodes changed, reloading dashboard...');
        loadDashboard();
    }
});

// Auto-refresh every 30 seconds to catch new data
setInterval(() => {
    loadDashboard();
}, 30000);

