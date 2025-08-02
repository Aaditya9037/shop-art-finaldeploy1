
require('dotenv').config();
const { query } = require('./../lib/db');

async function deleteProductsWithoutSellerId() {
  try {
    const result = await query(`
      DELETE FROM products
      WHERE seller_id IS NULL;
    `);
    console.log(`Deleted ${result.rowCount} products without a seller_id.`);
  } catch (error) {
    console.error('Error deleting products without seller_id:', error);
  }
}

deleteProductsWithoutSellerId();
