import { generateQuizWithAI, generateQuizFromHighlights, hasApiKey, extractPageContent } from './openai-service.js';

const quizContainer = document.getElementById('quizContainer');
let currentQuestions = [];
let quizType = 'highlights'; // 'highlights' or 'page'

// Get quiz type from URL params
const urlParams = new URLSearchParams(window.location.search);
quizType = urlParams.get('type') || 'highlights';

console.log('🧠 Quiz page loaded, type:', quizType);

/**
 * Render quiz questions into the page.
 */
function renderQuestions(questions, isAiQuiz = true) {
    quizContainer.innerHTML = '';

    if (!questions.length) {
        const emptyState = document.createElement('div');
        emptyState.className = 'irm-empty-state';
        emptyState.innerHTML = '<p>No questions generated.</p>';
        quizContainer.appendChild(emptyState);
        return;
    }

    questions.forEach((q, idx) => {
        const card = document.createElement('div');
        card.className = 'irm-card irm-quiz-card';

        const title = document.createElement('h3');
        title.textContent = `Question ${idx + 1}`;
        card.appendChild(title);

        const prompt = document.createElement('p');
        prompt.textContent = q.prompt || q.question;
        prompt.style.fontSize = '15px';
        prompt.style.fontWeight = '500';
        prompt.style.marginBottom = '16px';
        prompt.style.color = 'var(--color-text)';
        card.appendChild(prompt);

        if (q.type === 'multiple-choice') {
            const list = document.createElement('div');
            list.className = 'irm-options';

            q.options.forEach((opt, i) => {
                const label = document.createElement('label');
                label.className = 'irm-option';

                const radio = document.createElement('input');
                radio.type = 'radio';
                radio.name = `q-${idx}`;
                radio.value = String(i);

                label.appendChild(radio);
                const span = document.createElement('span');
                span.textContent = opt;
                label.appendChild(span);

                list.appendChild(label);
            });

            card.appendChild(list);
        }

        const feedback = document.createElement('div');
        feedback.className = 'irm-feedback';
        feedback.style.display = 'none';
        card.appendChild(feedback);

        const button = document.createElement('button');
        button.textContent = 'Check Answer';
        button.className = 'irm-btn primary small';
        button.addEventListener('click', () => {
            handleCheckAnswer(q, idx, card, feedback, isAiQuiz);
        });

        card.style.animationDelay = `${idx * 0.1}s`;
        card.appendChild(button);
        quizContainer.appendChild(card);
    });
}

/**
 * Handle checking a single question's answer.
 */
