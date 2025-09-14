const mongoose = require('mongoose');
const User = require('../models/User');
const Movie = require('../models/Movie');
const Review = require('../models/Review');
const Watchlist = require('../models/Watchlist');

const sampleUsers = [
  {
    username: 'moviebuff123',
    email: 'moviebuff@example.com',
    password: 'password123',
    bio: 'Passionate movie lover and critic. Always looking for the next great film!',
    preferences: {
      favoriteGenres: ['Drama', 'Thriller', 'Sci-Fi'],
      notifications: {
        email: true,
        newReviews: true,
        watchlistUpdates: true
      }
    }
  },
  {
    username: 'cinemafan',
    email: 'cinemafan@example.com',
    password: 'password123',
    bio: 'Film student and aspiring director. Love analyzing cinematography and storytelling.',
    preferences: {
      favoriteGenres: ['Drama', 'Documentary', 'Art House'],
      notifications: {
        email: true,
        newReviews: true,
        watchlistUpdates: false
      }
    }
  },
  {
    username: 'actionlover',
    email: 'action@example.com',
    password: 'password123',
    bio: 'All about explosions, car chases, and epic fight scenes!',
    preferences: {
      favoriteGenres: ['Action', 'Adventure', 'Thriller'],
      notifications: {
        email: false,
        newReviews: true,
        watchlistUpdates: true
      }
    }
  }
];

