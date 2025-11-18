# World News Website

A fully functional responsive world news website that automatically fetches and displays the latest news from around the world using the News API.

## Features

- **Automatic News Updates**: Fetches latest news every 3-4 hours automatically
- **Hot News Display**: Shows 3-4 top/hot news articles prominently
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Category Filtering**: Browse news by categories (World, Technology, Business, Sports, etc.)
- **Real-time Updates**: News articles are automatically updated in the background

## Setup Instructions

### 1. Get News API Key

1. Visit [https://newsapi.org/](https://newsapi.org/)
2. Sign up for a free account
3. Copy your API key

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your News API key:
   ```
   NEWS_API_KEY=your_actual_api_key_here
   ```

### 4. Run the Application

**Development mode (with auto-restart):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

### 5. Access the Website

Open your browser and navigate to:
```
http://localhost:3000
```

## Configuration

You can customize the following in `.env`:

- `PORT`: Server port (default: 3000)
- `UPDATE_INTERVAL`: How often to fetch news in hours (default: 3)
- `HOT_NEWS_COUNT`: Number of hot news to display (default: 4)

## Project Structure

```
worldnesws/
├── server.js           # Main server file
├── public/             # Frontend files
│   ├── index.html      # Main HTML file
│   ├── styles.css      # Responsive styles
│   └── script.js       # Frontend JavaScript
├── services/           # Backend services
│   └── newsService.js  # News API integration
├── data/               # Data storage
│   └── news.json       # Cached news articles
├── package.json        # Dependencies
└── .env                # Configuration (create from .env.example)
```

## API Endpoints

- `GET /api/news` - Get all news articles
- `GET /api/news/hot` - Get hot/top news articles
- `GET /api/news/category/:category` - Get news by category

## License

ISC
