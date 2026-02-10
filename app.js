// Load environment variables
require('dotenv').config();

var express = require('express');
var expressLayouts = require('express-ejs-layouts');
var path = require('path');
var logger = require('morgan');
var cookieParser = require('cookie-parser');
var bodyParser = require('body-parser');
var session = require('express-session');

// Import routes
var incidenceRoutes = require('./routes/incidences');
var queryRoutes = require('./routes/queries');

var app = express();

// View engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'layout');

// Middleware
app.use(logger('dev'));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration
app.use(session({
  secret: 'incidence-report-secret-key-2026',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false }
}));

// Routes
app.use('/incidences', incidenceRoutes);
app.use('/queries', queryRoutes);

// Root route - redirect to dashboard
app.get('/', (req, res) => {
  res.redirect('/incidences');
});

// 404 Error handler
app.use((req, res, next) => {
  res.status(404).render('error', { 
    message: 'Page not found',
    error: { status: 404, stack: '' }
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).render('error', {
    message: err.message,
    error: err
  });
});

module.exports = app;
