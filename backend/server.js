/**
 * SkyWay Flight Booking API
 * A RESTful backend with dummy data for the SkyWay flight booking platform
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from parent directory (frontend)
app.use(express.static(path.join(__dirname, '..')));

// Load dummy data
const loadData = (filename) => {
  const filepath = path.join(__dirname, 'data', filename);
  return JSON.parse(fs.readFileSync(filepath, 'utf-8'));
};

let destinations = loadData('destinations.json');
let flights = loadData('flights.json');
let users = loadData('users.json');
let bookings = loadData('bookings.json');
let deals = loadData('deals.json');
let reviews = loadData('reviews.json');

// ============================================
// UTILITY FUNCTIONS
// ============================================

const generateId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const paginate = (array, page = 1, limit = 10) => {
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  return {
    data: array.slice(startIndex, endIndex),
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(array.length / limit),
      totalItems: array.length,
      itemsPerPage: limit,
      hasNextPage: endIndex < array.length,
      hasPrevPage: startIndex > 0
    }
  };
};

// ============================================
// API ROUTES - HEALTH CHECK
// ============================================

app.get('/api', (req, res) => {
  res.json({
    message: 'Welcome to SkyWay Flight Booking API',
    version: '1.0.0',
    status: 'operational',
    endpoints: {
      destinations: '/api/destinations',
      flights: '/api/flights',
      users: '/api/users',
      bookings: '/api/bookings',
      deals: '/api/deals',
      reviews: '/api/reviews',
      search: '/api/search/flights',
      stats: '/api/stats'
    },
    documentation: 'https://docs.skyway.com/api',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// ============================================
// API ROUTES - DESTINATIONS
// ============================================

// Get all destinations
app.get('/api/destinations', (req, res) => {
  const { page = 1, limit = 10, featured, country } = req.query;

  let filteredDestinations = [...destinations];

  if (featured === 'true') {
    filteredDestinations = filteredDestinations.filter(d => d.featured);
  }

  if (country) {
    filteredDestinations = filteredDestinations.filter(d =>
      d.country.toLowerCase().includes(country.toLowerCase())
    );
  }

  const result = paginate(filteredDestinations, parseInt(page), parseInt(limit));
  res.json(result);
});

// Get single destination
app.get('/api/destinations/:id', (req, res) => {
  const destination = destinations.find(d => d.id === req.params.id);
  if (!destination) {
    return res.status(404).json({ error: 'Destination not found' });
  }
  res.json(destination);
});

// Get popular destinations
app.get('/api/destinations/popular', (req, res) => {
  const popular = destinations
    .sort((a, b) => b.reviews - a.reviews)
    .slice(0, 6);
  res.json(popular);
});

// ============================================
// API ROUTES - FLIGHTS
// ============================================

// Get all flights
app.get('/api/flights', (req, res) => {
  const { page = 1, limit = 10, airline, class: travelClass, maxPrice, stops } = req.query;

  let filteredFlights = [...flights];

  if (airline) {
    filteredFlights = filteredFlights.filter(f =>
      f.airline.toLowerCase().includes(airline.toLowerCase())
    );
  }

  if (maxPrice) {
    filteredFlights = filteredFlights.filter(f =>
      f.classes.economy.price <= parseInt(maxPrice)
    );
  }

  if (stops !== undefined) {
    filteredFlights = filteredFlights.filter(f => f.stops === parseInt(stops));
  }

  const result = paginate(filteredFlights, parseInt(page), parseInt(limit));
  res.json(result);
});

// Get single flight
app.get('/api/flights/:id', (req, res) => {
  const flight = flights.find(f => f.id === req.params.id);
  if (!flight) {
    return res.status(404).json({ error: 'Flight not found' });
  }
  res.json(flight);
});

// Search flights
app.get('/api/search/flights', (req, res) => {
  const { from, to, date, passengers = 1, class: travelClass = 'economy' } = req.query;

  let results = [...flights];

  if (from) {
    results = results.filter(f =>
      f.origin.city.toLowerCase().includes(from.toLowerCase()) ||
      f.origin.airport.toLowerCase().includes(from.toLowerCase())
    );
  }

  if (to) {
    results = results.filter(f =>
      f.destination.city.toLowerCase().includes(to.toLowerCase()) ||
      f.destination.airport.toLowerCase().includes(to.toLowerCase())
    );
  }

  // Add availability check for requested class
  results = results.map(f => ({
    ...f,
    selectedClass: travelClass,
    pricePerPassenger: f.classes[travelClass]?.price || f.classes.economy.price,
    totalPrice: (f.classes[travelClass]?.price || f.classes.economy.price) * parseInt(passengers),
    seatsAvailable: f.classes[travelClass]?.seatsAvailable || 0
  }));

  res.json({
    query: { from, to, date, passengers, class: travelClass },
    results,
    count: results.length
  });
});

// ============================================
// API ROUTES - USERS
// ============================================

// Get all users (admin)
app.get('/api/users', (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const safeUsers = users.map(({ passportNumber, ...user }) => user);
  const result = paginate(safeUsers, parseInt(page), parseInt(limit));
  res.json(result);
});

// Get single user
app.get('/api/users/:id', (req, res) => {
  const user = users.find(u => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  const { passportNumber, ...safeUser } = user;
  res.json(safeUser);
});

// Create user
app.post('/api/users', (req, res) => {
  const { email, firstName, lastName, phone } = req.body;

  if (!email || !firstName || !lastName) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const newUser = {
    id: generateId('usr'),
    email,
    firstName,
    lastName,
    phone: phone || null,
    avatar: `https://ui-avatars.com/api/?name=${firstName}+${lastName}&background=random`,
    preferences: {
      seatPreference: 'Window',
      mealPreference: 'Standard',
      currency: 'USD',
      notifications: true
    },
    createdAt: new Date().toISOString(),
    totalTrips: 0,
    totalMiles: 0
  };

  users.push(newUser);
  res.status(201).json(newUser);
});

// Update user preferences
app.patch('/api/users/:id/preferences', (req, res) => {
  const userIndex = users.findIndex(u => u.id === req.params.id);
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  users[userIndex].preferences = {
    ...users[userIndex].preferences,
    ...req.body
  };

  res.json(users[userIndex]);
});

// ============================================
// API ROUTES - BOOKINGS
// ============================================

// Get all bookings
app.get('/api/bookings', (req, res) => {
  const { page = 1, limit = 10, status, userId } = req.query;

  let filteredBookings = [...bookings];

  if (status) {
    filteredBookings = filteredBookings.filter(b => b.status === status);
  }

  if (userId) {
    filteredBookings = filteredBookings.filter(b => b.userId === userId);
  }

  // Enrich with flight details
  filteredBookings = filteredBookings.map(booking => {
    const flight = flights.find(f => f.id === booking.flightId);
    return { ...booking, flightDetails: flight || null };
  });

  const result = paginate(filteredBookings, parseInt(page), parseInt(limit));
  res.json(result);
});

// Get single booking
app.get('/api/bookings/:id', (req, res) => {
  const booking = bookings.find(b => b.id === req.params.id);
  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  const flight = flights.find(f => f.id === booking.flightId);
  res.json({ ...booking, flightDetails: flight || null });
});

// Create booking
app.post('/api/bookings', (req, res) => {
  const { userId, flightId, passengers, class: travelClass = 'economy', extras = {} } = req.body;

  if (!userId || !flightId || !passengers || passengers.length === 0) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const flight = flights.find(f => f.id === flightId);
  if (!flight) {
    return res.status(404).json({ error: 'Flight not found' });
  }

  const pricePerPassenger = flight.classes[travelClass]?.price || flight.classes.economy.price;
  const totalAmount = pricePerPassenger * passengers.length;

  const newBooking = {
    id: `BK-${new Date().getFullYear()}-${String(bookings.length + 1).padStart(6, '0')}`,
    userId,
    flightId,
    status: 'pending',
    createdAt: new Date().toISOString(),
    passengers: passengers.map((p, i) => ({
      ...p,
      seatNumber: `${Math.floor(Math.random() * 30) + 1}${String.fromCharCode(65 + (i % 6))}`,
      class: travelClass
    })),
    payment: {
      method: null,
      amount: totalAmount,
      currency: 'USD',
      status: 'pending',
      transactionId: null
    },
    extras: {
      loungeAccess: extras.loungeAccess || false,
      chauffeurService: extras.chauffeurService || false,
      extraBaggage: extras.extraBaggage || 0,
      travelInsurance: extras.travelInsurance || false
    },
    advisor: {
      name: 'Sarah Mitchell',
      email: 'sarah.m@skyway.com',
      phone: '+1-555-SKY-HELP'
    }
  };

  bookings.push(newBooking);
  res.status(201).json({ ...newBooking, flightDetails: flight });
});

// Cancel booking
app.post('/api/bookings/:id/cancel', (req, res) => {
  const bookingIndex = bookings.findIndex(b => b.id === req.params.id);
  if (bookingIndex === -1) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  if (bookings[bookingIndex].status === 'cancelled') {
    return res.status(400).json({ error: 'Booking already cancelled' });
  }

  const refundAmount = bookings[bookingIndex].payment.amount * 0.9; // 90% refund

  bookings[bookingIndex] = {
    ...bookings[bookingIndex],
    status: 'cancelled',
    cancelledAt: new Date().toISOString(),
    cancellationReason: req.body.reason || 'User requested cancellation',
    payment: {
      ...bookings[bookingIndex].payment,
      status: 'refunded',
      refundAmount,
      refundedAt: new Date().toISOString()
    }
  };

  res.json(bookings[bookingIndex]);
});

// Confirm payment
app.post('/api/bookings/:id/pay', (req, res) => {
  const { method, cardLast4 } = req.body;
  const bookingIndex = bookings.findIndex(b => b.id === req.params.id);

  if (bookingIndex === -1) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  if (bookings[bookingIndex].payment.status === 'completed') {
    return res.status(400).json({ error: 'Payment already completed' });
  }

  bookings[bookingIndex].payment = {
    ...bookings[bookingIndex].payment,
    method: method || 'credit_card',
    cardLast4: cardLast4 || '4242',
    status: 'completed',
    transactionId: `TXN-${Date.now()}`
  };
  bookings[bookingIndex].status = 'confirmed';

  res.json(bookings[bookingIndex]);
});

// ============================================
// API ROUTES - DEALS
// ============================================

// Get all deals
app.get('/api/deals', (req, res) => {
  const { page = 1, limit = 10, featured } = req.query;

  let filteredDeals = [...deals];

  if (featured === 'true') {
    filteredDeals = filteredDeals.filter(d => d.featured);
  }

  // Sort by discount percentage
  filteredDeals.sort((a, b) => b.discount - a.discount);

  const result = paginate(filteredDeals, parseInt(page), parseInt(limit));
  res.json(result);
});

// Get single deal
app.get('/api/deals/:id', (req, res) => {
  const deal = deals.find(d => d.id === req.params.id);
  if (!deal) {
    return res.status(404).json({ error: 'Deal not found' });
  }
  res.json(deal);
});

// ============================================
// API ROUTES - REVIEWS
// ============================================

// Get all reviews
app.get('/api/reviews', (req, res) => {
  const { page = 1, limit = 10, destination, minRating, featured } = req.query;

  let filteredReviews = [...reviews];

  if (destination) {
    filteredReviews = filteredReviews.filter(r =>
      r.destination.toLowerCase().includes(destination.toLowerCase())
    );
  }

  if (minRating) {
    filteredReviews = filteredReviews.filter(r => r.rating >= parseInt(minRating));
  }

  if (featured === 'true') {
    filteredReviews = filteredReviews.filter(r => r.featured);
  }

  // Sort by helpfulness
  filteredReviews.sort((a, b) => b.helpful - a.helpful);

  const result = paginate(filteredReviews, parseInt(page), parseInt(limit));
  res.json(result);
});

// Get single review
app.get('/api/reviews/:id', (req, res) => {
  const review = reviews.find(r => r.id === req.params.id);
  if (!review) {
    return res.status(404).json({ error: 'Review not found' });
  }
  res.json(review);
});

// Create review
app.post('/api/reviews', (req, res) => {
  const { userId, destination, airline, rating, title, content, tripDate, class: travelClass } = req.body;

  if (!destination || !rating || !content) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const user = users.find(u => u.id === userId);

  const newReview = {
    id: generateId('rev'),
    userId: userId || null,
    userName: user ? `${user.firstName} ${user.lastName.charAt(0)}.` : 'Anonymous',
    userAvatar: user?.avatar || 'https://ui-avatars.com/api/?name=Anonymous',
    destination,
    airline: airline || 'Various',
    rating: Math.min(5, Math.max(1, parseInt(rating))),
    title: title || `My trip to ${destination}`,
    content,
    tripDate: tripDate || new Date().toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
    verified: !!userId,
    helpful: 0,
    class: travelClass || 'Economy'
  };

  reviews.push(newReview);
  res.status(201).json(newReview);
});

// Mark review as helpful
app.post('/api/reviews/:id/helpful', (req, res) => {
  const reviewIndex = reviews.findIndex(r => r.id === req.params.id);
  if (reviewIndex === -1) {
    return res.status(404).json({ error: 'Review not found' });
  }

  reviews[reviewIndex].helpful += 1;
  res.json(reviews[reviewIndex]);
});

// ============================================
// API ROUTES - STATISTICS
// ============================================

app.get('/api/stats', (req, res) => {
  const stats = {
    totalDestinations: destinations.length,
    featuredDestinations: destinations.filter(d => d.featured).length,
    totalFlights: flights.length,
    airlines: [...new Set(flights.map(f => f.airline))].length,
    totalUsers: users.length,
    totalBookings: bookings.length,
    confirmedBookings: bookings.filter(b => b.status === 'confirmed').length,
    pendingBookings: bookings.filter(b => b.status === 'pending').length,
    cancelledBookings: bookings.filter(b => b.status === 'cancelled').length,
    totalDeals: deals.length,
    activeDeals: deals.filter(d => new Date(d.validUntil) > new Date()).length,
    totalReviews: reviews.length,
    averageRating: (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1),
    totalRevenue: bookings
      .filter(b => b.payment.status === 'completed')
      .reduce((acc, b) => acc + b.payment.amount, 0)
  };

  res.json(stats);
});

// ============================================
// API ROUTES - AIRLINES
// ============================================

app.get('/api/airlines', (req, res) => {
  const airlines = [...new Set(flights.map(f => ({
    name: f.airline,
    logo: f.airlineLogo
  })))];

  // Remove duplicates by name
  const uniqueAirlines = airlines.filter((airline, index, self) =>
    index === self.findIndex(a => a.name === airline.name)
  );

  res.json(uniqueAirlines);
});

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    message: `The endpoint ${req.method} ${req.url} does not exist`,
    availableEndpoints: '/api'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   ✈️  SkyWay Flight Booking API                               ║
║                                                               ║
║   Server running at: http://localhost:${PORT}                   ║
║   API Base URL:      http://localhost:${PORT}/api               ║
║                                                               ║
║   Available Endpoints:                                        ║
║   • GET  /api/destinations     - List destinations            ║
║   • GET  /api/flights          - List flights                 ║
║   • GET  /api/search/flights   - Search flights               ║
║   • GET  /api/users            - List users                   ║
║   • GET  /api/bookings         - List bookings                ║
║   • POST /api/bookings         - Create booking               ║
║   • GET  /api/deals            - List deals                   ║
║   • GET  /api/reviews          - List reviews                 ║
║   • GET  /api/stats            - Platform statistics          ║
║   • GET  /api/airlines         - List airlines                ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
  `);
});

module.exports = app;
