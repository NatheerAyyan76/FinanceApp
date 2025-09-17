const express = require('express');
const userRouter = require('./routes/userRoutes');
const transactionRouter = require('./routes/transactionsRoutes');
const goalRouter = require('./routes/goalsRoutes');
const AppError = require('./utils/appError');
const globalErrorHandler = require('./controllers/errorController');
const budgetRoutes = require('./routes/budgetRoutes');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');

const app = express();
// myapp-470818
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}
app.use(
  cors({
    origin: '*',
  })
);
// Rate limiter
const limiter = rateLimit({
  max: 100,
  windowMs: 60 * 60 * 1000,
  message: 'Too many requests from this IP. Please try again in an hour!',
});
app.use('/api', limiter);

// Body parser
app.use(express.json({ limit: '10kb' }));

// Routes
app.use('/api/v1/users', userRouter);
app.use('/api/v1/transactions', transactionRouter);
app.use('/api/v1/goals', goalRouter);
app.use('/api/v1/budget', budgetRoutes);

// Handling all routes that are not found
app.all('*', (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Error handling middleware
app.use(globalErrorHandler);

module.exports = app;
