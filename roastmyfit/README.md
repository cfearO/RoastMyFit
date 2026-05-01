# RoastMyFit 🔥

AI-powered fashion roasting app built with Next.js + Claude AI.

## Deploy to Vercel (5 minutes)

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
# Create a new repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/roastmyfit.git
git push -u origin main
```

### 2. Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **"Add New Project"**
3. Import your `roastmyfit` repository
4. Under **Environment Variables**, add:
   - Key: `ANTHROPIC_API_KEY`
   - Value: your key from [console.anthropic.com](https://console.anthropic.com)
5. Click **Deploy**

Done! Vercel gives you a public URL you can open on your phone.

## Local Development

```bash
cp .env.local.example .env.local
# Add your API key to .env.local

npm install
npm run dev
# Open http://localhost:3000
```

## How it works

- `app/page.js` — the full UI (React client component)
- `app/api/roast/route.js` — server-side API route that calls Anthropic (no CORS issues)
- The image is sent base64-encoded to the API route, which calls Claude with vision
