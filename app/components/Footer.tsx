import Link from 'next/link';
import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-dark text-white py-2 rounded">
      <div className="container text-center text-md-left">
        <div className="row text-center text-md-left">
          <div className="col-md-4 col-lg-4 col-xl-4 mx-auto">
            <h5 className="text-uppercase mb-2 font-weight-bold text-warning">Shop Art</h5>
            <p className="mb-1">Your one-stop shop for trends & classics.</p>
          </div>

          <div className="col-md-4 col-lg-4 col-xl-4 mx-auto">
            <h5 className="text-uppercase mb-2 font-weight-bold text-warning">Useful Links</h5>
            <p className="mb-0"><Link href="/about" className="text-white" style={{ textDecoration: 'none' }}>About Us</Link></p>
            <p className="mb-0"><Link href="/contact" className="text-white" style={{ textDecoration: 'none' }}>Contact Us</Link></p>
            <p className="mb-0"><Link href="/seller/login" className="text-white" style={{ textDecoration: 'none' }}>Become a Seller</Link></p>
            <p className="mb-0"><Link href="/cart" className="text-white" style={{ textDecoration: 'none' }}>Your Cart</Link></p>
          </div>

          <div className="col-md-4 col-lg-4 col-xl-4 mx-auto">
            <h5 className="text-uppercase mb-2 font-weight-bold text-warning">Contact</h5>
            <p className="mb-0"><i className="fas fa-home me-2"></i> New York, US</p>
            <p className="mb-0"><i className="fas fa-envelope me-2"></i> info@shopart.com</p>
            <p className="mb-0"><i className="fas fa-phone me-2"></i> + 01 234 567 88</p>
          </div>
        </div>

        <hr className="my-3" />

        <div className="row align-items-center">
          <div className="col-md-7 col-lg-8">
            <p className="text-center text-md-left">© {new Date().getFullYear()} Copyright:
              <Link href="/" style={{ textDecoration: 'none' }}>
                <strong className="text-warning"> ShopArt.com</strong>
              </Link>
            </p>
          </div>
          <div className="col-md-5 col-lg-4">
            <div className="text-center text-md-right">
              <ul className="list-unstyled list-inline">
                <li className="list-inline-item">
                  <Link href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" className="btn-floating btn-sm text-white social-icon"><i className="fab fa-facebook"></i></Link>
                </li>
                <li className="list-inline-item">
                  <Link href="https://twitter.com/" target="_blank" rel="noopener noreferrer" className="btn-floating btn-sm text-white social-icon"><i className="fab fa-twitter"></i></Link>
                </li>
                <li className="list-inline-item">
                  <Link href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer" className="btn-floating btn-sm text-white social-icon"><i className="fab fa-youtube"></i></Link>
                </li>
                <li className="list-inline-item">
                  <Link href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" className="btn-floating btn-sm text-white social-icon"><i className="fab fa-instagram"></i></Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}