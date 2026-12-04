import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../config';
import { LockIcon, ReturnIcon, TruckIcon } from './Icons';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);

  return (
    <footer className="footer">
      <div className="usp-strip">
        <div className="container usp-grid">
          <div><TruckIcon /><span>Free delivery over ₹2,999</span></div>
          <div><ReturnIcon /><span>30-day free returns</span></div>
          <div><LockIcon /><span>Secure checkout</span></div>
        </div>
      </div>

      <div className="container footer-grid">
        <div className="footer-news">
          <h4>Join the {BRAND} club</h4>
          <p>Early access to drops, members-only sales and 10% off your first order.</p>
          {done ? (
            <p className="ok">Thanks, you're on the list.</p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email) setDone(true);
              }}
              className="news-form"
            >
              <input type="email" required placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
              <button className="btn btn-accent">Sign up</button>
            </form>
          )}
        </div>
        <div>
          <h4>Shop</h4>
          <Link to="/shop/women">Women</Link>
          <Link to="/shop/men">Men</Link>
          <Link to="/shop?newIn=true">New In</Link>
          <Link to="/sale">Sale</Link>
        </div>
        <div>
          <h4>Help</h4>
          <Link to="/account">Track my order</Link>
          <Link to="/account">Returns</Link>
          <a href="#delivery">Delivery info</a>
          <a href="#contact">Contact us</a>
        </div>
        <div>
          <h4>About</h4>
          <a href="#story">Our story</a>
          <a href="#sustainability">Sustainability</a>
          <a href="#careers">Careers</a>
          <a href="#stores">Store finder</a>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {BRAND}. All rights reserved.</span>
        <span>Privacy · Terms · Cookies</span>
      </div>
    </footer>
  );
}
