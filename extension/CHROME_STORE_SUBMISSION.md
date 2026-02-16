# 🚀 Chrome Web Store Submission Checklist

## Pre-Submission Checklist

### ✅ Extension Functionality
- [x] Floating highlighter works
- [x] Quiz generation works (page & highlights)
- [x] Knowledge map/dashboard works
- [x] Review concept feature works
- [x] Weak nodes tracking works
- [x] PDF export works
- [x] Share via URL works
- [x] No console errors

### ✅ Files to Include
```
extension/
├── manifest.json ✅
├── background.js ✅
├── contentScript.js ✅
├── floating-highlighter.js ✅
├── popup.html ✅
├── popup.js ✅
├── sidepanel.html ✅
├── sidepanel.js ✅
├── newtab.html ✅
├── newtab.js ✅
├── quiz-page.html ✅
├── quiz-page.js ✅
├── onboarding.html ✅
├── onboarding.js ✅
├── feedback.html ✅
├── feedback.js ✅
├── styles.css ✅
├── openai-service.js ✅
├── shared-viewer.html ✅
└── Assets/ ✅
    └── favicon_io/
        ├── favicon-16x16.png
        ├── favicon-32x32.png
        ├── apple-touch-icon.png
        └── android-chrome-128x128.png
```

### ❌ Files to EXCLUDE (Documentation Only)
```
❌ Remove these before packaging:
- *.md files (all documentation)
- highlighter-test.html (test file)
- Any .git files
- node_modules (if any)
- .DS_Store files
```

---

## Chrome Web Store Requirements

### 1. **Store Listing Assets**

#### Screenshots (Required: 1-5 screenshots)
**Size:** 1280x800 or 640x400
**What to show:**
1. Floating highlighter in action
2. Knowledge dashboard
3. Quiz interface
4. Research map/sidebar
5. PDF export feature

#### Promotional Images (Optional but Recommended)
- **Small tile:** 440x280
- **Large tile:** 920x680
- **Marquee:** 1400x560

### 2. **Store Listing Information**

#### Name
```
BrainDock – AI Learning Assistant
```

#### Short Description (132 characters max)
```
Turn anything you read into concepts, memory maps, and quick quizzes. AI-powered learning assistant.
```

#### Detailed Description
```
🧠 BrainDock - Your AI-Powered Learning Companion

Transform your web browsing into an active learning experience! BrainDock helps you capture, organize, and master knowledge from anything you read online.

✨ KEY FEATURES:

📝 Smart Highlighting
• Beautiful floating toolbar appears when you select text
• 4 color-coded categories (Important, Definition, Example, Question)
• One-click highlighting - no right-click menus needed
• Apple/Notion-like design

🧠 Knowledge Map
• Automatically organizes your highlights into concepts
• Visual knowledge graph
• Track weak vs. mastered concepts
• Review feature to revisit source material

🎯 AI-Powered Quizzes
• Generate quizzes from any webpage
• Quiz from your highlights
• Adaptive question count (3-10 questions)
• Instant feedback with explanations

📊 Learning Dashboard
• Beautiful new-tab dashboard
• Track your progress
• View recent topics
• Quick quiz preview

📄 Export & Share
• Export as professional PDF
• Share via URL
• Organized by domain
• Mastery statistics included

🎨 Premium Design
• Glass-morphism UI
• Smooth animations
• Dark mode support
• Responsive across all devices

💡 PERFECT FOR:
• Students studying online
• Researchers gathering information
• Professionals learning new skills
• Anyone who reads a lot online

🔒 PRIVACY:
• All data stored locally
• No tracking or analytics
• Your highlights stay private
• Open source friendly

🚀 GET STARTED:
1. Install BrainDock
2. Highlight text on any webpage
3. Generate quizzes to test yourself
4. Track your learning progress

Transform passive reading into active learning with BrainDock!
```

#### Category
```
Productivity
```

#### Language
```
English
```

### 3. **Privacy Policy** (Required)

Create a simple privacy policy page. Here's a template:

```markdown
# BrainDock Privacy Policy

Last updated: December 12, 2025

## Data Collection
BrainDock does NOT collect, store, or transmit any personal data to external servers.

## Local Storage
- All highlights, notes, and quiz data are stored locally in your browser
- Data never leaves your device
- No analytics or tracking

## Third-Party Services
- OpenAI API is used for quiz generation (you provide your own API key)
- No data is shared with third parties

## Permissions
- `activeTab`: To read selected text on current tab
- `storage`: To save your highlights locally
- `scripting`: To inject the highlighter toolbar
- `<all_urls>`: To work on any website you choose

## Contact
For questions: [your-email@example.com]
```

