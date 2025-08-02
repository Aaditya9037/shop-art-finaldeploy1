import { adminDb } from './firebase';

// Get a reference to the orders collection
const ordersCollectionRef = adminDb.collection('orders');

export async function createOrder(order) {
  // Firestore will automatically generate a unique ID
  const docRef = await ordersCollectionRef.add(order);
  return { id: docRef.id, ...order };
}

export async function getOrders() {
  const snapshot = await ordersCollectionRef.get();
  const orders = [];
  snapshot.forEach(doc => {
    orders.push({ id: doc.id, ...doc.data() });
  });
  return orders;
}

export async function updateOrder(id, updates) {
  const orderDocRef = ordersCollectionRef.doc(id);
  await orderDocRef.update(updates);
  return { id, ...updates }; // Return the updated data
}