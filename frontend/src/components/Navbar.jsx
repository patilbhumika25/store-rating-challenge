import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Store } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const userString = localStorage.getItem('user');
  
  if (!userString) return null;
  
  let user = { name: '', role: '' };
  try {
    user = JSON.parse(userString);
  } catch (e) {
    return null;
  }

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const getRoleBadgeClass = (role) => {
    if (role === 'admin') return 'badge badge-admin';
    if (role === 'owner') return 'badge badge-owner';
    return 'badge badge-user';
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <Store size={24} style={{ color: '#6366f1' }} />
          <span>RateStore</span>
        </div>
        <div className="navbar-user-section">
          <div className="navbar-user-info">
            <span className="navbar-user-name" title={user.name}>{user.name}</span>
            <span className={getRoleBadgeClass(user.role)}>{user.role}</span>
          </div>
          <button className="btn btn-secondary btn-small" onClick={handleLogout}>
            <LogOut size={14} style={{ marginRight: '0.4rem' }} />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