Host this at: `https://braindock.app/privacy` or GitHub Pages

### 4. **Version Number**

Current in manifest.json:
```json
"version": "0.1.0"
```

For Chrome Web Store, use:
```json
"version": "1.0.0"
```

---

## Pre-Submission Steps

### Step 1: Clean Up Files
```bash
cd /Users/samandar/Documents/BrainDock/extension

# Remove documentation files
rm -f *.md
rm -f highlighter-test.html
rm -f DEBUG_TOOLBAR.md
rm -f DEPLOYMENT_GUIDE.md
# etc...

# Remove any .DS_Store files
find . -name ".DS_Store" -delete
```

### Step 2: Update Version
Edit `manifest.json`:
```json
{
  "version": "1.0.0",
  ...
}
```

### Step 3: Remove Debug Code
1. Remove the RED BORDER from floating-highlighter.js:
   - Line ~73: Remove `border: 2px solid red !important;`

2. Remove excessive console.log statements (optional):
   - Keep error logs
   - Remove debug logs like "🖱️ handleTextSelection called"

### Step 4: Test Everything One More Time
- [ ] Reload extension
- [ ] Test on fresh tab
- [ ] Verify all features work
- [ ] Check for console errors
- [ ] Test on different websites

### Step 5: Create ZIP File
```bash
cd /Users/samandar/Documents/BrainDock
zip -r braindock-v1.0.0.zip extension/ -x "*.md" "*.git*" "*node_modules*" "*.DS_Store" "*highlighter-test.html"
```

---

## Chrome Web Store Submission Process

### 1. **Create Developer Account**
- Go to: https://chrome.google.com/webstore/devconsole
- Pay $5 one-time registration fee
- Verify your email

### 2. **Upload Extension**
1. Click "New Item"
2. Upload `braindock-v1.0.0.zip`
3. Wait for upload to complete

### 3. **Fill Store Listing**
1. **Product details:**
   - Name: BrainDock – AI Learning Assistant
   - Summary: (short description above)
   - Description: (detailed description above)
   - Category: Productivity
   - Language: English

2. **Graphics:**
   - Upload screenshots (1280x800)
   - Upload icon (128x128)
   - Optional: promotional tiles

3. **Privacy:**
   - Single purpose: "Learning assistant"
   - Permissions justification:
     - `activeTab`: "To read selected text for highlighting"
     - `storage`: "To save highlights locally"
     - `scripting`: "To inject highlighter toolbar"
   - Privacy policy URL: https://braindock.app/privacy

4. **Distribution:**
   - Visibility: Public
   - Regions: All regions
   - Pricing: Free

### 4. **Submit for Review**
- Review takes 1-3 days typically
- You'll get email when approved/rejected

---

## Common Rejection Reasons & How to Avoid

### ❌ Missing Privacy Policy
✅ **Fix:** Host privacy policy at braindock.app/privacy

### ❌ Unclear Permission Usage
✅ **Fix:** Clearly explain each permission in submission form

### ❌ Poor Quality Screenshots
✅ **Fix:** Use high-quality 1280x800 screenshots showing actual features

### ❌ Misleading Description
✅ **Fix:** Be honest about what the extension does

### ❌ Trademark Issues
✅ **Fix:** "BrainDock" is unique, should be fine

---

## Post-Submission

### If Approved ✅
1. Share the Chrome Web Store link
2. Promote on social media
3. Gather user feedback
4. Plan updates

### If Rejected ❌
1. Read rejection reason carefully
2. Fix the issues
3. Resubmit
4. Usually approved on second try

---

## Quick Command Summary

```bash
# 1. Clean up
cd /Users/samandar/Documents/BrainDock/extension
rm -f *.md highlighter-test.html
find . -name ".DS_Store" -delete

# 2. Update version in manifest.json to 1.0.0

# 3. Remove debug border in floating-highlighter.js

# 4. Create ZIP
cd ..
zip -r braindock-v1.0.0.zip extension/ -x "*.md" "*.git*" "*node_modules*" "*.DS_Store"

# 5. Upload to Chrome Web Store!
```

---

## Checklist Before Uploading

- [ ] Version updated to 1.0.0
- [ ] All .md files removed
- [ ] Test files removed
- [ ] Debug code removed (red border)
- [ ] Privacy policy created and hosted
- [ ] Screenshots prepared (1280x800)
- [ ] Icon verified (128x128)
- [ ] Tested on fresh browser
- [ ] No console errors
- [ ] ZIP file created
- [ ] Developer account ready ($5 paid)

---

**You're ready to publish! 🚀**

Good luck with the submission!
