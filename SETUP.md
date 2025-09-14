# Movie Review Platform - Setup Guide

This guide will help you set up and run the Movie Review Platform on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** (v4.4 or higher) - [Download here](https://www.mongodb.com/try/download/community)
- **Git** - [Download here](https://git-scm.com/)

## Quick Start

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd movie-review-platform
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install all dependencies (backend + frontend)
npm run install-all
```

### 3. Set Up Environment Variables

1. Copy the environment example file:
```bash
cp backend/env.example backend/.env
```

2. Edit `backend/.env` with your configuration:
```env
# Database
MONGODB_URI=mongodb://localhost:27017/movie-review-platform

# JWT
JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random
JWT_EXPIRE=7d

# Server
PORT=5000
NODE_ENV=development

# CORS
CLIENT_URL=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 4. Start MongoDB

**Option A: Local MongoDB**
```bash
# Start MongoDB service (Windows)
net start MongoDB

# Start MongoDB service (macOS/Linux)
sudo systemctl start mongod
# or
brew services start mongodb-community
```

**Option B: MongoDB Atlas (Cloud)**
- Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
- Create a new cluster
- Get your connection string and update `MONGODB_URI` in `.env`

### 5. Seed the Database (Optional)

```bash
cd backend
npm run seed
```

This will populate your database with sample movies, users, and reviews.

### 6. Start the Application

```bash
# From the root directory
npm run dev
```

This will start both the backend server (port 5000) and frontend development server (port 3000).

## Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## Demo Accounts

After seeding the database, you can use these demo accounts:

| Username | Email | Password |
|----------|-------|----------|
| moviebuff123 | moviebuff@example.com | password123 |
| cinemafan | cinemafan@example.com | password123 |
| actionlover | action@example.com | password123 |

## Project Structure

```
movie-review-platform/
├── backend/                 # Node.js backend
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── controllers/        # Route controllers
│   ├── utils/              # Utility functions
│   ├── scripts/            # Database scripts
│   └── server.js           # Main server file
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React Context
│   │   ├── services/       # API services
│   │   └── utils/          # Utility functions
│   └── public/             # Static assets
└── README.md
```

## Available Scripts

### Root Level
- `npm run dev` - Start both backend and frontend
- `npm run server` - Start only backend
- `npm run client` - Start only frontend
- `npm run install-all` - Install all dependencies
- `npm run build` - Build frontend for production

### Backend
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run seed` - Seed database with sample data
- `npm test` - Run tests

### Frontend
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `POST /api/auth/logout` - User logout

### Movies
- `GET /api/movies` - Get all movies (with pagination/filtering)
- `GET /api/movies/:id` - Get specific movie with reviews
- `GET /api/movies/featured` - Get featured movies
- `GET /api/movies/trending` - Get trending movies
- `POST /api/movies` - Add new movie (admin only)

### Reviews
- `GET /api/reviews` - Get all reviews
- `GET /api/reviews/:id` - Get specific review
- `POST /api/reviews` - Submit new review
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review
- `POST /api/reviews/:id/helpful` - Vote on review helpfulness

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile
- `GET /api/users/:id/reviews` - Get user's reviews
- `GET /api/users/:id/stats` - Get user statistics

### Watchlist
- `GET /api/watchlist/:userId` - Get user's watchlist
- `POST /api/watchlist/:userId` - Add movie to watchlist
- `PUT /api/watchlist/:userId/:movieId` - Update watchlist item
- `DELETE /api/watchlist/:userId/:movieId` - Remove from watchlist
- `GET /api/watchlist/:userId/stats` - Get watchlist statistics

## Features

### Frontend Features
- ✅ Responsive design with modern UI
- ✅ User authentication (login/register)
- ✅ Movie browsing with search and filters
- ✅ Movie details with reviews and ratings
- ✅ Review submission with star ratings
- ✅ User profiles with review history
- ✅ Watchlist functionality
- ✅ Real-time rating calculations
- ✅ Error handling and loading states

### Backend Features
- ✅ RESTful API with comprehensive endpoints
- ✅ JWT-based authentication
- ✅ MongoDB database with optimized schemas
- ✅ Data validation and error handling
- ✅ Rate limiting and security middleware
- ✅ Pagination and filtering support
- ✅ Sample data seeding

## Troubleshooting

### Common Issues

**1. MongoDB Connection Error**
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
- Ensure MongoDB is running
- Check your `MONGODB_URI` in `.env`
- For Windows: Make sure MongoDB service is started

**2. Port Already in Use**
```
Error: listen EADDRINUSE :::5000
```
- Change the PORT in `backend/.env`
- Or kill the process using the port

**3. Frontend Build Errors**
```
Module not found: Can't resolve 'react-router-dom'
```
- Run `npm run install-all` to install all dependencies
- Or manually install: `cd frontend && npm install`

**4. CORS Errors**
- Ensure `CLIENT_URL` in `.env` matches your frontend URL
- Default should be `http://localhost:3000`

### Database Issues

**Reset Database**
```bash
# Stop the application
# Delete the database
mongo movie-review-platform --eval "db.dropDatabase()"
# Restart and seed
npm run seed
```

**Check Database Connection**
```bash
# Test MongoDB connection
mongo movie-review-platform --eval "db.stats()"
```

## Production Deployment

### Backend Deployment

1. Set environment variables:
```env
NODE_ENV=production
MONGODB_URI=your-production-mongodb-uri
JWT_SECRET=your-production-jwt-secret
```

2. Build and start:
```bash
cd backend
npm install --production
npm start
```

### Frontend Deployment

1. Build the frontend:
```bash
cd frontend
npm run build
```

2. Serve the `build` folder with a web server (nginx, Apache, etc.)

### Environment Variables for Production

```env
# Production settings
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/movie-review-platform
JWT_SECRET=your-super-secure-jwt-secret-key
JWT_EXPIRE=7d
CLIENT_URL=https://your-frontend-domain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

If you encounter any issues or have questions:

1. Check the troubleshooting section above
2. Search existing issues in the repository
3. Create a new issue with detailed information about your problem

## Acknowledgments

- React for the frontend framework
- Node.js and Express for the backend
- MongoDB for the database
- All the open-source libraries used in this project
