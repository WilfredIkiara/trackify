require('dotenv').config();
const mysql = require('mysql2/promise');

// Create the pool (remove the individual connectDB function)
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'trackify',
  port: 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test the pool connection
pool.getConnection()
  .then(connection => {
    console.log('MySQL XAMPP connected successfully via pool...');
    connection.release();
  })
  .catch(err => {
    console.error('MySQL pool connection error:', err);
    process.exit(1);
  });

module.exports = {
  pool,
  getConnection: () => pool.getConnection()
};