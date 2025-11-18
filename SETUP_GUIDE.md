# World News Website - Setup Guide

## Quick Start

Follow these steps to get your World News website up and running:

### Step 1: Get Your News API Key

1. Go to [https://newsapi.org/register](https://newsapi.org/register)
2. Sign up for a free account
3. Verify your email address
4. Copy your API key from the dashboard

**Free tier includes:**
- 100 requests per day
- Access to headlines and articles
- Perfect for development and small projects

### Step 2: Install Node.js

Make sure you have Node.js installed (version 14 or higher):

```bash
node --version
```

If not installed, download from [https://nodejs.org/](https://nodejs.org/)

### Step 3: Install Dependencies

```bash
npm install
```

This will install:
- Express.js (web server)
- Axios (HTTP client)
- node-cron (scheduled tasks)
- dotenv (environment variables)
- cors (cross-origin support)

### Step 4: Configure Environment

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and add your News API key:

```env
NEWS_API_KEY=your_actual_api_key_here
PORT=3000
UPDATE_INTERVAL=3
HOT_NEWS_COUNT=4
```

**Configuration Options:**

- `NEWS_API_KEY`: Your NewsAPI.org API key (required)
- `PORT`: Server port (default: 3000)
- `UPDATE_INTERVAL`: How often to fetch news in hours (default: 3)
- `HOT_NEWS_COUNT`: Number of hot news articles to display (default: 4)

### Step 5: Start the Server

**Development mode (with auto-restart on file changes):**

```bash
npm run dev
```

**Production mode:**

```bash
npm start
```

### Step 6: Access the Website

Open your browser and go to:

```
http://localhost:3000
```

## Features Overview

### Automatic Updates

- News is automatically fetched every 3-4 hours (configurable)
- Hot news section shows the top 3-4 most recent articles
- Frontend auto-refreshes every 30 minutes
- Manual refresh button available

### Categories

Browse news by category:
- All News (default)
- Business
- Technology
- Sports
- Entertainment
- Science
- Health

### Responsive Design

- Mobile-first design
- Works on all screen sizes
- Touch-friendly navigation
- Optimized images

## API Endpoints

Your server provides these endpoints:

### Get All News
```
GET /api/news
```

Returns all cached news articles with metadata.

### Get Hot News
```
GET /api/news/hot
```

Returns top 3-4 hot news articles.

### Get News by Category
```
GET /api/news/category/:category
```

Returns news for a specific category (business, technology, sports, etc.).

### Manual Refresh
```
POST /api/refresh
```

Manually triggers a news fetch from the API.

### Health Check
```
GET /api/health
```

Returns server status and uptime.

## Troubleshooting

### API Key Issues

**Error: "API key is invalid"**
- Double-check your API key in `.env`
- Make sure there are no extra spaces
- Verify your API key is active at newsapi.org

**Error: "Too many requests"**
- Free tier has 100 requests/day limit
- Increase `UPDATE_INTERVAL` to reduce requests
- Consider upgrading your NewsAPI plan

### Server Issues

**Error: "Port already in use"**
```bash
# Change PORT in .env to a different number
PORT=3001
```

**Error: "Cannot find module"**
```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

### No News Displaying

1. Check if server fetched news successfully (check console logs)
2. Look for errors in browser console (F12)
3. Try manual refresh button
4. Check `data/news.json` file exists and has content

## Deployment

### Deploy to Heroku

1. Install Heroku CLI
2. Create a new Heroku app:
   ```bash
   heroku create your-app-name
   ```
3. Set environment variables:
   ```bash
   heroku config:set NEWS_API_KEY=your_api_key
   ```
4. Deploy:
   ```bash
   git push heroku main
   ```

### Deploy to Vercel/Netlify

These platforms work best with static sites. For this Node.js app, consider:
- Railway.app
- Render.com
- DigitalOcean App Platform

## Customization

### Change Update Frequency

Edit `.env`:
```env
UPDATE_INTERVAL=6  # Update every 6 hours instead of 3
```

### Change Hot News Count

Edit `.env`:
```env
HOT_NEWS_COUNT=6  # Show 6 hot news instead of 4
```

### Customize Styling

Edit `public/styles.css` to change:
- Colors (see CSS variables in `:root`)
- Layout
- Fonts
- Responsive breakpoints

### Add More Categories

Edit `public/index.html` to add navigation items:
```html
<li><button class="nav-link" data-category="general">General</button></li>
```

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review NewsAPI.org documentation
3. Check browser console for errors
4. Verify server logs for API errors

## License

ISC License - Free to use and modify.
