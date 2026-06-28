import React, { useState, useEffect } from 'react';
import styled from '@emotion/styled';
import api from '../utils/api';
import { useSelector } from 'react-redux';

const TableContainer = styled.div`
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  padding: 2rem;
  margin-top: 2rem;
  overflow-x: auto;
`;

const Title = styled.h2`
  font-family: var(--font-ui);
  font-size: 1.5rem;
  margin-top: 0;
  margin-bottom: 1.5rem;
  color: var(--text-primary);
`;

const StyledTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-family: var(--font-mono);
  font-size: 0.9rem;

  th, td {
    padding: 1rem;
    text-align: left;
    border-bottom: 1px solid var(--border-subtle);
  }

  th {
    color: var(--text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  td {
    color: var(--text-primary);
  }

  .late {
    color: var(--accent-error);
  }

  .ontime {
    color: var(--accent-lime);
  }
`;

export default function AttendanceTable() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = useSelector(state => state.auth.user);

  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      api.get('/attendance/history')
        .then(res => {
          // Sort descending by date (newest first)
          const data = res.data.content || res.data;
          const sorted = data.sort((a, b) => new Date(b.date) - new Date(a.date));
          setHistory(sorted.slice(0, 10)); // Show last 10 records
        })
        .catch(err => console.error("Failed to fetch attendance history", err))
        .finally(() => setLoading(false));
    }
  }, [user]);

  if (user?.role === 'ADMIN') return null;

  const formatTime = (isoString) => {
    if (!isoString) return '--:--';
    return new Date(isoString).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const getDayName = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', { weekday: 'long' });
  };

  return (
    <TableContainer>
      <Title>Recent Attendance History</Title>
      {loading ? (
        <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>LOADING SYSTEM LOGS...</div>
      ) : (
        <StyledTable>
          <thead>
            <tr>
              <th>Date</th>
              <th>Day</th>
              <th>Check In</th>
              <th>Check Out</th>
              <th>Hours</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {history.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>NO RECORDS FOUND</td>
              </tr>
            ) : (
              history.map(record => (
                <tr key={record.id}>
                  <td>{record.date}</td>
                  <td>{getDayName(record.date)}</td>
                  <td>{formatTime(record.checkIn)}</td>
                  <td>{formatTime(record.checkOut)}</td>
                  <td>{record.workingHours ? record.workingHours.toFixed(2) : '-'}</td>
                  <td className={record.late ? 'late' : 'ontime'}>
                    {record.late ? 'LATE' : 'ON TIME'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </StyledTable>
      )}
    </TableContainer>
  );
}
