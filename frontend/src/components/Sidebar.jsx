import { useEffect, useRef, useState } from 'react'
import { X, User, Shield } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { navigationItems } from '../data/navigation.js'

function Sidebar({ isOpen, onNavigate, onClose }) {
  const closeButtonRef = useRef(null)
  const [isMemberMode, setIsMemberMode] = useState(false)

  useEffect(() => {
    if (isOpen) closeButtonRef.current?.focus()
  }, [isOpen])

  // I-filter ang navigation items base sa mode
  const filteredItems = navigationItems.filter(item => {
    if (!isMemberMode) return true // Admin mode: kita lahat
    
    // Member mode: itago ang admin-only pages
    const adminOnlyPaths = ['/membership', '/activities', '/attendance', '/penalties']
    return !adminOnlyPaths.includes(item.path)
  })

  return (
    <aside className={`sidebar${isOpen ? ' is-open' : ''}`} id="primary-navigation">
      <div className="sidebar-brand-row d-flex align-items-center justify-content-between">
        <NavLink to="/" className="sidebar-brand d-flex align-items-center text-decoration-none" onClick={onNavigate}>
          <span className="brand-mark" aria-hidden="true">FC</span>
          <span><span className="brand-name">FCSSC <span>Connect</span></span><span className="brand-subtitle">Student Council</span></span>
        </NavLink>
        <button ref={closeButtonRef} className="sidebar-close btn" type="button" aria-label="Close navigation" onClick={onClose}><X size={20} aria-hidden="true" /></button>
      </div>
      <div className="sidebar-divider" />
      
      {/* MODE SWITCHER - Dito mo makikita ang button */}
      <div className="p-3">
        <button 
          onClick={() => setIsMemberMode(!isMemberMode)}
          className="btn btn-sm w-100 d-flex align-items-center justify-content-center gap-2"
          style={{ backgroundColor: '#333', color: 'white', border: '1px solid #555' }}
        >
          {isMemberMode ? <Shield size={16} /> : <User size={16} />}
          {isMemberMode ? 'Council Officer Mode' : 'Member Mode'}
        </button>
      </div>

      <span className="nav-label">Workspace</span>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {filteredItems.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            onClick={onNavigate}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar