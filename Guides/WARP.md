# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Commands and workflows

### Project layout

- All Chrome extension code lives under `extension/`.
- The extension is Manifest V3 with a background service worker, a content script injected on all pages, a browser action popup, and a side panel UI.
- Icons are stored under `extension/icons/` and referenced from `manifest.json` for the extension and action icons.

### Build / package

There is no Node/tooling-based build step; the extension runs directly from the source files in `extension/`.

To package the extension for loading or distribution:

```bash
cd extension
zip -r ../instant-research-mapper-extension.zip .
```

To load the extension in Chrome during development:

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the `extension/` directory.

You can also load the generated ZIP as a packed extension from the same page.

### Linting / tests

There are currently no linting or test commands defined in this repository (no `package.json` or test runner). If you add tooling later (e.g., ESLint, Jest), update this section with the appropriate commands.

## High-level architecture

### Manifest and runtime surfaces

- `extension/manifest.json` defines a Manifest V3 extension with:
  - `background.service_worker`: `background.js` (type `module`) – central orchestrator.
  - `content_scripts`: injects `contentScript.js` on `<all_urls>` at `document_idle`.
  - `action.default_popup`: `popup.html` – quiz and control surface.
  - `side_panel.default_path`: `sidebar.html` – persistent research map view.
  - Permissions: `contextMenus`, `storage`, `activeTab`, `scripting`, and `<all_urls>` host permissions.

### Core data model: research nodes

All captured knowledge is stored in `chrome.storage.local` under the key `researchNodes`:

- Each node (created in `ai.js` via `generateKnowledgeNode`) has:
  - `id`: unique string (`node-${timestamp}-${random}`).
  - `mainConcept`: short phrase summarizing the highlight.
  - `subConcepts`: array of related tokens extracted from the text.
  - `domain`: simple topical bucket inferred from keywords (e.g. `physics`, `biology`, `economics`, `general`).
  - `summary`: 1–2 sentence templated summary that includes an abbreviated version of the original text.
  - `sourceUrl`: page URL where the text was captured.
  - `timestamp`: creation time.
  - `originalText`: raw highlighted text.
  - `weak`: optional flag set when the user answers quiz questions incorrectly.
  - `relatedTo`: array of IDs of other nodes with overlapping concepts.

`background.js` owns persistence logic:

- `getAllNodes()` / `saveAllNodes(nodes)` handle all reads/writes to `chrome.storage.local`.
- `addNode(newNode)` enriches new nodes with:
  - `weak: false` by default.
  - `relatedTo`: IDs from `findRelatedNodes`, based on `mainConcept` / `subConcepts` token overlap.
  - Back-references: existing related nodes are updated to include the new node ID in their `relatedTo` array.
- `updateNode(updatedNode)` merges changes into an existing node by ID.

### Capture flow: from selection to stored node

User journey when adding to the research map:

1. User selects text on any page.
2. `contextMenu.js` registers a context menu item (`Add to Research Map`) on install.
3. On click, `contextMenus.onClicked`:
   - Sends `GET_SELECTION` to `contentScript.js` in the active tab.
   - `contentScript.js` responds with `{ text, sourceUrl }` using `document.getSelection()` and `window.location.href`.
4. `contextMenu.js` forwards this to the background via a `SELECTION_CAPTURED` runtime message.
5. In `background.js`, the `SELECTION_CAPTURED` handler:
   - Normalizes text and determines `sourceUrl` (from message or `sender.tab.url`).
   - Calls `generateKnowledgeNode(text, sourceUrl)` from `ai.js`.
   - Persists the resulting node via `addNode`, which computes related nodes and updates storage.

### AI heuristics for node construction (`ai.js`)

This module is rule-based (no external APIs):

- `extractMainConcept(text)`: picks a short phrase from the first sentence, typically the first ~3 meaningful words.
- `extractSubConcepts(text, mainConcept)`: tokenizes the text, removes short / non-letter tokens and anything overlapping the main concept, and keeps up to 10 distinct tokens as `subConcepts`.
- `inferDomain(text)`: scans for simple keywords mapped to domains (e.g. `quantum` → `physics`, `algorithm` → `cs`); defaults to `general`.
- `generateSummary(mainConcept, domain, originalText)`: builds a templated summary string, truncating the raw text to ~220 characters.
- `generateKnowledgeNode(text, sourceUrl)`: composes all of the above into the canonical node object and assigns IDs/timestamps.

### Quiz popup and spaced-recall behavior

The popup UI is defined by `popup.html` + `popup.js`:

