import React from 'react';
import Link from 'next/link';
import Header from '../components/Header';

export default function AboutPage() {
  return (
    <div>
      <Header />
      <div className="container my-5 py-5 bg-light rounded shadow-lg">
        <h1 className="text-center mb-4 text-primary">About Us</h1>
        <div className="row">
          <div className="col-lg-10 mx-auto px-4">
            <p className="lead text-center text-secondary mb-4">Welcome to Shop Art, your ultimate destination for quality products and an unparalleled shopping experience.</p>
            <p className="mb-3">At Shop Art, we are passionate about bringing you a curated selection of the finest items across various categories. Our mission is to provide a seamless and enjoyable shopping journey, from browsing our extensive catalog to receiving your carefully packaged order.</p>
            <p className="mb-3">We believe in quality, affordability, and customer satisfaction. Every product in our store is hand-picked to ensure it meets our high standards, guaranteeing you value for your money.</p>
            <p className="mb-3">Our team is dedicated to continuous improvement and innovation. We are constantly updating our inventory with the latest trends and timeless classics, ensuring there's always something new and exciting for you to discover.</p>
            <p className="mb-0">Thank you for choosing Shop Art. We are committed to serving you and making your shopping experience delightful. If you have any questions or feedback, please don't hesitate to <a href="mailto:adityagrofficial@gmail.com" className="text-primary fw-bold">contact us</a>.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
