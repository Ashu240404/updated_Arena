import { Link } from 'react-router-dom'
import { LogoMark } from './GoldenA'

export default function Footer({ id }) {
  return (
    <footer className="hf" id={id}>
      <div className="hf-in">
        <div>
          <div className="hf-logo"><LogoMark />ARENA</div>
          <p>The gaming tournament portal. Join, compete and rise.</p>
        </div>
        <div>
          <b>Explore</b>
          <Link to="/games">Games</Link>
          <Link to="/rankings">Rankings</Link>
          <Link to="/about">About Us</Link>
          <Link to="/profile">My Profile</Link>
        </div>
        <div>
          <b>Community</b>
          <span>Daily and weekly tournaments</span>
          <span>Solo, Duo and Squad modes</span>
          <span>Auto-approved slots</span>
        </div>
      </div>
      <div className="hf-bt">&copy; 2026 Arena. All rights reserved.</div>
    </footer>
  )
}
