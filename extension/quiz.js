// Quiz generation and evaluation logic based on stored knowledge nodes.

/**
 * Shuffle an array in-place.
 */
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

/**
 * Generate 3–5 quiz questions from all saved nodes.
 * Returns an array of question objects:
 * { id, type, prompt, options?, correctOptionIndex?, answer?, nodeId }
 */
export function generateQuizQuestions(nodes) {
  const questions = [];

  const safeNodes = nodes || [];

  safeNodes.forEach((node, index) => {
    const labelDomain = node.domain && node.domain !== 'general' ? node.domain : 'general knowledge';

    // Multiple choice question
    const correct = node.summary || `Summary of ${node.mainConcept}`;
    const otherSummaries = safeNodes
      .filter((n) => n.id !== node.id && n.summary)
      .slice(0, 3)
      .map((n) => n.summary);

    const rawOptions = [correct, ...otherSummaries];
    const uniqueOptions = Array.from(new Set(rawOptions));
    const options = shuffle(uniqueOptions).slice(0, 4);
    const correctIndex = options.indexOf(correct);

    questions.push({
      id: `q-${node.id}-mc`,
      type: 'multiple-choice',
      prompt: `What does "${node.mainConcept}" refer to in the context of ${labelDomain}?`,
      options,
      correctOptionIndex: correctIndex === -1 ? 0 : correctIndex,
      nodeId: node.id,
    });

    // Short-answer / explanation question
    questions.push({
      id: `q-${node.id}-short`,
      type: 'short-answer',
      prompt: `In your own words, explain: ${node.mainConcept}.`,
      answer: node.summary,
      nodeId: node.id,
    });
  });

  const limited = questions.slice(0, Math.min(5, questions.length));
  return limited;
}

/**
 * Evaluate a user answer for a question.
 */
export function evaluateAnswer(question, userAnswer, selectedIndex) {
  if (question.type === 'multiple-choice') {
    return selectedIndex === question.correctOptionIndex;
  }

  if (question.type === 'short-answer') {
    const expected = (question.answer || '').toLowerCase();
    const given = (userAnswer || '').toLowerCase();
    if (!expected || !given) return false;
    // Very loose similarity check
    return given.includes(question.nodeId) || given.includes(question.mainConcept) || expected.slice(0, 30).split(' ').some((w) => given.includes(w));
  }

  return false;
}
