
require('dotenv').config();
const { query } = require('./../lib/db');

async function addUsernameColumn() {
  try {
    await query(`
      ALTER TABLE users
      ADD COLUMN username VARCHAR(255) UNIQUE;
    `);
    console.log('Username column added to users table successfully.');
  } catch (error) {
    if (error.code === '42701') {
      console.log('Username column already exists.');
    } else {
      console.error('Error adding username column:', error);
    }
  }
}

addUsernameColumn();