const sampleMovies = [
  {
    title: 'Inception',
    genre: ['Action', 'Sci-Fi', 'Thriller'],
    releaseYear: 2010,
    director: 'Christopher Nolan',
    cast: [
      { name: 'Leonardo DiCaprio', character: 'Dom Cobb' },
      { name: 'Marion Cotillard', character: 'Mal Cobb' },
      { name: 'Tom Hardy', character: 'Eames' },
      { name: 'Elliot Page', character: 'Ariadne' }
    ],
    synopsis: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.',
    posterUrl: 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg',
    trailerUrl: 'https://www.youtube.com/watch?v=YoHD9XEInc0',
    duration: 148,
    language: 'English',
    country: 'USA',
    budget: 160000000,
    revenue: 836836967
  },
  {
    title: 'The Dark Knight',
    genre: ['Action', 'Crime', 'Drama'],
    releaseYear: 2008,
    director: 'Christopher Nolan',
    cast: [
      { name: 'Christian Bale', character: 'Bruce Wayne / Batman' },
      { name: 'Heath Ledger', character: 'Joker' },
      { name: 'Aaron Eckhart', character: 'Harvey Dent' },
      { name: 'Michael Caine', character: 'Alfred Pennyworth' }
    ],
    synopsis: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
    posterUrl: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    trailerUrl: 'https://www.youtube.com/watch?v=EXeTwQWrcwY',
    duration: 152,
    language: 'English',
    country: 'USA',
    budget: 185000000,
    revenue: 1004558444
  },
  {
    title: 'Pulp Fiction',
    genre: ['Crime', 'Drama'],
    releaseYear: 1994,
    director: 'Quentin Tarantino',
    cast: [
      { name: 'John Travolta', character: 'Vincent Vega' },
      { name: 'Samuel L. Jackson', character: 'Jules Winnfield' },
      { name: 'Uma Thurman', character: 'Mia Wallace' },
      { name: 'Bruce Willis', character: 'Butch Coolidge' }
    ],
    synopsis: 'The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.',
    posterUrl: 'https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg',
    trailerUrl: 'https://www.youtube.com/watch?v=s7EdQ4FqbhY',
    duration: 154,
    language: 'English',
    country: 'USA',
    budget: 8000000,
    revenue: 213928762
  },
  {
    title: 'The Shawshank Redemption',
    genre: ['Drama'],
    releaseYear: 1994,
    director: 'Frank Darabont',
    cast: [
      { name: 'Tim Robbins', character: 'Andy Dufresne' },
      { name: 'Morgan Freeman', character: 'Ellis Boyd "Red" Redding' },
      { name: 'Bob Gunton', character: 'Warden Norton' },
      { name: 'William Sadler', character: 'Heywood' }
    ],
    synopsis: 'Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.',
    posterUrl: 'https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg',
    trailerUrl: 'https://www.youtube.com/watch?v=6hB3S9bIaco',
    duration: 142,
    language: 'English',
    country: 'USA',
    budget: 25000000,
    revenue: 28341469
  },
  {
    title: 'Forrest Gump',
    genre: ['Drama', 'Romance'],
    releaseYear: 1994,
    director: 'Robert Zemeckis',
    cast: [
      { name: 'Tom Hanks', character: 'Forrest Gump' },
      { name: 'Robin Wright', character: 'Jenny Curran' },
      { name: 'Gary Sinise', character: 'Lieutenant Dan Taylor' },
      { name: 'Sally Field', character: 'Mrs. Gump' }
    ],
    synopsis: 'The presidencies of Kennedy and Johnson, the Vietnam War, the Watergate scandal and other historical events unfold from the perspective of an Alabama man with an IQ of 75.',
    posterUrl: 'https://image.tmdb.org/t/p/w500/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg',
    trailerUrl: 'https://www.youtube.com/watch?v=bLvqoHBptjg',
    duration: 142,
    language: 'English',
    country: 'USA',
    budget: 55000000,
    revenue: 677387716
  },
  {
    title: 'The Matrix',
    genre: ['Action', 'Sci-Fi'],
    releaseYear: 1999,
    director: 'Lana Wachowski, Lilly Wachowski',
    cast: [
      { name: 'Keanu Reeves', character: 'Neo' },
      { name: 'Laurence Fishburne', character: 'Morpheus' },
      { name: 'Carrie-Anne Moss', character: 'Trinity' },
      { name: 'Hugo Weaving', character: 'Agent Smith' }
    ],
    synopsis: 'A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.',
    posterUrl: 'https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg',
    trailerUrl: 'https://www.youtube.com/watch?v=vKQi3bBA1y8',
    duration: 136,
    language: 'English',
    country: 'USA',
    budget: 63000000,
    revenue: 463517383
  }
];

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Movie.deleteMany({});
    await Review.deleteMany({});
    await Watchlist.deleteMany({});

    console.log('🗑️  Cleared existing data');

    // Create users
    const users = await User.insertMany(sampleUsers);
    console.log(`👥 Created ${users.length} users`);

    // Create movies
    const movies = await Movie.insertMany(sampleMovies);
    console.log(`🎬 Created ${movies.length} movies`);

    // Create sample reviews
    const sampleReviews = [
      {
        user: users[0]._id,
        movie: movies[0]._id,
        rating: 5,
        reviewText: 'Absolutely mind-blowing! Christopher Nolan\'s masterpiece that challenges your perception of reality. The visual effects are stunning and the story is incredibly complex yet engaging.',
        title: 'A Cinematic Masterpiece',
        isSpoiler: false
      },
      {
        user: users[1]._id,
        movie: movies[0]._id,
        rating: 4,
        reviewText: 'Great concept and execution. The dream-within-a-dream concept is fascinating, though it can be confusing at times. Excellent performances from the entire cast.',
        title: 'Complex but Rewarding',
        isSpoiler: false
      },
      {
        user: users[2]._id,
        movie: movies[1]._id,
        rating: 5,
        reviewText: 'Heath Ledger\'s Joker is absolutely terrifying and brilliant. This is what superhero movies should be - dark, complex, and meaningful. One of the best films ever made.',
        title: 'The Perfect Superhero Film',
        isSpoiler: false
      },
      {
        user: users[0]._id,
        movie: movies[2]._id,
        rating: 5,
        reviewText: 'Tarantino at his finest. The non-linear storytelling, memorable characters, and sharp dialogue make this a true classic. Every scene is quotable!',
        title: 'Pure Cinema Gold',
        isSpoiler: false
      },
      {
        user: users[1]._id,
        movie: movies[3]._id,
        rating: 5,
        reviewText: 'A beautiful story about hope, friendship, and redemption. Tim Robbins and Morgan Freeman deliver incredible performances. This film will stay with you long after the credits roll.',
        title: 'A Story of Hope',
        isSpoiler: false
      }
    ];

    const reviews = await Review.insertMany(sampleReviews);
    console.log(`📝 Created ${reviews.length} reviews`);

    // Create sample watchlist items
    const sampleWatchlistItems = [
      {
        user: users[0]._id,
        movie: movies[4]._id,
        status: 'Want to Watch',
        priority: 'High',
        notes: 'Heard great things about this classic!'
      },
      {
        user: users[0]._id,
        movie: movies[5]._id,
        status: 'Watched',
        priority: 'Medium',
        notes: 'Revolutionary for its time',
        watchedDate: new Date(),
        rating: 5
      },
      {
        user: users[1]._id,
        movie: movies[1]._id,
        status: 'Want to Watch',
        priority: 'High',
        notes: 'Need to see Heath Ledger\'s performance'
      },
      {
        user: users[2]._id,
        movie: movies[0]._id,
        status: 'Watching',
        priority: 'High',
        notes: 'Currently watching - so far so good!'
      }
    ];

    const watchlistItems = await Watchlist.insertMany(sampleWatchlistItems);
    console.log(`📋 Created ${watchlistItems.length} watchlist items`);

    // Update movie ratings
    for (const movie of movies) {
      await movie.updateRating();
    }
    console.log('⭐ Updated movie ratings');

    console.log('✅ Database seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`- Users: ${users.length}`);
    console.log(`- Movies: ${movies.length}`);
    console.log(`- Reviews: ${reviews.length}`);
    console.log(`- Watchlist items: ${watchlistItems.length}`);
    
    console.log('\n🔑 Test Accounts:');
    console.log('Username: moviebuff123, Email: moviebuff@example.com, Password: password123');
    console.log('Username: cinemafan, Email: cinemafan@example.com, Password: password123');
    console.log('Username: actionlover, Email: action@example.com, Password: password123');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  }
};

module.exports = { seedDatabase };
