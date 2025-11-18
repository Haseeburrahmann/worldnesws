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
          country: 'us',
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

        // If API access is denied (403), use sample data for demonstration
        if (error.response.status === 403) {
          console.log('Using sample data - NewsAPI free tier only works on localhost');
          return await this.useSampleData();
        }
      }
      return { success: false, error: error.message };
    }
  }

  /**
   * Use sample data when API is not available
   */
  async useSampleData() {
    const sampleArticles = [
      {
        id: this.generateId('Breaking: Global Climate Summit Reaches Historic Agreement'),
        title: 'Breaking: Global Climate Summit Reaches Historic Agreement',
        description: 'World leaders have reached a groundbreaking agreement on climate action, committing to significant reductions in carbon emissions by 2030.',
        content: 'In a historic moment for environmental policy, representatives from over 190 countries have signed a comprehensive climate agreement...',
        url: 'https://example.com/climate-summit',
        imageUrl: 'https://images.unsplash.com/photo-1611273426858-450d8e3c9fce?w=800',
        source: 'Global News Network',
        author: 'Environmental Correspondent',
        publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        category: 'world'
      },
      {
        id: this.generateId('Tech Giant Announces Revolutionary AI Breakthrough'),
        title: 'Tech Giant Announces Revolutionary AI Breakthrough',
        description: 'Major technology company unveils new artificial intelligence system that promises to transform multiple industries.',
        content: 'The breakthrough in AI technology could revolutionize healthcare, education, and scientific research...',
        url: 'https://example.com/ai-breakthrough',
        imageUrl: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
        source: 'Tech Today',
        author: 'Technology Reporter',
        publishedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        category: 'technology'
      },
      {
        id: this.generateId('Markets Rally on Positive Economic Data'),
        title: 'Markets Rally on Positive Economic Data',
        description: 'Stock markets worldwide surge following release of better-than-expected economic indicators and employment figures.',
        content: 'Global markets experienced significant gains today as investors responded positively to encouraging economic data...',
        url: 'https://example.com/markets-rally',
        imageUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800',
        source: 'Financial Times',
        author: 'Market Analyst',
        publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        category: 'business'
      },
      {
        id: this.generateId('Championship Final Ends in Dramatic Fashion'),
        title: 'Championship Final Ends in Dramatic Fashion',
        description: 'Thrilling sports championship concludes with last-minute victory in front of record-breaking crowd.',
        content: 'In one of the most exciting finals in recent history, the championship was decided in the final moments...',
        url: 'https://example.com/championship-final',
        imageUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800',
        source: 'Sports Network',
        author: 'Sports Journalist',
        publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        category: 'sports'
      },
      {
        id: this.generateId('Scientists Make Breakthrough in Cancer Research'),
        title: 'Scientists Make Breakthrough in Cancer Research',
        description: 'New treatment method shows promising results in early clinical trials, offering hope for cancer patients worldwide.',
        content: 'Researchers have developed a novel approach to treating certain types of cancer, with initial results exceeding expectations...',
        url: 'https://example.com/cancer-research',
        imageUrl: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=800',
        source: 'Health Science Today',
        author: 'Medical Correspondent',
        publishedAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
        category: 'health'
      },
      {
        id: this.generateId('Space Mission Discovers Potentially Habitable Exoplanet'),
        title: 'Space Mission Discovers Potentially Habitable Exoplanet',
        description: 'NASA telescope identifies Earth-like planet in nearby star system, sparking excitement in scientific community.',
        content: 'The discovery of an exoplanet with conditions potentially suitable for life has generated significant interest...',
        url: 'https://example.com/exoplanet',
        imageUrl: 'https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=800',
        source: 'Space News',
        author: 'Science Reporter',
        publishedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        category: 'science'
      },
      {
        id: this.generateId('New Renewable Energy Project to Power Millions'),
        title: 'New Renewable Energy Project to Power Millions',
        description: 'Massive solar and wind energy initiative announced, set to become one of the largest green energy projects globally.',
        content: 'The ambitious renewable energy project aims to provide clean power to millions of homes...',
        url: 'https://example.com/renewable-energy',
        imageUrl: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800',
        source: 'Energy Watch',
        author: 'Environmental Reporter',
        publishedAt: new Date(Date.now() - 14 * 60 * 60 * 1000).toISOString(),
        category: 'world'
      },
      {
        id: this.generateId('International Film Festival Showcases Record Number of Entries'),
        title: 'International Film Festival Showcases Record Number of Entries',
        description: 'Annual film festival opens with unprecedented global participation and diverse selection of independent films.',
        content: 'This years festival features films from over 80 countries, representing a rich tapestry of global cinema...',
        url: 'https://example.com/film-festival',
        imageUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=800',
        source: 'Entertainment Weekly',
        author: 'Film Critic',
        publishedAt: new Date(Date.now() - 16 * 60 * 60 * 1000).toISOString(),
        category: 'entertainment'
      }
    ];

    const hotNews = sampleArticles.slice(0, this.hotNewsCount);

    await this.saveNews({
      articles: sampleArticles,
      hotNews,
      lastUpdated: new Date().toISOString(),
      usingSampleData: true
    });

    console.log(`✓ Loaded ${sampleArticles.length} sample news articles`);
    console.log(`✓ ${hotNews.length} hot news articles selected`);
    console.log('ℹ To use real news: Run this server on your local machine (localhost)');

    return { success: true, count: sampleArticles.length };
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
          country: 'us',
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
