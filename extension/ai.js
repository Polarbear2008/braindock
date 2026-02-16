// Rule-based AI helpers for concept extraction and summarization.

/**
 * Very small set of domain keywords mapped to labels.
 */
const DOMAIN_KEYWORDS = {
  physics: 'physics',
  quantum: 'physics',
  chemistry: 'chemistry',
  molecule: 'chemistry',
  biology: 'biology',
  cell: 'biology',
  neuron: 'biology',
  psychology: 'psychology',
  cognitive: 'psychology',
  math: 'math',
  calculus: 'math',
  algebra: 'math',
  algorithm: 'cs',
  computer: 'cs',
  programming: 'cs',
  economics: 'economics',
  market: 'economics',
  inflation: 'economics',
  history: 'history',
  revolution: 'history',
  empire: 'history',
  law: 'law',
  legal: 'law',
};

/**
 * Extract a simple main concept from the text by picking the first
 * reasonably noun-like phrase.
 */
function extractMainConcept(text) {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';

  const sentence = cleaned.split(/[.!?]/)[0];
  const words = sentence.split(' ');

  if (words.length <= 3) return sentence;

  // Heuristic: take first 3 meaningful words
  const filtered = words.filter((w) => /[a-zA-Z]/.test(w));
  return filtered.slice(0, 3).join(' ');
}

/**
 * Extract sub-concepts as other noun-ish tokens (capitalized or containing letters).
 */
function extractSubConcepts(text, mainConcept) {
  const tokens = text
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const lowerMain = (mainConcept || '').toLowerCase();

  const set = new Set();
  for (const token of tokens) {
    const lower = token.toLowerCase();
    if (lower.length < 3) continue;
    if (lowerMain.includes(lower) || lower.includes(lowerMain)) continue;
    if (!/[a-z]/i.test(token)) continue;
    set.add(token);
  }

  return Array.from(set).slice(0, 10);
}

/**
 * Infer domain from simple keyword matching.
 */
function inferDomain(text) {
  const lower = text.toLowerCase();
  for (const keyword in DOMAIN_KEYWORDS) {
    if (lower.includes(keyword)) {
      return DOMAIN_KEYWORDS[keyword];
    }
  }
  return 'general';
}

/**
 * Generate a concise summary (max 25 words) without repetition.
 */
function generateSummary(mainConcept, domain, originalText) {
  const base = originalText.replace(/\s+/g, ' ').trim();
  // Extract first meaningful sentence or first 25 words
  const words = base.split(' ').slice(0, 25);
  const summary = words.join(' ');
  return summary.length > 150 ? summary.slice(0, 147) + '...' : summary;
}

/**
 * Extract ONE key insight that a student must understand from this concept.
 * Max 12 words.
 */
function generateKeyInsight(mainConcept, originalText) {
  const base = originalText.replace(/\s+/g, ' ').trim();
  const sentences = base.split(/[.!?]/).filter(Boolean);

  // Try to find a sentence with key indicator words
  const keyWords = ['important', 'key', 'critical', 'essential', 'must', 'should', 'because', 'therefore'];
  const insightSentence = sentences.find(s =>
    keyWords.some(kw => s.toLowerCase().includes(kw))
  ) || sentences[0] || base;

  // Take first 12 words
  const words = insightSentence.trim().split(' ').slice(0, 12);
  return words.join(' ').replace(/[,;:]$/, '');
}

/**
 * Create a full knowledge node object from raw highlighted text.
 */
export function generateKnowledgeNode(text, sourceUrl) {
  const mainConcept = extractMainConcept(text);
  const subConcepts = extractSubConcepts(text, mainConcept);
  const domain = inferDomain(text);
  const summary = generateSummary(mainConcept || 'This concept', domain, text);
  const keyInsight = generateKeyInsight(mainConcept, text);

  return {
    id: `node-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    mainConcept,
    subConcepts,
    domain,
    summary,
    keyInsight,
    sourceUrl: sourceUrl || '',
    timestamp: Date.now(),
    originalText: text,
  };
}
