const express = require('express');
const path = require('path');
const { dbMiddleware} = require('./bin/db');
const createError = require('http-errors');

// Creates Handlers
const indexRouter = require('./routes/index');      // Handler for Comments Page
const homeRouter = require('./routes/home');        // Handler for Home Page
const aboutRouter = require('./routes/about');      // Handler for About Page
const menuRouter = require('./routes/menu');        // Handler for Menu Page

const app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');


app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(dbMiddleware);

// Registers Routes
app.use('/', homeRouter);           // Route for Home
app.use('/comments', indexRouter);  // Route for Comments
app.use('/about', aboutRouter);     // Route for About
app.use('/menu', menuRouter);       // Route for Menu

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
