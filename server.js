const express = require('express');
require('dotenv').config();
const bodyParser = require('body-parser');
const cors = require('cors');
const sequelize = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public')); // Serve static files from 'public' folder

// Models
const Book = require('./models/Book');
const BorrowLog = require('./models/BorrowLog');

// Test DB Connection and Sync
sequelize.authenticate()
  .then(() => {
    console.log('Database connected...');
    return sequelize.sync({ alter: true }); // Syncs models to DB, alters tables if they exist
  })
  .then(() => console.log('Database synced...'))
  .catch(err => console.log('Error: ' + err));

const bookRoutes = require('./routes/bookRoutes');
const borrowRoutes = require('./routes/borrowRoutes');

// Routes
app.use('/api/books', bookRoutes);
app.use('/api/borrow', borrowRoutes);

app.get('/', (req, res) => res.send('Library Backend is running'));


app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
