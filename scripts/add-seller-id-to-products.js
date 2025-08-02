
require('dotenv').config();
const { query } = require('./../lib/db');

async function addSellerIdColumn() {
  try {
    await query(`
      ALTER TABLE products
      ADD COLUMN seller_id INTEGER REFERENCES users(id);
    `);
    console.log('seller_id column added to products table successfully.');
  } catch (error) {
    if (error.code === '42701') {
      console.log('seller_id column already exists.');
    } else {
      console.error('Error adding seller_id column:', error);
    }
  }
}

addSellerIdColumn();
