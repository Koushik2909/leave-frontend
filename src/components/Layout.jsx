import React, { useState, useRef, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import styled from '@emotion/styled';

const LayoutContainer = styled.div`
  display: flex;
  height: 100vh;
  width: 100vw;
  background-color: var(--bg-obsidian);
`;

const Sidebar = styled.nav`
  width: 260px;
  background-color: var(--bg-surface);
  border-right: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  padding: 2rem;
`;

const MainContent = styled.main`
  flex: 1;
  padding: 3rem;
  overflow-y: auto;
`;

const NavItem = styled(NavLink)`
  display: block;
  padding: 0.75rem 1rem;
  margin-bottom: 0.5rem;
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-left: 2px solid transparent;
  
  &.active {
    color: var(--accent-cyan);
    border-left-color: var(--accent-cyan);
    background-color: var(--accent-cyan-glow);
  }

  &:hover:not(.active) {
    color: var(--text-primary);
    background-color: var(--bg-elevated);
  }
`;

const Brand = styled.div`
  font-family: var(--font-ui);
  font-weight: 600;
  font-size: 1.5rem;
  color: var(--text-primary);
  margin-bottom: 3rem;
  letter-spacing: -0.03em;
  
  span {
    color: var(--accent-cyan);
  }
`;

const UserSection = styled.div`
  margin-top: auto;
  padding-top: 1.5rem;
  border-top: 1px solid var(--border-subtle);
  position: relative;
`;

const Popover = styled.div`
  position: absolute;
  bottom: calc(100% + 10px);
  left: 0;
  width: 240px;
  background-color: #2D2D2D;
  border-radius: 12px;
  padding: 0.5rem 0;
  box-shadow: 0 4px 24px rgba(0,0,0,0.4);
  z-index: 100;
  display: flex;
  flex-direction: column;
  color: #E0E0E0;
  font-family: var(--font-ui);
`;

const PopoverHeader = styled.div`
  padding: 1rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border-bottom: 1px solid rgba(255,255,255,0.1);
  margin-bottom: 0.5rem;
`;

const PopoverItem = styled.button`
  background: transparent;
  border: none;
  color: #E0E0E0;
  padding: 0.75rem 1rem;
  text-align: left;
  font-size: 0.95rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  width: 100%;
  font-family: var(--font-ui);
  
  &:hover {
    background-color: rgba(255,255,255,0.05);
  }
`;

export default function Layout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <LayoutContainer>
      <Sidebar>
        <Brand>Tech<span>Nova</span></Brand>
        <NavItem to="/dashboard">Terminal</NavItem>
        {user?.role !== 'ADMIN' && <NavItem to="/leaves">Leaves</NavItem>}
        {user?.role === 'ADMIN' && <NavItem to="/manage-employees">Manage Employees</NavItem>}
        {(user?.role === 'HR' || user?.role === 'MANAGER') && <NavItem to="/my-team">My Team</NavItem>}
        
        <UserSection ref={menuRef}>
          {showMenu && (
            <Popover>
              <PopoverHeader>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#FF69B4', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.8rem' }}>
                  {user?.username?.substring(0,2)?.toUpperCase() || 'U'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: 'bold' }}>{user?.username}</span>
                  <span style={{ fontSize: '0.8rem', color: '#A0A0A0' }}>{user?.role}</span>
                </div>
              </PopoverHeader>
              <PopoverItem onClick={() => { navigate('/profile'); setShowMenu(false); }}>
                <span style={{ width: '20px', textAlign: 'center' }}>👤</span> Profile
              </PopoverItem>
              <PopoverItem onClick={() => { navigate('/profile?tab=settings'); setShowMenu(false); }}>
                <span style={{ width: '20px', textAlign: 'center' }}>⚙️</span> Settings
              </PopoverItem>
              <div style={{ height: '1px', backgroundColor: 'rgba(255,255,255,0.1)', margin: '0.5rem 0' }}></div>
              <PopoverItem onClick={handleLogout}>
                <span style={{ width: '20px', textAlign: 'center' }}>🚪</span> Log out
              </PopoverItem>
            </Popover>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '0.5rem', borderRadius: '8px', backgroundColor: showMenu ? 'rgba(255,255,255,0.05)' : 'transparent' }} onClick={() => setShowMenu(!showMenu)}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#FF69B4', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontFamily: 'var(--font-ui)' }}>
              {user?.username?.substring(0,2)?.toUpperCase() || 'U'}
            </div>
            <div>
              <div style={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 'bold' }}>{user?.username}</div>
            </div>
          </div>
        </UserSection>
      </Sidebar>
      <MainContent>
        <Outlet />
      </MainContent>
    </LayoutContainer>
  );
}
