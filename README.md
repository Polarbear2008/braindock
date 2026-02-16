# 🧠 Instant Research Mapper & Smart Quiz Recall

A Chrome extension that transforms how you learn online by capturing highlights, building a knowledge graph, and using smart quizzes to reinforce learning.

## 🔥 Overview

This extension helps you build a **personal learning machine** that:
- Captures important information as you read
- Organizes knowledge into an interconnected research map
- Tests your understanding with contextual quizzes
- Shows you exactly where you learned something when you forget

## ✨ Features

### 1. **Instant Capture** 
- Highlight any text on any webpage
- Right-click → "Add to Research Map"
- AI extracts concepts, domain, and creates a knowledge node
- No interruptions, no popups

### 2. **Smart Knowledge Graph**
- Each highlight becomes a **knowledge node** with:
  - Main concept
  - Sub-concepts
  - Domain (Physics, CS, Biology, etc.)
  - Summary
  - Source URL
  - Related concepts
- Automatically links related nodes based on concept overlap

### 3. **Contextual Quizzes**
- Click "Generate Quiz" when you're ready to study
- Multiple choice and short answer questions
- Based on YOUR highlights from YOUR reading
- No random interruptions

### 4. **Smart Review System**
- Wrong answers? The extension:
  - Marks the concept as "weak"
  - Opens the original page
  - Highlights the exact text
  - Shows you where you learned it
- Weak concepts are tracked separately for focused review

### 5. **Research Map Sidebar**
- View all your knowledge nodes
- Filter by domain (Physics, Math, CS, etc.)
- Search concepts and summaries
- See related concepts
- Separate "Weak Nodes" section for review

## 🚀 Installation

### Load in Chrome (Development)

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions`
3. Enable **Developer mode** (top right)
4. Click **Load unpacked**
5. Select the `extension/` folder

### Package for Distribution

```bash
cd extension
zip -r ../instant-research-mapper-extension.zip .
```

Then load the ZIP file in Chrome extensions.

## 📖 How to Use

### Step 1: Capture Knowledge
1. Read any article, paper, or webpage
2. Highlight important text
3. Right-click → **"Add to Research Map"**
4. Continue reading and highlighting

### Step 2: Review Your Map
1. Click the extension icon
2. Click **"Open Research Map"**
3. Browse your knowledge nodes
4. Filter by domain or search concepts

### Step 3: Test Yourself
1. Click the extension icon
2. Click **"Generate Quiz"**
3. Answer 3-5 questions based on your highlights
4. Click **"Check Answer"**

### Step 4: Learn from Mistakes
- If you get an answer wrong:
  - The extension opens the original page
  - Highlights the exact text you saved
  - Marks the concept as "weak" for later review
- Check the "Weak Nodes" section in the sidebar

## 🏗️ Architecture

### Core Components

- **`manifest.json`** - Extension configuration (Manifest V3)
- **`background.js`** - Central orchestrator, storage management
- **`contextMenu.js`** - Right-click menu integration
- **`contentScript.js`** - Page interaction (selection, highlighting)
- **`ai.js`** - Concept extraction and summarization
- **`quiz.js`** - Quiz generation and evaluation
- **`popup.html/js`** - Extension popup UI
- **`sidebar.html/js`** - Research map side panel
- **`styles.css`** - Shared styles

### Data Model

Each knowledge node contains:
```javascript
{
  id: "node-1234567890-abc123",
  mainConcept: "Quantum Entanglement",
  subConcepts: ["particles", "measurement", "correlation"],
  domain: "physics",
  summary: "Quantum Entanglement is discussed in the domain of physics. Key idea: When particles become entangled...",
  sourceUrl: "https://example.com/article",
  timestamp: 1234567890,
  originalText: "When particles become entangled...",
  weak: false,
  relatedTo: ["node-9876543210-xyz789"]
}
```

### Message Flow

```
User highlights text
    ↓
Context menu click
    ↓
contentScript.js gets selection
    ↓
background.js receives text
    ↓
ai.js generates knowledge node
    ↓
background.js saves to storage
    ↓
Sidebar/popup can retrieve nodes
```

## 🎯 Workflow Summary

### Reading Mode
1. **Highlight** → AI processes → **Node saved**
2. Repeat as you read
3. Knowledge map builds automatically

### Study Mode
1. User clicks **"Generate Quiz"**
2. Answer questions
3. Wrong answers → **Highlight original text**
4. Weak nodes → **Marked for review**

## 🔧 Technical Details

- **Storage**: Chrome local storage (`chrome.storage.local`)
- **AI**: Rule-based concept extraction (no external APIs)
- **Permissions**: `contextMenus`, `storage`, `activeTab`, `scripting`, `<all_urls>`
- **Manifest Version**: 3
- **Browser**: Chrome (with side panel API support)

## 🎨 Customization

### Add More Domains

Edit `ai.js` to add domain keywords:

```javascript
const DOMAIN_KEYWORDS = {
  // Add your domains here
  blockchain: 'blockchain',
  crypto: 'blockchain',
  // ...
};
```

Then update `sidebar.html` dropdown:

```html
<option value="blockchain">Blockchain</option>
```

### Improve AI Logic

The AI is intentionally simple (rule-based). You can:
- Enhance `extractMainConcept()` for better concept extraction
- Improve `inferDomain()` with more keywords
- Add external API integration (OpenAI, etc.)

### Customize Styling

Edit `styles.css` to change colors, fonts, spacing, etc.

## 🐛 Known Limitations

1. **AI is rule-based**: No machine learning, just keyword matching
2. **Short answer evaluation**: Very permissive (could be improved)
3. **Highlighting**: May fail on complex DOM structures
4. **Side panel**: Requires Chrome 114+ (falls back gracefully)

## 🚧 Future Enhancements

- [ ] Export/import knowledge nodes (JSON, Markdown)
- [ ] Spaced repetition algorithm
- [ ] Graph visualization of knowledge map
- [ ] Integration with note-taking apps (Notion, Obsidian)
- [ ] Cloud sync across devices
- [ ] Better AI with external APIs
- [ ] Mobile support (Firefox, Safari)
- [ ] Collaborative research maps

## 📝 License

MIT License - feel free to modify and distribute!

## 🙏 Credits

Built with passion for learning and knowledge management.

---

**Happy Learning! 🚀📚**
