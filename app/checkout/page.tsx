'use client';

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
  const { cart, clearCart } = useAuth();
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    additionalPhone: '',
  });

  if (cart.length === 0) {
    return (
      <div className="container mt-5">
        <h2>Your cart is empty.</h2>
      </div>
    );
  }

  const totalPrice = cart.reduce((acc, item) => acc + item.price, 0);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const createdAt = new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || '';
      const res = await fetch(`${apiUrl}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...formData, cart, totalPrice, createdAt }),
      });

      if (res.ok) {
        alert('You order placed successfully');
        clearCart();
        router.push('/');
      } else {
        throw new Error('Failed to place order');
      }
    } catch (error) {
      alert('Error while confirming purchase or network error.');
    }
  };

  return (
    <div className="container mt-5">
      <div className="row">
        <div className="col-md-6">
          <h2>Shipping Details</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="name" className="form-label">Your Name</label>
              <input type="text" className="form-control" id="name" name="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="mb-3">
              <label htmlFor="phone" className="form-label">Phone No.</label>
              <input type="tel" className="form-control" id="phone" name="phone" value={formData.phone} onChange={handleChange} required />
            </div>
            <div className="mb-3">
              <label htmlFor="email" className="form-label">Email Address (Optional)</label>
              <input type="email" className="form-control" id="email" name="email" value={formData.email} onChange={handleChange} />
            </div>
            <div className="mb-3">
              <label htmlFor="address" className="form-label">Delivery Address</label>
              <input type="text" className="form-control" id="address" name="address" value={formData.address} onChange={handleChange} required />
            </div>
            <div className="mb-3">
              <label htmlFor="additionalPhone" className="form-label">Additional Phone No. (Optional)</label>
              <input type="tel" className="form-control" id="additionalPhone" name="additionalPhone" value={formData.additionalPhone} onChange={handleChange} />
            </div>
            <button type="submit" className="btn btn-primary">Confirm Purchase</button>
          </form>
        </div>
        <div className="col-md-6">
          <h2>Order Summary</h2>
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Your Items</h5>
              <ul className="list-group list-group-flush">
                {cart.map((item) => (
                  <li key={item.id} className="list-group-item d-flex justify-content-between">
                    <span>{item.name}</span>
                    <span>₹{item.price.toFixed(2)}</span>
                  </li>
                ))}
                <li className="list-group-item d-flex justify-content-between fw-bold">
                  <span>Total</span>
                  <span>₹{totalPrice.toFixed(2)}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}