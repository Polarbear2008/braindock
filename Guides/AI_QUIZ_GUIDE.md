# 🤖 AI-Powered Quiz Feature - Setup Guide

## What's New?

Your extension now has **TWO** quiz modes:

1. **📝 Regular Quiz** - From your highlights (existing feature)
2. **🤖 AI Quiz** - From entire webpage content using OpenAI (NEW!)

---

## 🚀 Quick Setup

### Step 1: Get OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Sign up or log in
3. Click **"Create new secret key"**
4. Copy the key (starts with `sk-...`)
5. **Important**: You'll need to add payment method to OpenAI account

### Step 2: Add API Key to Extension

1. Click the extension icon
2. In the **Settings** section at the top
3. Paste your API key in the input field
4. Click **"Save Key"**
5. You'll see ✅ confirmation

---

## 📖 How to Use

### Option 1: AI Quiz (From Entire Page)

**Best for**: Learning from articles, blog posts, research papers

1. Open any article/webpage you want to learn from
2. Click the extension icon
3. Click **"🤖 Generate AI Quiz (from page)"**
4. Wait 10-20 seconds (AI is analyzing the content)
5. Answer the 5 AI-generated questions
6. Get instant feedback with explanations!

**Features:**
- ✅ Analyzes entire page content
- ✅ Generates 5 high-quality questions
- ✅ Mix of difficulty levels
- ✅ Includes explanations for each answer
- ✅ No need to highlight anything first

### Option 2: Regular Quiz (From Your Highlights)

**Best for**: Reviewing specific concepts you saved

1. Highlight and save text using "Add to Research Map"
2. Click extension icon
3. Click **"Generate Quiz (from highlights)"**
4. Answer questions based on your saved highlights

---

## 💰 Pricing

OpenAI API costs:
- **GPT-4o-mini**: ~$0.15 per 1M input tokens, ~$0.60 per 1M output tokens
- **Average quiz**: ~$0.001-0.003 per quiz (very cheap!)
- **Example**: 100 quizzes = ~$0.10-0.30

You can change the model in `openai-service.js` if you want:
- `gpt-4o-mini` - Cheaper, faster, good quality
- `gpt-4` - More expensive, better quality

---

## 🎯 When to Use Each Mode

### Use AI Quiz When:
- ✅ Reading long articles
- ✅ Want comprehensive coverage
- ✅ Don't want to manually highlight
- ✅ Need explanations
- ✅ Studying for exams

### Use Regular Quiz When:
- ✅ Reviewing specific highlights
- ✅ Testing retention over time
- ✅ Want to see original context on wrong answers
- ✅ Building your research map
- ✅ Free (no API costs)

---

## 🔧 Troubleshooting

### "Please set your OpenAI API key"
- You haven't saved an API key yet
- Go to Settings and add your key

### "OpenAI API error: ..."
- **Invalid API key**: Check you copied it correctly
- **Insufficient quota**: Add payment method to OpenAI account
- **Rate limit**: Wait a minute and try again

### "Page content too short"
- The page doesn't have enough text
- Try a different article/page

### "Could not extract page content"
- Some websites block content extraction
- Try a different site (Wikipedia works great!)

---

## 📊 What Makes a Good Quiz?

The AI generates questions that:
- ✅ Test understanding, not just memorization
- ✅ Have plausible but distinguishable options
- ✅ Cover main concepts and key information
- ✅ Include helpful explanations
- ✅ Mix difficulty levels

---

## 🎓 Example Workflow

### Studying a Wikipedia Article:

1. **Open article** about "Quantum Mechanics"
2. **Click extension** icon
3. **Click "🤖 Generate AI Quiz"**
4. **Wait** for AI to analyze (15 seconds)
5. **Answer 5 questions** about the article
6. **Learn** from explanations on wrong answers
7. **Repeat** with different articles!

### Building Research Map:

1. **Highlight** important concepts as you read
2. **Right-click** → "Add to Research Map"
3. **Continue** reading and highlighting
4. **Later**: Click "Generate Quiz (from highlights)"
5. **Review** your saved concepts
6. **Wrong answers** → Extension shows original context

---

## 🔐 Privacy & Security

- ✅ API key stored locally in your browser
- ✅ Never shared with anyone except OpenAI
- ✅ Page content sent to OpenAI for quiz generation
- ✅ No data stored on our servers (we don't have any!)

---

## 💡 Pro Tips

1. **Use AI Quiz for first-time learning**
   - Get comprehensive coverage of new material

2. **Use Regular Quiz for review**
   - Test retention of concepts you highlighted

3. **Combine both modes**
   - AI quiz when reading
   - Regular quiz days/weeks later for review

4. **Save your API key**
   - You only need to enter it once
   - It's saved in your browser

5. **Try different websites**
   - Wikipedia, Medium, research papers
   - Educational blogs, news articles
   - Any text-heavy content works!

---

## 🎉 You're Ready!

1. ✅ Get API key from OpenAI
2. ✅ Save it in extension settings
3. ✅ Open any article
4. ✅ Click "🤖 Generate AI Quiz"
5. ✅ Start learning!

---

## 📝 Quick Reference

| Feature | AI Quiz | Regular Quiz |
|---------|---------|--------------|
| **Source** | Entire page | Your highlights |
| **Setup** | API key needed | No setup |
| **Cost** | ~$0.001-0.003/quiz | Free |
| **Questions** | 5 AI-generated | 3-5 from highlights |
| **Explanations** | ✅ Yes | ❌ No |
| **Speed** | 10-20 seconds | Instant |
| **Best for** | Learning new content | Reviewing saved concepts |

---

**Happy Learning with AI! 🤖📚**
