import { useState, useEffect } from 'react';
import './Navbar.css';

const NAV_ITEMS = [
  { label: 'Incident', href: '#hero' },
  { label: 'DAG', href: '#dag' },
  { label: 'Graveyard', href: '#graveyard' },
  { label: 'Decoy', href: '#decoy' },
  { label: 'Budget', href: '#budget' },
  { label: 'Curriculum', href: '#curriculum' },
  { label: 'Rewards', href: '#rewards' },
  { label: 'Training', href: '#training' },
  { label: 'Stack', href: '#stack' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <a href="#hero" className="navbar-logo">SRE<span>NAV</span></a>
      <ul className="navbar-links">
        {NAV_ITEMS.map(n => (
          <li key={n.label}>
            <a href={n.href} onClick={() => setOpen(false)}>{n.label}</a>
          </li>
        ))}
      </ul>
      <button className="navbar-burger" onClick={() => setOpen(o => !o)} aria-label="Menu">
        <span /><span /><span />
      </button>
      {open && (
        <div className="navbar-mobile">
          {NAV_ITEMS.map(n => (
            <a key={n.label} href={n.href} onClick={() => setOpen(false)}>{n.label}</a>
          ))}
        </div>
      )}
    </nav>
  );
}