function handleCheckAnswer(question, index, card, feedbackEl, isAiQuiz = true) {
    let userCorrect = false;
    let selectedIndex = -1;

    if (question.type === 'multiple-choice') {
        const radios = card.querySelectorAll('input[type="radio"]');
        radios.forEach((r, i) => {
            if (r.checked) selectedIndex = i;
        });

        userCorrect = selectedIndex === question.correctAnswer;
    }

    // Show feedback
    let feedbackText = userCorrect ? 'Correct!' : 'Not quite.';

    if (question.explanation) {
        feedbackText += ` ${question.explanation}`;
    }

    feedbackEl.textContent = feedbackText;
    feedbackEl.className = 'irm-feedback ' + (userCorrect ? 'success' : 'error');
    feedbackEl.style.display = 'block';

    // Send to background for weak node marking (only for highlights quiz)
    if (!userCorrect && question.nodeId) {
        chrome.runtime.sendMessage({
            type: 'QUIZ_ANSWER_RESULT',
            nodeId: question.nodeId,
            correct: userCorrect,
        });

        // Add Review Concept button - THE MAGIC! ✨
        const checkBtn = card.querySelector('button');
        if (checkBtn) {
            const reviewBtn = document.createElement('button');
            reviewBtn.className = 'irm-btn primary small';
            reviewBtn.style.background = 'linear-gradient(135deg, hsl(199, 89%, 48%), hsl(199, 89%, 38%))';
            reviewBtn.style.marginTop = '12px';
            reviewBtn.innerHTML = '🔍 Review Concept';
            reviewBtn.onclick = async () => {
                await reviewConcept(question, reviewBtn);
            };

            checkBtn.style.display = 'none';
            card.appendChild(reviewBtn);
        }
    }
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
        let sourceUrl = question.sourceUrl;
        let textToHighlight = question.originalText || question.question;
        let conceptId = question.nodeId || 'quiz-' + Date.now();

        if (!sourceUrl && question.nodeId) {
            // Try to get node from storage
            const response = await new Promise((resolve) => {
                chrome.runtime.sendMessage({ type: 'GET_ALL_NODES' }, resolve);
            });

            if (response && response.success) {
                const nodes = response.nodes || [];
                const node = nodes.find(n => n.id === question.nodeId);
                if (node) {
                    sourceUrl = node.sourceUrl;
                    textToHighlight = node.originalText || node.summary;
                }
            }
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

/**
 * Load quiz based on type
 */
async function loadQuiz() {
    try {
        const hasKey = await hasApiKey();
        if (!hasKey) {
            quizContainer.innerHTML = '<div class="irm-empty-state"><p>⚠️ Please set your OpenAI API key in settings first!</p></div>';
            return;
        }

        quizContainer.innerHTML = '<div class="irm-empty-state"><p>🤖 Generating quiz... This may take 10-20 seconds.</p></div>';

        if (quizType === 'highlights') {
            // Generate from highlights
            const response = await new Promise((resolve) => {
                chrome.runtime.sendMessage({ type: 'GET_ALL_NODES' }, resolve);
            });

            if (!response || !response.success) {
                quizContainer.innerHTML = '<div class="irm-empty-state"><p>❌ Failed to load highlights.</p></div>';
                return;
            }

            const nodes = response.nodes || [];
            if (nodes.length === 0) {
                quizContainer.innerHTML = '<div class="irm-empty-state"><p>No highlights yet. Add some highlights first!</p></div>';
                return;
            }

            const aiQuestions = await generateQuizFromHighlights(nodes);
            currentQuestions = aiQuestions.map((q, i) => {
                // Try to find matching node to attach ID for weak node tracking
                let matchingNode = nodes.find(n =>
                    n.mainConcept && q.question.toLowerCase().includes(n.mainConcept.toLowerCase())
                );

                if (!matchingNode) {
                    matchingNode = nodes.find(n =>
                        n.mainConcept && n.mainConcept.toLowerCase().includes(q.question.toLowerCase().split(' ').slice(0, 3).join(' '))
                    );
                }

                return {
                    id: `highlights-q-${i}`,
                    type: 'multiple-choice',
                    prompt: q.question,
                    question: q.question,
                    options: q.options,
                    correctAnswer: q.correctAnswer,
                    explanation: q.explanation,
                    nodeId: matchingNode?.id // Attach node ID!
                };
            });

            renderQuestions(currentQuestions, true);
        } else {
            // Generate from page - get content from storage
            const stored = await chrome.storage.local.get('tempQuizContent');

            if (!stored.tempQuizContent) {
                quizContainer.innerHTML = '<div class="irm-empty-state"><p>❌ No page content found. Please try again from the page you want to quiz.</p></div>';
                return;
            }

            const { content, title, url } = stored.tempQuizContent;

            // Clear the temp storage
            await chrome.storage.local.remove('tempQuizContent');

            if (!content || content.length < 100) {
                quizContainer.innerHTML = '<div class="irm-empty-state"><p>❌ Page content too short.</p></div>';
                return;
            }

            const aiQuestions = await generateQuizWithAI(content, title, url);
            currentQuestions = aiQuestions.map((q, i) => ({
                id: `page-q-${i}`,
                type: 'multiple-choice',
                prompt: q.question,
                question: q.question,
                options: q.options,
                correctAnswer: q.correctAnswer,
                explanation: q.explanation
            }));

            renderQuestions(currentQuestions, true);
        }
    } catch (error) {
        console.error('❌ Error generating quiz:', error);
        quizContainer.innerHTML = `<div class="irm-empty-state"><p>❌ Error: ${error.message}</p></div>`;
    }
}

// Load quiz on page load
loadQuiz();

// Listen for storage changes to automatically reload quiz when nodes are added/deleted
chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local' && changes.researchNodes && quizType === 'highlights') {
        console.log('📦 Nodes changed, reloading quiz...');
        loadQuiz();
    }
});

