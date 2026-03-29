import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Car, Users, Map, Wrench, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const Sidebar = ({ user }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="brand">
          <Car size={24} className="brand-icon" />
          <h2>FleetPro</h2>
        </div>
      </div>

      <div className="user-info">
        <div className="user-avatar"><User size={20} /></div>
        <div>
          <div className="user-name">{user?.username}</div>
          <span className="user-role">{user?.role}</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <LayoutDashboard size={20} /> Dashboard
        </NavLink>
        <NavLink to="/vehicles" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <Car size={20} /> Vehicles
        </NavLink>
        <NavLink to="/drivers" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <Users size={20} /> Drivers
        </NavLink>
        <NavLink to="/trips" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <Map size={20} /> Trips
        </NavLink>
        <NavLink to="/maintenance" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <Wrench size={20} /> Maintenance
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={18} /> Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
