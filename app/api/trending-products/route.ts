import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const ordersFilePath = path.join(process.cwd(), 'data', 'orders.json');

function readOrders() {
  try {
    const data = fs.readFileSync(ordersFilePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading orders.json:', error);
    return [];
  }
}

export async function GET() {
  try {
    const orders = readOrders();
    const productSales: { [key: number]: { product: any; count: number } } = {};

    orders.forEach((order: any) => {
      order.cart.forEach((item: any) => {
        console.log('Processing item from order cart:', item);
        if (productSales[item.id]) {
          productSales[item.id].count += 1;
          // Optionally update product details if a more complete one is found
          // Ensure price is always a number
          productSales[item.id].product.price = Number(item.price) || 0;
        } else {
          productSales[item.id] = { product: { ...item, price: Number(item.price) || 0 }, count: 1 };
        }
      });
    });

    console.log('Product sales before sorting:', productSales);

    const sortedProducts = Object.values(productSales).sort((a, b) => b.count - a.count);

    // Return top 10 trending products
    return NextResponse.json(sortedProducts.slice(0, 10));
  } catch (error) {
    console.error('Error fetching trending products:', error);
    return NextResponse.json({ message: 'Error fetching trending products' }, { status: 500 });
  }
}