- `popup.html` wires three main actions:
  - **Open Research Map** (opens the side panel via a background message).
  - **Generate Quiz** (pulls nodes and builds questions).
  - **Clear Data** (resets `researchNodes`).

- `popup.js` imports `generateQuizQuestions` and `evaluateAnswer` from `quiz.js` and:
  - Requests nodes from the background with `GET_ALL_NODES` and converts them into quiz questions.
  - Renders either multiple-choice or short-answer questions into the DOM.
  - On "Check Answer", calls `evaluateAnswer` and shows inline feedback.
  - Sends `QUIZ_ANSWER_RESULT` to the background with `{ nodeId, correct }` so the background can update the node state.

- `quiz.js` encapsulates quiz logic:
  - `generateQuizQuestions(nodes)`:
    - Builds multiple-choice questions per node using its `summary` as the correct answer and up to 3 other node summaries as distractors.
    - Builds a short-answer question prompting the user to explain the `mainConcept`.
    - Shuffles options and limits the total to at most 5 questions.
  - `evaluateAnswer(question, userAnswer, selectedIndex)`:
    - For multiple-choice: direct index comparison.
    - For short-answer: a permissive similarity heuristic based on the expected summary and concept (note: this logic currently references `question.mainConcept`, which is not attached on construction—worth reviewing if you refine evaluation).

### Sidebar research map

The side panel uses `sidebar.html` + `sidebar.js`:

- `sidebar.html` defines:
  - A search input (`searchInput`).
  - A domain filter select (`domainFilter`) with the same domains used in `ai.js`.
  - Two sections: `nodeList` (normal nodes) and `weakNodeList` (nodes the user struggled with).

- `sidebar.js`:
  - Loads all nodes via `GET_ALL_NODES` to `background.js`.
  - Maintains `allNodes` in memory and re-renders on search/filter changes.
  - Splits nodes into:
    - Regular nodes (`!node.weak`).
    - Weak nodes (`node.weak === true`).
  - Renders each node as a card showing:
    - `mainConcept` as title.
    - `domain` as meta.
    - `summary` as body.
    - Optional `subConcepts` and resolved `relatedTo` concept names.

This view is effectively a graph overview of the research map, with weak nodes highlighted for further review.

### Weak-node marking and contextual highlighting

When the user answers a quiz question incorrectly:

- `popup.js` sends `QUIZ_ANSWER_RESULT` to the background.
- In `background.js`:
  - `markNodeWeak(nodeId)` sets `node.weak = true` and persists the change.
  - Then `focusTabAndHighlight(node)` is invoked to re-open the original context:
    - It looks for an existing tab whose URL starts with `node.sourceUrl`.
    - If found, activates that tab and sends `HIGHLIGHT_TEXT` with the highlight text (preferring `originalText`, falling back to `mainConcept`).
    - If not found, it opens a new tab to `sourceUrl`, waits for `tabs.onUpdated` to reach `status === 'complete'`, then sends `HIGHLIGHT_TEXT`.

On the page side, `contentScript.js` implements highlighting:

- `findTextMatch(text)`: walks text nodes in `document.body` looking for the first substring match of the target text.
- `highlightAndScroll(text)`:
  - Wraps the matched range in a `<span>` with a yellow background (`irm-highlight`).
  - Scrolls it into view, with a fallback that uses the selection API if `surroundContents` fails.
- The message listener responds to:
  - `GET_SELECTION`: returns `{ text, sourceUrl }` for the current selection.
  - `HIGHLIGHT_TEXT`: applies `highlightAndScroll`.

### Module relationships summary

At a high level, module dependencies are:

- `background.js`
  - Imports `generateKnowledgeNode` from `ai.js`.
  - Imports quiz helpers from `quiz.js`.
  - Imports `contextMenu.js` for side-effectful menu registration.
  - Owns storage, node graph linking, and message routing between popup/sidebar/content scripts.
- `contextMenu.js`
  - Talks to `contentScript.js` (for selection) and then to `background.js` (for node creation) via runtime messages.
- `contentScript.js`
  - Reacts to messages from both `contextMenu.js` and `background.js`.
- `popup.js`
  - Imports quiz logic from `quiz.js`.
  - Talks only to `background.js` via `chrome.runtime.sendMessage`.
- `sidebar.js`
  - Talks to `background.js` to fetch nodes and renders them locally.
- `styles.css`
  - Provides shared styles for both the popup and sidebar UIs, including visual treatment of weak nodes and highlights.

Use this mental model—**background as the central hub, `ai.js` as deterministic concept extraction, `quiz.js` for recall mechanics, and `contentScript.js` + UI modules as surfaces**—when extending the extension or refactoring behavior.