require('dotenv').config();
const express = require('express');
const path = require('path');

const usersRouter = require('./routes/users');
const companiesRouter = require('./routes/companies');
const categoriesRouter = require('./routes/categories');
const jobsRouter = require('./routes/jobs');
const authenticationsRouter = require('./routes/authentications');
const applicationsRouter = require('./routes/applications');
const bookmarksRouter = require('./routes/bookmarks');
const jobBookmarksRouter = require('./routes/jobBookmarks');
const documentsRouter = require('./routes/documents');
const profileRouter = require('./routes/profile');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/users', usersRouter);
app.use('/companies', companiesRouter);
app.use('/categories', categoriesRouter);
app.use('/jobs/:jobId/bookmark', jobBookmarksRouter);
app.use('/jobs', jobsRouter);
app.use('/authentications', authenticationsRouter);
app.use('/applications', applicationsRouter);
app.use('/bookmarks', bookmarksRouter);
app.use('/documents', documentsRouter);
app.use('/profile', profileRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ status: 'failed', message: 'Route not found' });
});

// Error handler (must be last)
app.use(errorHandler);

module.exports = app;
