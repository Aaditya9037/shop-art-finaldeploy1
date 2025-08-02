'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import Header from '../../components/Header';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  subcategory: string;
}

export default function ProductDetails() {
  const { addToCart } = useAuth();
  const params = useParams();
  const { id } = params;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null); // Moved to top

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products?id=${id}`);
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        const data: Product = await res.json();
        setProduct(data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchProduct();
    }
  }, [id]);

  const handleAddToCart = () => { // Moved to top
    if (product && addToCart(product)) {
      setNotification('Added to cart successfully');
    } else {
      setNotification('Failed to add to cart');
    }
    setTimeout(() => setNotification(null), 3000); // Hide notification after 3 seconds
  };

  if (loading) {
    return <div>Loading product...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!product) {
    return <div>Product not found</div>;
  }

  return (
    <div>
      <Header />
      <div className="jumbotron jumbotron-fluid text-dark text-center py-5">
        <div className="container">
        </div>
      </div>
      <main className="container mt-4">
        {notification && <div className="alert alert-success">{notification}</div>}
        <div className="row">
          <div className="col-md-6">
            <img src={product.image} className="img-fluid" alt={product.name} />
          </div>
          <div className="col-md-6">
            <h1>{product.name}</h1>
            <p>{product.description}</p>
            <p>₹{product.price.toFixed(2)}</p>
            <button onClick={handleAddToCart} className="btn btn-primary">Add to Cart</button>
          </div>
        </div>
      </main>
      <footer className="footer bg-dark text-white text-center py-3 mt-5">
        <div className="container">
          <p>&copy; {new Date().getFullYear()} Shop Art. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}