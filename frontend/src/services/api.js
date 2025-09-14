import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (username, email, password) => api.post('/auth/register', { username, email, password }),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (userData) => api.put(`/users/${userData.id}`, userData),
  logout: () => api.post('/auth/logout'),
  refreshToken: () => api.post('/auth/refresh'),
};

// Movies API
export const moviesAPI = {
  getMovies: (params) => api.get('/movies', { params }),
  getMovie: (id) => api.get(`/movies/${id}`),
  getFeaturedMovies: (limit = 10) => api.get('/movies/featured', { params: { limit } }),
  getTrendingMovies: (limit = 10) => api.get('/movies/trending', { params: { limit } }),
  createMovie: (movieData) => api.post('/movies', movieData),
  updateMovie: (id, movieData) => api.put(`/movies/${id}`, movieData),
  deleteMovie: (id) => api.delete(`/movies/${id}`),
  getMovieReviews: (id, params) => api.get(`/movies/${id}/reviews`, { params }),
};

// Reviews API
export const reviewsAPI = {
  getReviews: (params) => api.get('/reviews', { params }),
  getReview: (id) => api.get(`/reviews/${id}`),
  createReview: (reviewData) => api.post('/reviews', reviewData),
  updateReview: (id, reviewData) => api.put(`/reviews/${id}`, reviewData),
  deleteReview: (id) => api.delete(`/reviews/${id}`),
  voteHelpful: (id, isHelpful) => api.post(`/reviews/${id}/helpful`, { isHelpful }),
  getUserReviews: (userId, params) => api.get(`/reviews/user/${userId}`, { params }),
};

// Users API
export const usersAPI = {
  getUser: (id) => api.get(`/users/${id}`),
  updateUser: (id, userData) => api.put(`/users/${id}`, userData),
  deleteUser: (id) => api.delete(`/users/${id}`),
  getUserReviews: (id, params) => api.get(`/users/${id}/reviews`, { params }),
  getUserStats: (id) => api.get(`/users/${id}/stats`),
  getUsers: (params) => api.get('/users', { params }),
};

// Watchlist API
export const watchlistAPI = {
  getWatchlist: (userId, params) => api.get(`/watchlist/${userId}`, { params }),
  addToWatchlist: (userId, movieId, data) => api.post(`/watchlist/${userId}`, { movieId, ...data }),
  updateWatchlistItem: (userId, movieId, data) => api.put(`/watchlist/${userId}/${movieId}`, data),
  removeFromWatchlist: (userId, movieId) => api.delete(`/watchlist/${userId}/${movieId}`),
  getWatchlistStats: (userId) => api.get(`/watchlist/${userId}/stats`),
  markAsWatched: (userId, movieId, rating) => api.post(`/watchlist/${userId}/${movieId}/mark-watched`, { rating }),
};

export default api;
