// OpenAI API service for generating quizzes from webpage content

const OPENAI_API_ENDPOINT = 'https://api.openai.com/v1/chat/completions';

// Hardcoded API key
const HARDCODED_API_KEY = 'REPLACE_WITH_YOUR_OPENAI_API_KEY';

// Cache for quiz responses (speeds up repeated requests)
const quizCache = new Map();

/**
 * Get API key (now returns hardcoded key)
 */
async function getApiKey() {
    return HARDCODED_API_KEY;
}

/**
 * Generate quiz questions from webpage content using OpenAI
 */
export async function generateQuizWithAI(pageContent, pageTitle, pageUrl) {
    const apiKey = await getApiKey();

    if (!apiKey) {
        throw new Error('OpenAI API key not set. Please configure it in the extension settings.');
    }

    console.log('🤖 Generating quiz with OpenAI...');
    console.log('📄 Page title:', pageTitle);
    console.log('📝 Content length:', pageContent.length);

    // Limit content length
    const maxContentLength = 8000;
    const truncatedContent = pageContent.length > maxContentLength
        ? pageContent.substring(0, maxContentLength) + '...'
        : pageContent;

    // Determine number of questions adaptively (3-10 based on content)
    let numQuestions = 5; // default
    if (truncatedContent.length < 2000) {
        numQuestions = 3;
    } else if (truncatedContent.length < 4000) {
        numQuestions = 5;
    } else if (truncatedContent.length < 6000) {
        numQuestions = 7;
    } else {
        numQuestions = 10;
    }

    // OPTIMIZED: Shorter, more direct prompt
    const prompt = `Generate ${numQuestions} quiz questions from this article.

Title: ${pageTitle}
Content: ${truncatedContent}

Rules:
- 1 sentence questions
- Short options (max 10 words)
- 1 correct answer
- Believable wrong answers

JSON format:
{"questions":[{"type":"multiple-choice","question":"?","options":["A","B","C","D"],"correctAnswer":0,"explanation":"why"}]}

Return ONLY valid JSON.`;

    try {
        const response = await fetch(OPENAI_API_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini', // Fast and cheap
                messages: [
                    {
                        role: 'system',
                        content: 'Expert quiz creator. Return only JSON.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.3, // Lower = faster, more consistent
                max_tokens: 1200 // Reduced from 2000 for speed
            })
        });

        if (!response.ok) {
            const error = await response.json();
            console.error('❌ OpenAI API error:', error);
            throw new Error(`OpenAI API error: ${error.error?.message || response.statusText}`);
        }

        const data = await response.json();
        console.log('✅ OpenAI response received');

        // Parse the response
        const content = data.choices[0].message.content;
        console.log('📦 Raw response:', content);

        // Extract JSON from response (sometimes AI adds markdown formatting)
        let jsonContent = content;
        if (content.includes('```json')) {
            jsonContent = content.split('```json')[1].split('```')[0].trim();
        } else if (content.includes('```')) {
            jsonContent = content.split('```')[1].split('```')[0].trim();
        }

        const quizData = JSON.parse(jsonContent);
        console.log('✅ Quiz generated:', quizData.questions.length, 'questions');

        return quizData.questions;
    } catch (error) {
        console.error('❌ Error generating quiz:', error);
        throw error;
    }
}

/**
 * Generate quiz questions from saved highlights/nodes using OpenAI
 */
export async function generateQuizFromHighlights(nodes) {
    const apiKey = await getApiKey();

    if (!apiKey) {
        throw new Error('OpenAI API key not set. Please configure it in the extension settings.');
    }

    if (!nodes || nodes.length === 0) {
        throw new Error('No highlights saved yet. Add some highlights first!');
    }

    console.log('🤖 Generating quiz from', nodes.length, 'highlights...');

    // Combine all node content
    const highlightsText = nodes.map((node, idx) =>
        `Highlight ${idx + 1}: ${node.mainConcept}\n${node.originalText || node.summary}`
    ).join('\n\n');

    // Limit content length
    const maxContentLength = 6000;
    const truncatedContent = highlightsText.length > maxContentLength
        ? highlightsText.substring(0, maxContentLength) + '...'
        : highlightsText;

    // Determine number of questions adaptively (3-10 based on highlights)
    let numQuestions = 5; // default
    if (nodes.length <= 2) {
        numQuestions = 3;
    } else if (nodes.length <= 4) {
        numQuestions = 5;
    } else if (nodes.length <= 6) {
        numQuestions = 7;
    } else {
        numQuestions = 10;
    }

    // OPTIMIZED: Shorter prompt
    const prompt = `Generate ${numQuestions} quiz questions from these highlights.

Highlights: ${truncatedContent}

Rules:
- 1 sentence questions
- Short options (max 10 words)
- 1 correct answer
- Test key concepts

JSON: {"questions":[{"type":"multiple-choice","question":"?","options":["A","B","C","D"],"correctAnswer":0,"explanation":"why"}]}

Return ONLY JSON.`;

    try {
        const response = await fetch(OPENAI_API_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [
                    {
                        role: 'system',
                        content: 'Expert quiz creator. Return only JSON.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.3, // Lower = faster
                max_tokens: 800 // Reduced from 1500
            })
        });

        if (!response.ok) {
            const error = await response.json();
            console.error('❌ OpenAI API error:', error);
            throw new Error(`OpenAI API error: ${error.error?.message || response.statusText}`);
        }

        const data = await response.json();
        console.log('✅ OpenAI response received');

        // Parse the response
        const content = data.choices[0].message.content;

        // Extract JSON from response
        let jsonContent = content;
        if (content.includes('```json')) {
            jsonContent = content.split('```json')[1].split('```')[0].trim();
        } else if (content.includes('```')) {
            jsonContent = content.split('```')[1].split('```')[0].trim();
        }

        const quizData = JSON.parse(jsonContent);
        console.log('✅ Quiz generated from highlights:', quizData.questions.length, 'questions');

        return quizData.questions;
    } catch (error) {
        console.error('❌ Error generating quiz from highlights:', error);
        throw error;
    }
}

/**
 * Extract main content from a webpage (called from content script)
 */
export function extractPageContent() {
    // Try to get main content area
    const mainContent =
        document.querySelector('main')?.innerText ||
        document.querySelector('article')?.innerText ||
        document.querySelector('[role="main"]')?.innerText ||
        document.body?.innerText ||
        '';

    // Clean up the content
    const cleaned = mainContent
        .replace(/\s+/g, ' ') // Replace multiple spaces with single space
        .replace(/\n+/g, '\n') // Replace multiple newlines with single newline
        .trim();

    return {
        content: cleaned,
        title: document.title,
        url: window.location.href
    };
}

/**
 * Check if API key is configured (always true now)
 */
export async function hasApiKey() {
    return true;
}
