const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const BorrowLog = sequelize.define('borrowLog', {
  id: {
    type: Sequelize.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  userId: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  bookId: {
    type: Sequelize.INTEGER,
    allowNull: false
  },
  borrowDate: {
    type: Sequelize.DATE,
    defaultValue: Sequelize.NOW
  },
  latitude: {
    type: Sequelize.FLOAT,
    allowNull: true
  },
  longitude: {
    type: Sequelize.FLOAT,
    allowNull: true
  }
});

module.exports = BorrowLog;
