require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const path = require('path');
const NewsService = require('./services/newsService');

const app = express();
const PORT = process.env.PORT || 3000;
const UPDATE_INTERVAL = parseInt(process.env.UPDATE_INTERVAL) || 3;

// Initialize news service
const newsService = new NewsService();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// API Routes

/**
 * Get all news articles
 */
app.get('/api/news', async (req, res) => {
  try {
    const articles = await newsService.getAllNews();
    const metadata = await newsService.getNewsMetadata();

    res.json({
      success: true,
      data: articles,
      metadata
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch news articles'
    });
  }
});

/**
 * Get hot/top news articles
 */
app.get('/api/news/hot', async (req, res) => {
  try {
    const hotNews = await newsService.getHotNews();
    const metadata = await newsService.getNewsMetadata();

    res.json({
      success: true,
      data: hotNews,
      metadata
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch hot news'
    });
  }
});

/**
 * Get news by category
 */
app.get('/api/news/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const articles = await newsService.fetchNewsByCategory(category);

    res.json({
      success: true,
      data: articles,
      category
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: `Failed to fetch news for category: ${req.params.category}`
    });
  }
});

/**
 * Get news metadata (last update time, counts)
 */
app.get('/api/metadata', async (req, res) => {
  try {
    const metadata = await newsService.getNewsMetadata();
    res.json({
      success: true,
      data: metadata
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch metadata'
    });
  }
});

/**
 * Manual refresh endpoint (for testing/admin)
 */
app.post('/api/refresh', async (req, res) => {
  try {
    console.log('Manual refresh triggered');
    const result = await newsService.fetchLatestNews();

    res.json({
      success: result.success,
      message: result.success ? `Successfully fetched ${result.count} articles` : 'Failed to fetch news',
      error: result.error
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to refresh news'
    });
  }
});

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'running',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Serve index.html for root route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Initialize and start server
async function startServer() {
  try {
    // Initialize news service
    await newsService.initialize();

    // Fetch initial news
    console.log('Fetching initial news data...');
    await newsService.fetchLatestNews();

    // Setup automatic news updates using cron
    // Run every X hours based on UPDATE_INTERVAL
    const cronSchedule = `0 */${UPDATE_INTERVAL} * * *`; // Every X hours

    cron.schedule(cronSchedule, async () => {
      console.log(`[${new Date().toISOString()}] Running scheduled news update...`);
      await newsService.fetchLatestNews();
    });

    console.log(`Automatic news updates scheduled every ${UPDATE_INTERVAL} hours`);

    // Start server
    app.listen(PORT, () => {
      console.log('='.repeat(50));
      console.log('🌍 World News Website Server');
      console.log('='.repeat(50));
      console.log(`✓ Server running on http://localhost:${PORT}`);
      console.log(`✓ API available at http://localhost:${PORT}/api`);
      console.log(`✓ Auto-update interval: ${UPDATE_INTERVAL} hours`);
      console.log(`✓ Hot news count: ${process.env.HOT_NEWS_COUNT || 4}`);
      console.log('='.repeat(50));

      if (!process.env.NEWS_API_KEY || process.env.NEWS_API_KEY === 'your_api_key_here') {
        console.warn('⚠️  WARNING: NEWS_API_KEY not configured!');
        console.warn('   Please set your News API key in .env file');
        console.warn('   Get your free key from: https://newsapi.org/');
        console.log('='.repeat(50));
      }
    });

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nShutting down server...');
  process.exit(0);
});

// Start the server
startServer();
