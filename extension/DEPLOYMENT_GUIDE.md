# Hosting Shared Viewer on Your Domain

## Overview
The `shared-viewer.html` file is **completely standalone** and can be hosted on ANY domain. All the data is encoded in the URL hash, so it works universally without any backend required!

---

## How It Works

### URL Structure
```
https://yourdomain.com/shared-viewer.html#[base64-encoded-data]
                                          ↑
                                    All data is here!
```

The viewer reads everything from the `#` hash in the URL, so:
- ✅ Works on any domain
- ✅ No server-side code needed
- ✅ No database required
- ✅ Just upload the HTML file!

---

## Deployment Steps

### Option 1: Simple Upload (Any Web Host)

1. **Get the file**
   ```
   /Users/samandar/Documents/BrainDock/extension/shared-viewer.html
   ```

2. **Upload to your web server**
   - Via FTP, cPanel, or your hosting dashboard
   - Place it in your public directory
   - Example: `/public_html/shared-viewer.html`

3. **Test it**
   ```
   https://yourdomain.com/shared-viewer.html
   ```
   Should show "No Knowledge Found" (expected - no data in URL)

4. **Share links will work!**
   ```
   https://yourdomain.com/shared-viewer.html#eyJ0aXRsZSI6...
   ```

### Option 2: GitHub Pages (Free!)

1. **Create a new repo** or use existing
2. **Upload `shared-viewer.html`** to the repo
3. **Enable GitHub Pages** in repo settings
4. **Access at:**
   ```
   https://yourusername.github.io/repo-name/shared-viewer.html
   ```

### Option 3: Vercel/Netlify (Free!)

1. **Create a new project**
2. **Upload `shared-viewer.html`**
3. **Deploy**
4. **Access at:**
   ```
   https://your-project.vercel.app/shared-viewer.html
   ```

### Option 4: Custom Domain (braindock.app)

1. **Buy domain** (e.g., braindock.app)
2. **Set up hosting** (any provider)
3. **Upload file** to root or `/shared/` directory
4. **Access at:**
   ```
   https://braindock.app/shared-viewer.html
   OR
   https://braindock.app/shared/viewer.html
   ```

---

## Updating the Extension

Once you have your domain, update the share function:

### File: `extension/newtab.js`

**Find this line** (~line 259):
```javascript
const viewerUrl = chrome.runtime.getURL('shared-viewer.html');
```

**Replace with:**
```javascript
// Use your custom domain instead of extension URL
const viewerUrl = 'https://braindock.app/shared-viewer.html';
// OR if you want to keep extension URL as fallback:
const viewerUrl = 'https://braindock.app/shared-viewer.html'; // chrome.runtime.getURL('shared-viewer.html');
```

Now all shared links will use your domain!

---

## Benefits of Hosting on Your Domain

### ✅ Shareable Everywhere
- Works without extension installed
- Anyone can view shared knowledge
- No "chrome-extension://" URLs

### ✅ Professional
- Branded URLs (braindock.app/shared/...)
- Better for marketing
- Looks more trustworthy

### ✅ SEO & Analytics
- Can add Google Analytics
- Track page views
- Improve discoverability

### ✅ Customization
- Add your logo
- Custom colors/branding
- Add footer links

---

## Customization Examples

### Add Your Logo
```html
<!-- In shared-viewer.html, inside .header -->
<img src="https://yourdomain.com/logo.png" alt="Logo" style="width: 50px; margin-bottom: 10px;">
<div class="logo">BrainDock</div>
```

### Add Analytics
```html
<!-- Before </head> -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

### Change Branding
```css
/* Change gradient colors */
body {
    background: linear-gradient(135deg, #YOUR_COLOR_1 0%, #YOUR_COLOR_2 100%);
}

.logo {
    background: linear-gradient(135deg, #YOUR_COLOR_1 0%, #YOUR_COLOR_2 100%);
}
```

---

## URL Shortening (Optional)

For very long URLs, use a URL shortener:

### Option 1: bit.ly
```
https://braindock.app/shared-viewer.html#eyJ0aXRsZSI6Ik15IEJy...
↓
https://bit.ly/abc123
```

### Option 2: Custom Short URLs
Set up redirects on your server:
```
https://braindock.app/s/abc123
↓ redirects to ↓
https://braindock.app/shared-viewer.html#eyJ0aXRsZSI6...
```

---

## Security Considerations

### ✅ Safe
- No server-side storage
- No database
- No user authentication needed
- Data is client-side only

### ⚠️ Limitations
- URL length limits (~2000 chars)
- Anyone with link can view
- No password protection (yet)

### 🔒 Future Enhancements
- Add encryption for sensitive data
- Implement password protection
- Add expiration dates for links

---

## Testing Checklist

### Before Going Live
- [ ] Upload `shared-viewer.html` to server
- [ ] Test URL loads correctly
- [ ] Test with sample data in hash
- [ ] Check mobile responsiveness
- [ ] Verify all styles load
- [ ] Test on different browsers

### After Going Live
- [ ] Update extension to use new domain
- [ ] Test share button creates correct URLs
- [ ] Share test link with friend
- [ ] Monitor for any errors

---

## Troubleshooting

### "No Knowledge Found"
✅ **Expected** if no data in URL hash  
❌ **Problem** if data IS in URL hash
- Check browser console for errors
- Verify base64 encoding is valid
- Test with shorter data set

### Styles Not Loading
- Ensure all CSS is inline (already is)
- Check for Content Security Policy issues
- Verify no ad blockers interfering

### URL Too Long
- Use URL shortener
- Reduce number of concepts shared
- Implement server-side storage (advanced)

---

## Recommended Domains

### Good Options
- `braindock.app` ⭐ (Perfect!)
- `braindock.io`
- `getbraindock.com`
- `mybraindock.com`

### Domain Registrars
- Namecheap (cheap, reliable)
- Google Domains (simple)
- Cloudflare (free DNS)

---

## Cost Estimate

### Free Options
- GitHub Pages: **$0/month**
- Netlify: **$0/month** (100GB bandwidth)
- Vercel: **$0/month**

### Paid Options
- Domain: **~$10/year**
- Basic hosting: **$3-5/month**
- **Total: ~$50/year**

---

## Next Steps

1. **Test current setup** (extension URLs work)
2. **Buy domain** when ready
3. **Upload viewer file** to domain
4. **Update extension** to use new domain
5. **Share with the world!** 🚀

---

## Example Deployment (Vercel)

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Create project folder
mkdir braindock-viewer
cd braindock-viewer

# 3. Copy viewer file
cp /path/to/shared-viewer.html ./index.html

# 4. Deploy
vercel

# 5. Done! You get a URL like:
# https://braindock-viewer.vercel.app
```

---

**The viewer is ready to deploy anywhere! 🎉**

Just upload the HTML file and it works on any domain with zero configuration!
