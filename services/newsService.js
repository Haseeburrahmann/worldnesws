const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');

class NewsService {
  constructor() {
    this.apiKey = process.env.NEWS_API_KEY;
    this.baseUrl = 'https://newsapi.org/v2';
    this.dataDir = path.join(__dirname, '..', 'data');
    this.newsFile = path.join(this.dataDir, 'news.json');
    this.hotNewsCount = parseInt(process.env.HOT_NEWS_COUNT) || 4;
  }

  /**
   * Initialize data directory
   */
  async initialize() {
    try {
      await fs.mkdir(this.dataDir, { recursive: true });

      // Check if news file exists, if not create it with empty data
      try {
        await fs.access(this.newsFile);
      } catch {
        await this.saveNews({ articles: [], lastUpdated: null, hotNews: [] });
      }

      console.log('News service initialized');
    } catch (error) {
      console.error('Error initializing news service:', error.message);
    }
  }

  /**
   * Fetch latest world news from News API
   */
  async fetchLatestNews() {
    try {
      console.log('Fetching latest news from News API...');

      const response = await axios.get(`${this.baseUrl}/top-headlines`, {
        params: {
          category: 'general',
          language: 'en',
          pageSize: 100,
          apiKey: this.apiKey
        }
      });

      if (response.data && response.data.articles) {
        const articles = response.data.articles
          .filter(article => article.title && article.description && article.urlToImage)
          .map(article => ({
            id: this.generateId(article.title),
            title: article.title,
            description: article.description,
            content: article.content || article.description,
            url: article.url,
            imageUrl: article.urlToImage,
            source: article.source.name,
            author: article.author,
            publishedAt: article.publishedAt,
            category: 'world'
          }));

        // Select hot news (top articles)
        const hotNews = articles.slice(0, this.hotNewsCount);

        await this.saveNews({
          articles,
          hotNews,
          lastUpdated: new Date().toISOString()
        });

        console.log(`Successfully fetched and saved ${articles.length} news articles`);
        console.log(`${hotNews.length} hot news articles selected`);

        return { success: true, count: articles.length };
      }
    } catch (error) {
      console.error('Error fetching news:', error.message);
      if (error.response) {
        console.error('API Response:', error.response.data);
      }
      return { success: false, error: error.message };
    }
  }

  /**
   * Fetch news by category
   */
  async fetchNewsByCategory(category) {
    try {
      const validCategories = ['business', 'entertainment', 'general', 'health', 'science', 'sports', 'technology'];

      if (!validCategories.includes(category.toLowerCase())) {
        category = 'general';
      }

      const response = await axios.get(`${this.baseUrl}/top-headlines`, {
        params: {
          category: category.toLowerCase(),
          language: 'en',
          pageSize: 50,
          apiKey: this.apiKey
        }
      });

      if (response.data && response.data.articles) {
        return response.data.articles
          .filter(article => article.title && article.description && article.urlToImage)
          .map(article => ({
            id: this.generateId(article.title),
            title: article.title,
            description: article.description,
            content: article.content || article.description,
            url: article.url,
            imageUrl: article.urlToImage,
            source: article.source.name,
            author: article.author,
            publishedAt: article.publishedAt,
            category: category
          }));
      }

      return [];
    } catch (error) {
      console.error(`Error fetching news for category ${category}:`, error.message);
      return [];
    }
  }

  /**
   * Get all stored news articles
   */
  async getAllNews() {
    try {
      const data = await this.loadNews();
      return data.articles || [];
    } catch (error) {
      console.error('Error getting all news:', error.message);
      return [];
    }
  }

  /**
   * Get hot/top news articles
   */
  async getHotNews() {
    try {
      const data = await this.loadNews();
      return data.hotNews || [];
    } catch (error) {
      console.error('Error getting hot news:', error.message);
      return [];
    }
  }

  /**
   * Get news metadata (last updated time, counts)
   */
  async getNewsMetadata() {
    try {
      const data = await this.loadNews();
      return {
        lastUpdated: data.lastUpdated,
        totalArticles: data.articles?.length || 0,
        hotNewsCount: data.hotNews?.length || 0
      };
    } catch (error) {
      return {
        lastUpdated: null,
        totalArticles: 0,
        hotNewsCount: 0
      };
    }
  }

  /**
   * Save news to file
   */
  async saveNews(data) {
    try {
      await fs.writeFile(this.newsFile, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Error saving news:', error.message);
    }
  }

  /**
   * Load news from file
   */
  async loadNews() {
    try {
      const data = await fs.readFile(this.newsFile, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      return { articles: [], hotNews: [], lastUpdated: null };
    }
  }

  /**
   * Generate unique ID from title
   */
  generateId(title) {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 50) + '-' + Date.now();
  }
}

module.exports = NewsService;
