# Shared Knowledge Viewer - Complete Guide

## Overview
A beautiful, standalone viewer page that displays shared BrainDock knowledge with a stunning gradient background and organized layout.

---

## Features

### 🎨 Beautiful Design
- **Gradient Background**: Purple gradient (667eea → 764ba2)
- **Glass-morphism Cards**: Frosted glass effect with backdrop blur
- **Smooth Animations**: Mastery bar fills with animation
- **Responsive**: Works on mobile and desktop
- **Professional**: Premium look and feel

### 📊 Statistics Dashboard
- **Total Concepts**: Shows count of all concepts
- **Mastered**: Shows concepts that are strong
- **Learning**: Shows weak concepts that need review
- **Mastery Progress Bar**: Visual progress indicator

### 📚 Organized Display
- **Grouped by Domain**: AI, Math, Physics, etc.
- **Domain Icons**: Emoji icons for each subject
- **Concept Cards**: Clean cards with hover effects
- **Status Indicators**: ✓ for mastered, ⚠️ for weak
- **Weak Badges**: "Needs Review" badge for weak concepts

---

## How It Works

### 1. Share Button Clicked
```javascript
// User clicks "Share via URL" in dashboard
// Creates shareable data object
const shareData = {
    title: 'My BrainDock Knowledge',
    totalConcepts: 15,
    mastery: 87,
    concepts: [...]
};
```

### 2. Data Encoding
```javascript
// Encode as base64
const jsonString = JSON.stringify(shareData);
const base64Data = btoa(unescape(encodeURIComponent(jsonString)));
```

### 3. URL Creation
```javascript
// Create viewer URL with data in hash
const viewerUrl = chrome.runtime.getURL('shared-viewer.html');
const shareUrl = `${viewerUrl}#${base64Data}`;

// Example:
// chrome-extension://abc123/shared-viewer.html#eyJ0aXRsZSI6Ik15...
```

### 4. Viewer Decodes
```javascript
// Viewer page reads hash
const shareId = window.location.hash.substring(1);

// Decode base64
const decoded = atob(shareId);
const data = JSON.parse(decoded);

// Render beautiful display
renderSharedKnowledge(data);
```

---

## File Structure

```
extension/
├── shared-viewer.html    ← Viewer page (standalone)
├── newtab.js            ← Updated share function
└── newtab.html          ← Dashboard with share button
```

---

## Usage

### For Users
1. Open BrainDock dashboard (new tab)
2. Click "Share via URL" button
3. Confirm to open viewer page
4. See beautiful display of your knowledge
5. Share the URL with anyone!

### For Developers
The viewer page is **completely standalone** and can be:
- Used in the extension (current setup)
- Hosted on your website (braindock.app/shared)
- Embedded in other apps
- Customized with your branding

---

## Customization

### Change Colors
```css
/* Background gradient */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

/* Primary color */
color: #667eea;

/* Mastery bar */
background: linear-gradient(90deg, #10b981, #059669);
```

### Add More Domain Icons
```javascript
const domainIcons = {
    'AI': '🤖',
    'Math': '📐',
    'YourDomain': '🎯',  // Add here
};
```

### Customize Layout
- Edit CSS in `<style>` section
- Modify HTML structure in `renderSharedKnowledge()`
- Add new sections or stats

---

## Hosting on Website

To host on braindock.app:

1. **Upload `shared-viewer.html`** to your web server
2. **Update share URL** in `newtab.js`:
```javascript
const shareUrl = `https://braindock.app/shared#${base64Data}`;
```

3. **Configure your server** to serve the page at `/shared`

4. **Done!** Now anyone can view shared knowledge without the extension

---

## Security & Privacy

### Data Storage
- **No server storage**: Data is encoded in the URL
- **Client-side only**: Decoding happens in browser
- **No tracking**: No analytics or data collection

### Limitations
- **URL length**: Very large knowledge bases may exceed URL limits (~2000 chars)
- **Public data**: Anyone with the link can view
- **No authentication**: Links are public

### Best Practices
- Don't share sensitive information
- Use for educational/public knowledge only
- Consider URL shorteners for long links

---

## Examples

### Small Knowledge Base
```
chrome-extension://abc/shared-viewer.html#eyJ0aXRsZSI6Ik15...
```
✅ Works perfectly

### Large Knowledge Base (100+ concepts)
```
chrome-extension://abc/shared-viewer.html#eyJ0aXRsZSI6Ik15...
[very long base64 string]
```
⚠️ May hit URL length limits

**Solution**: For large knowledge bases, use PDF export instead

---

## Testing

### Test in Extension
1. Create some concepts
2. Click "Share via URL"
3. Click "Yes" to open viewer
4. Verify display looks correct

### Test Standalone
1. Open `shared-viewer.html` directly
2. It will show empty state (no data)
3. Add `#` + base64 data to URL
4. Should decode and display

### Test with Sample Data
```javascript
// In browser console on viewer page
const testData = {
    title: "Test Knowledge",
    totalConcepts: 3,
    mastery: 67,
    concepts: [
        {
            concept: "React Hooks",
            summary: "Functions that let you use state in functional components",
            domain: "Programming",
            weak: false
        },
        {
            concept: "Quantum Physics",
            summary: "Study of matter at atomic level",
            domain: "Physics",
            weak: true
        }
    ]
};

localStorage.setItem('braindock_share_test', JSON.stringify(testData));
location.reload();
```

---

## Troubleshooting

### "No Knowledge Found"
- Check if URL has hash with data
- Verify base64 encoding is valid
- Check browser console for errors

### Viewer Not Loading
- Ensure `shared-viewer.html` is in extension folder
- Check manifest.json includes the file
- Reload extension

### Styling Issues
- Clear browser cache
- Check CSS is not being blocked
- Verify all styles are inline (no external CSS)

---

## Future Enhancements

### Possible Additions
1. **Search/Filter**: Search through shared concepts
2. **Export from Viewer**: Download as PDF from viewer
3. **Comments**: Add notes to shared knowledge
4. **Themes**: Light/dark mode toggle
5. **Analytics**: Track views (if hosted on server)
6. **Password Protection**: Encrypt data with password
7. **Expiration**: Auto-expire old links
8. **QR Code**: Generate QR for easy mobile sharing

---

## Status
✅ **FULLY FUNCTIONAL**

- Viewer page created
- Share function updated
- Data encoding/decoding working
- Beautiful UI complete
- Ready to use!

---

*Created for BrainDock - AI Learning Assistant*
