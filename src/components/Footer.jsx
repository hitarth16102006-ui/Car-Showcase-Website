import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer av-footer">
      <div className="footer-content">
        <div className="footer-about">
          <Link className="footer-logo" to="/" aria-label="AUTOVERSE home">
            <span className="logo-auto">AUTO</span><span className="logo-verse">VERSE</span>
          </Link>
          <p className="footer-text">Your trusted destination for premium sports and luxury cars, crafted for drivers who value performance and design.</p>
        </div>
        <div className="footer-links">
          <h3>Quick links</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/cars">Explore cars</Link></li>
            <li><Link to="/compare">Compare</Link></li>
            <li><Link to="/garage">My garage</Link></li>
            <li><Link to="/about">About us</Link></li>
            <li><Link to="/contact">Contact</Link></li>
          </ul>
        </div>
        <div className="footer-explore">
          <h3>Discover</h3>
          <ul>
            <li><Link to="/cars?fuel=Electric">Electric cars</Link></li>
            <li><Link to="/cars?sort=price-high">Supercars</Link></li>
            <li><Link to="/contact?type=test-drive">Book a test drive</Link></li>
            <li><Link to="/admin">List a vehicle</Link></li>
            <li><Link to="/terms">Terms &amp; conditions</Link></li>
            <li><Link to="/privacy">Privacy policy</Link></li>
          </ul>
        </div>
        <div className="footer-contact">
          <h3>Talk to our team</h3>
          <p><a href="mailto:hello@autoverse.com">hello@autoverse.com</a></p>
          <p>New Delhi, India · Mon–Sat, 9 AM–7 PM</p>
          <div className="footer-social">
            <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">Instagram</a>
            <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">Facebook</a>
            <Link to="/contact">WhatsApp concierge</Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} AUTOVERSE. All rights reserved.</p>
        <p><Link to="/terms">Terms</Link><span aria-hidden="true"> · </span><Link to="/privacy">Privacy</Link></p>
      </div>
    </footer>
  );
}
