import React, { useState, useEffect } from 'react';
import styled from '@emotion/styled';
import api from '../utils/api';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';

const Card = styled.div`
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  padding: 3rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
`;

const TimeDisplay = styled.div`
  font-family: var(--font-mono);
  font-size: 4rem;
  color: var(--text-primary);
  letter-spacing: -0.05em;
  margin-bottom: 2rem;
`;

const StatusText = styled.div`
  font-family: var(--font-mono);
  color: ${props => props.active ? 'var(--accent-lime)' : 'var(--text-secondary)'};
  font-size: 1rem;
  margin-bottom: 2rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
`;

const ActionButton = styled(motion.button)`
  background: transparent;
  color: ${props => props.variant === 'in' ? 'var(--accent-cyan)' : 'var(--accent-error)'};
  border: 1px solid ${props => props.variant === 'in' ? 'var(--accent-cyan)' : 'var(--accent-error)'};
  padding: 1rem 3rem;
  font-size: 1.25rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  
  &:hover {
    background: ${props => props.variant === 'in' ? 'var(--accent-cyan-glow)' : 'rgba(255, 51, 102, 0.1)'};
  }
`;

export default function ClockInCard() {
  const [time, setTime] = useState(new Date().toLocaleTimeString('en-US', { hour12: false }));
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [hasCheckedOut, setHasCheckedOut] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const user = useSelector(state => state.auth.user);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString('en-US', { hour12: false }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      api.get('/attendance/today').then(res => {
        if (res.data) {
          if (res.data.checkOut) {
            setHasCheckedOut(true);
            setIsCheckedIn(false);
          } else if (res.data.checkIn) {
            setIsCheckedIn(true);
          }
        }
      }).catch(err => console.error("Error fetching today's attendance", err));
    }
  }, [user]);

  const handleAction = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!isCheckedIn) {
        await api.post('/attendance/checkin');
        setIsCheckedIn(true);
        toast.success('Check-in successful');
      } else {
        await api.post('/attendance/checkout');
        setIsCheckedIn(false);
        setHasCheckedOut(true);
        toast.success('Check-out successful');
      }
    } catch (err) {
      const errorMsg = typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message;
      setError(errorMsg || 'Action failed. Please try again.');
      toast.error(errorMsg || 'Action failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      {user?.role !== 'ADMIN' && (
        <StatusText active={isCheckedIn}>
          {hasCheckedOut ? 'SYS_STATUS: OFFLINE' : isCheckedIn ? 'SYS_STATUS: ACTIVE' : 'SYS_STATUS: STANDBY'}
        </StatusText>
      )}
      
      <TimeDisplay>{time}</TimeDisplay>
      
      {error && <div style={{color: 'var(--accent-error)', marginBottom: '1rem', fontFamily: 'var(--font-mono)'}}>{error}</div>}
      
      {user?.role !== 'ADMIN' && (
        <ActionButton
          variant={isCheckedIn ? 'out' : 'in'}
          onClick={handleAction}
          disabled={loading || hasCheckedOut}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {loading ? 'PROCESSING...' : (hasCheckedOut ? '[ CHECKED OUT ]' : isCheckedIn ? '[ INITIATE_CHECKOUT ]' : '[ INITIATE_CHECKIN ]')}
        </ActionButton>
      )}
    </Card>
  );
}
