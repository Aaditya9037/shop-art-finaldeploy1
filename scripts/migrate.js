
require('dotenv').config();
const { query } = require('../lib/db');
const fs = require('fs');
const path = require('path');

const usersFilePath = path.join(__dirname, '..', 'data', 'users.json');
const productsFilePath = path.join(__dirname, '..', 'data', 'products.json');

const users = JSON.parse(fs.readFileSync(usersFilePath, 'utf-8'));
const products = JSON.parse(fs.readFileSync(productsFilePath, 'utf-8'));

async function migrate() {
  try {
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        price NUMERIC(10, 2) NOT NULL,
        image VARCHAR(255),
        description TEXT,
        category VARCHAR(100),
        subcategory VARCHAR(100)
      );
    `);

    for (const user of users) {
      await query('INSERT INTO users (email, password, role) VALUES ($1, $2, $3)', [
        user.email,
        user.password,
        user.role,
      ]);
    }

    for (const product of products) {
      await query(
        'INSERT INTO products (name, price, image, description, category, subcategory) VALUES ($1, $2, $3, $4, $5, $6)',
        [
          product.name,
          product.price,
          product.image,
          product.description,
          product.category,
          product.subcategory,
        ]
      );
    }

    console.log('Migration completed successfully.');
  } catch (error) {
    console.error('Migration failed:', error);
  }
}

migrate();
