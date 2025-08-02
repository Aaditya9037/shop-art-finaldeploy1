'use client';

import React, { useState } from 'react';
import Header from '../components/Header';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setError(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, message }),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus(data.message);
        setName('');
        setEmail('');
        setMessage('');
      } else {
        setError(data.message || 'Failed to send message.');
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    }
  };

  return (
    <div>
      <Header />
      <div className="container my-5 py-5 bg-light rounded shadow-lg">
        <h1 className="text-center mb-4 text-primary">Contact Us</h1>
        <div className="row">
          <div className="col-lg-10 mx-auto px-4">
            <p className="lead text-center mb-4 text-secondary">Have a question or need assistance? Feel free to reach out to us!</p>
            
            <div className="card shadow-sm mb-4">
              <div className="card-body">
                <h5 className="card-title text-primary">Send us a Message</h5>
                {status && <div className="alert alert-success" role="alert">{status}</div>}
                {error && <div className="alert alert-danger" role="alert">{error}</div>}
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label htmlFor="name" className="form-label">Your Name</label>
                    <input type="text" className="form-control" id="name" placeholder="Enter your name" value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="email" className="form-label">Your Email</label>
                    <input type="email" className="form-control" id="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="message" className="form-label">Message</label>
                    <textarea className="form-control" id="message" rows={5} placeholder="Your message" value={message} onChange={(e) => setMessage(e.target.value)} required></textarea>
                  </div>
                  <button type="submit" className="btn btn-primary">Submit</button>
                </form>
              </div>
            </div>

            <div className="card shadow-sm">
              <div className="card-body">
                <h5 className="card-title text-primary">Our Contact Details</h5>
                <p className="mb-1"><i className="fas fa-map-marker-alt me-2"></i> 123 E-commerce St, Shop City, SC 12345</p>
                <p className="mb-1"><i className="fas fa-envelope me-2"></i> info@shopart.com</p>
                <p className="mb-1"><i className="fas fa-phone me-2"></i> +1 (555) 123-4567</p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
