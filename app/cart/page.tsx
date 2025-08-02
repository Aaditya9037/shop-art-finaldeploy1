'use client';

import { useAuth } from '../context/AuthContext';
import Link from 'next/link';

export default function CartPage() {
  const { cart, removeFromCart, clearCart } = useAuth();

  if (cart.length === 0) {
    return (
      <div className="container mt-5">
        <h2>Your Cart is Empty</h2>
        <Link href="/" className="btn btn-primary">Go Shopping</Link>
      </div>
    );
  }

  const totalPrice = cart.reduce((acc, item) => acc + item.price, 0);

  return (
    <div className="container mt-5">
      <h2>Your Cart</h2>
      <ul className="list-group mb-3">
        {cart.map((item) => (
          <li key={item.id} className="list-group-item d-flex justify-content-between align-items-center">
            <div>
              <h5>{item.name}</h5>
              <p>₹{item.price.toFixed(2)}</p>
            </div>
            <button onClick={() => removeFromCart(item.id)} className="btn btn-danger">Remove</button>
          </li>
        ))}
      </ul>
      <div className="d-flex justify-content-between align-items-center">
        <h4>Total: ₹{totalPrice.toFixed(2)}</h4>
        <button onClick={clearCart} className="btn btn-warning">Clear Cart</button>
      </div>
      <Link href="/checkout" className="btn btn-success mt-3">Proceed to Checkout</Link>
    </div>
  );
}