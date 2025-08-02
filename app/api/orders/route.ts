import { NextResponse } from 'next/server';
import { createOrder, getOrders, updateOrder } from '../../../lib/orders';

export async function POST(req: Request) {
  try {
    const newOrder = await req.json();
    newOrder.createdAt = new Date().toISOString();
    const order = await createOrder(newOrder);
    return NextResponse.json({ message: 'Order created successfully', order }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: 'Error creating order', error: (error as any).message }, { status: 500 });
  }
}

export async function GET() {
  try {
    console.log('Attempting to fetch orders...');
    const orders = await getOrders();
    console.log('Orders fetched successfully.');
    return NextResponse.json(orders);
  } catch (error) {
    console.error('Error in GET /api/orders:', error);
    return NextResponse.json({ message: 'Error fetching orders', error: (error as any).message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { id, delivered, rejected } = await req.json();
    console.log(`Attempting to update order ${id} with delivered: ${delivered}, rejected: ${rejected}`);
    
    const updates: { delivered?: boolean; rejected?: boolean } = {};
    if (typeof delivered !== 'undefined') {
      updates.delivered = delivered;
    }
    if (typeof rejected !== 'undefined') {
      updates.rejected = rejected;
    }

    const order = await updateOrder(id, updates);
    if (!order) {
      console.error(`Order ${id} not found for update.`);
      return NextResponse.json({ message: 'Order not found' }, { status: 404 });
    }
    console.log(`Order ${id} updated successfully.`);
    return NextResponse.json({ message: 'Order updated successfully', order });
  } catch (error) {
    console.error('Error in PATCH /api/orders:', error);
    return NextResponse.json({ message: 'Error updating order', error: (error as any).message }, { status: 500 });
  }
}
