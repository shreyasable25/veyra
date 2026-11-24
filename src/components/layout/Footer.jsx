import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Logo from './Logo';
import { useApp } from '../../context/AppContext';

export default function Footer() {
  const { toast } = useApp();
  const [email, setEmail] = useState('');
  const subscribe = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast('Please enter a valid email address', { tone: 'error' });
      return;
    }
    toast('Subscribed (demo) — no email will be sent');
    setEmail('');
  };
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__cta">
          <div>
            <span className="eyebrow" style={{ color: 'var(--taupe)' }}>The Veyra journal</span>
            <h2 style={{ marginTop: 14 }}>Ideas for every corner, once a fortnight.</h2>
          </div>
          <form className="newsletter" onSubmit={subscribe}>
            <input type="email" placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email address" />
            <button type="submit" className="btn btn--light btn--sm">
              Subscribe <ArrowRight />
            </button>
          </form>
        </div>
        <div className="footer__grid">
          <div className="footer__brand">
            <Logo />
            <p style={{ maxWidth: 320 }}>Your home. Your vision. Everything in one place — interiors, materials, furniture, modular solutions and trusted professionals.</p>
          </div>
          <div>
            <h5>Discover</h5>
            <ul>
              <li><Link to="/rooms">Explore by room</Link></li>
              <li><Link to="/interiors">Interior catalogue</Link></li>
              <li><Link to="/transformations">Before & after</Link></li>
              <li><Link to="/ready-solutions">Ready solutions</Link></li>
            </ul>
          </div>
          <div>
            <h5>Design</h5>
            <ul>
              <li><Link to="/modular-kitchen">Modular kitchens</Link></li>
              <li><Link to="/wardrobes">Wardrobes</Link></li>
              <li><Link to="/ceiling-lighting">Ceiling & lighting</Link></li>
              <li><Link to="/doors-partitions">Doors & partitions</Link></li>
            </ul>
          </div>
          <div>
            <h5>Materials</h5>
            <ul>
              <li><Link to="/materials">Flooring & tiles</Link></li>
              <li><Link to="/walls-paint">Walls & paint</Link></li>
              <li><Link to="/compare">Compare materials</Link></li>
              <li><Link to="/furniture">Furniture & decor</Link></li>
            </ul>
          </div>
          <div>
            <h5>Plan</h5>
            <ul>
              <li><Link to="/design-studio">Design studio</Link></li>
              <li><Link to="/budget-planner">Budget planner</Link></li>
              <li><Link to="/projects">My projects</Link></li>
              <li><Link to="/vendors">Find professionals</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} Veyra. Vendors, prices and reviews shown are sample data.</span>
          <span className="footer__legal">
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/privacy">Privacy</Link>
            <span>Photography via Unsplash</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
