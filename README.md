# Movie Review Platform

A comprehensive movie review platform built with React frontend and Node.js backend, featuring user authentication, movie browsing, review system, and watchlist functionality.

## Features

### Frontend (React)
- 🏠 Home page with featured movies and trending films
- 🎬 Movie listing with search and filter functionality
- 📝 Individual movie pages with details and reviews
- 👤 User profile with review history and watchlist
- ⭐ Review submission with star ratings
- 📋 Movie watchlist functionality
- 🔐 User authentication and authorization
- 📱 Responsive design

### Backend (Node.js + Express + MongoDB)
- 🚀 RESTful API with comprehensive endpoints
- 🔒 JWT-based authentication
- 📊 MongoDB database with optimized schemas
- ⚡ Data validation and error handling
- 🔄 Real-time rating calculations
- 📄 Pagination and filtering support

## Tech Stack

### Frontend
- React 18
- React Router
- Context API for state management
- Axios for API calls
- CSS3 with modern styling

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcrypt for password hashing
- Express Validator for data validation

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd movie-review-platform
```

2. Install all dependencies:
```bash
npm run install-all
```

3. Set up environment variables:
   - Copy `backend/.env.example` to `backend/.env`
   - Update the MongoDB connection string and JWT secret

4. Start the development servers:
```bash
npm run dev
```

This will start both the backend server (port 5000) and frontend development server (port 3000).

### Project Structure

```
movie-review-platform/
├── backend/                 # Node.js backend
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── controllers/        # Route controllers
│   └── utils/              # Utility functions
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

## API Endpoints

### Movies
- `GET /api/movies` - Get all movies (with pagination/filtering)
- `GET /api/movies/:id` - Get specific movie with reviews
- `POST /api/movies` - Add new movie (admin only)

### Reviews
- `GET /api/movies/:id/reviews` - Get reviews for a movie
- `POST /api/movies/:id/reviews` - Submit new review

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile
- `GET /api/users/:id/watchlist` - Get user's watchlist
- `POST /api/users/:id/watchlist` - Add movie to watchlist
- `DELETE /api/users/:id/watchlist/:movieId` - Remove from watchlist

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.
