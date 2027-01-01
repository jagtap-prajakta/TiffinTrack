
import { Link } from 'react-router-dom'
import './Logo.css'

function Logo() {
  return (
    <Link to="/" className="brand-logo">
      <span className="brand-icon">TT</span>
      <span className="brand-name">TiffinTrack</span>
    </Link>
  )
}

export default Logo
