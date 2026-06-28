import React, { useState, useEffect } from 'react';
import styled from '@emotion/styled';
import api from '../utils/api';
import { useSelector } from 'react-redux';

const PageContainer = styled.div`
  max-width: 1000px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 3rem;
`;

const Header = styled.h1`
  font-family: var(--font-ui);
  color: var(--text-primary);
  font-size: 2rem;
  letter-spacing: -0.02em;
  
  span {
    color: var(--accent-cyan);
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  background-color: var(--bg-surface);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
`;

const Th = styled.th`
  text-align: left;
  padding: 1rem;
  background-color: var(--bg-elevated);
  border-bottom: 1px solid var(--border-subtle);
  font-family: var(--font-mono);
  font-size: 0.85rem;
  color: var(--text-secondary);
  text-transform: uppercase;
`;

const Td = styled.td`
  padding: 1rem;
  border-bottom: 1px solid var(--border-subtle);
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 0.9rem;
`;

const ActionRowButton = styled.button`
  background: transparent;
  border: 1px solid ${props => props.color || 'var(--text-secondary)'};
  color: ${props => props.color || 'var(--text-secondary)'};
  padding: 0.4rem 0.8rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  text-transform: uppercase;
  border-radius: 4px;
  margin-right: 0.5rem;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${props => props.color ? `${props.color}20` : 'rgba(255,255,255,0.1)'};
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const Select = styled.select`
  background-color: var(--bg-obsidian);
  border: 1px solid var(--border-subtle);
  border-radius: 4px;
  padding: 0.4rem;
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 0.8rem;
  margin-right: 0.5rem;
`;

export default function MyTeam() {
  const [team, setTeam] = useState([]);
  const [managers, setManagers] = useState([]);
  const [selectedManager, setSelectedManager] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmployeeForModal, setSelectedEmployeeForModal] = useState(null);
  const [modalLeaves, setModalLeaves] = useState([]);
  const [modalAttendance, setModalAttendance] = useState([]);
  const [modalActiveTab, setModalActiveTab] = useState('LEAVES');
  const [modalLoading, setModalLoading] = useState(false);

  const currentUser = useSelector(state => state.auth.user);

  const fetchData = async () => {
    try {
      const res = await api.get('/auth/users');
      const allUsers = res.data;
      
      if (currentUser.role === 'HR') {
        setTeam(allUsers.filter(u => u.hrId === currentUser.id));
        setManagers(allUsers.filter(u => u.role === 'MANAGER'));
      } else if (currentUser.role === 'MANAGER') {
        setTeam(allUsers.filter(u => u.managerId === currentUser.id));
      }
    } catch (err) {
      console.error("Failed to load team", err);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchData();
    }
  }, [currentUser]);

  const handleAcceptKYC = async (userId) => {
    try {
      await api.post(`/auth/approve/${userId}`);
      fetchData();
    } catch (err) {
      console.error("Accept KYC failed", err);
    }
  };

  const handleAssignManager = async (userId) => {
    const managerId = selectedManager[userId];
    if (!managerId) return;
    
    try {
      await api.put(`/auth/users/${userId}/assign-manager?managerId=${managerId}`);
      fetchData();
    } catch (err) {
      console.error("Assign manager failed", err);
    }
  };

  const filteredTeam = team.filter(u => u.username.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleOpenModal = async (employee) => {
    setSelectedEmployeeForModal(employee);
    setModalActiveTab('LEAVES');
    setModalLoading(true);
    try {
      const [leavesRes, attRes] = await Promise.all([
          api.get(`/leaves/user/${employee.id}?size=100`),
          api.get(`/attendance/user/${employee.id}?size=100`)
      ]);
      setModalLeaves(leavesRes.data.content || leavesRes.data || []);
      setModalAttendance(attRes.data.content || attRes.data || []);
    } catch (err) {
      console.error("Failed to fetch employee details", err);
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <PageContainer>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <Header>My <span>Team</span></Header>
        <input 
          type="text"
          placeholder="Search employee name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            border: '1px solid var(--border-subtle)',
            background: 'var(--bg-obsidian)',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-mono)'
          }}
        />
      </div>

      <div>
        <Table>
          <thead>
            <tr>
              <Th>Employee</Th>
              <Th>Role</Th>
              <Th>KYC Status</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filteredTeam.length === 0 && (
              <tr>
                <Td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                  No employees found.
                </Td>
              </tr>
            )}
            {filteredTeam.map(u => (
              <tr key={u.id}>
                <Td>
                  <div 
                    style={{ cursor: 'pointer', color: 'var(--accent-cyan)', fontWeight: 'bold' }}
                    onClick={() => handleOpenModal(u)}
                  >
                    {u.username}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{u.email}</div>
                </Td>
                <Td>{u.role}</Td>
                <Td>
                  <span style={{ color: u.approved ? 'var(--accent-lime)' : 'var(--accent-error)' }}>
                    {u.approved ? 'VERIFIED' : 'PENDING'}
                  </span>
                </Td>
                <Td>
                  <span style={{ color: u.status === 'ACTIVE' ? 'var(--accent-lime)' : 'var(--accent-error)' }}>
                    {u.status}
                  </span>
                </Td>
                <Td>
                  {currentUser.role === 'MANAGER' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {!u.approved ? (
                        <>
                          <ActionRowButton color="var(--accent-lime)" onClick={() => handleAcceptKYC(u.id)}>
                            ACCEPT KYC
                          </ActionRowButton>
                          {u.panCard && (
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                              PAN: {u.panCard} | <a href={u.certificatesLink} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-cyan)' }}>View Certs</a>
                            </div>
                          )}
                        </>
                      ) : (
                        <div style={{ color: 'var(--accent-lime)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)', fontWeight: 'bold' }}>
                          VERIFIED
                        </div>
                      )}
                    </div>
                  )}
                  {currentUser.role === 'HR' && u.role === 'EMPLOYEE' && (
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <Select 
                        value={selectedManager[u.id] || u.managerId || ''} 
                        onChange={(e) => setSelectedManager({...selectedManager, [u.id]: e.target.value})}
                        disabled={!!u.managerId}
                      >
                        <option value="">Select Manager</option>
                        {managers.map(m => (
                          <option key={m.id} value={m.id}>{m.username}</option>
                        ))}
                      </Select>
                      <ActionRowButton 
                        color={u.managerId ? "var(--text-secondary)" : "var(--accent-cyan)"} 
                        onClick={() => handleAssignManager(u.id)}
                        disabled={!!u.managerId || !selectedManager[u.id]}
                      >
                        {u.managerId ? 'ASSIGNED' : 'ASSIGN'}
                      </ActionRowButton>
                    </div>
                  )}
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      {selectedEmployeeForModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{
            background: 'var(--bg-surface)', padding: '2rem', borderRadius: '8px',
            width: '90%', maxWidth: '800px', maxHeight: '80vh', overflowY: 'auto',
            border: '1px solid var(--border-subtle)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h2>History: {selectedEmployeeForModal.username}</h2>
              <button 
                onClick={() => setSelectedEmployeeForModal(null)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.5rem' }}
              >&times;</button>
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <button 
                onClick={() => setModalActiveTab('LEAVES')}
                style={{
                  background: 'none', border: 'none', padding: '0.5rem 1rem', cursor: 'pointer', fontFamily: 'var(--font-mono)',
                  color: modalActiveTab === 'LEAVES' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                  borderBottom: modalActiveTab === 'LEAVES' ? '2px solid var(--accent-cyan)' : 'none',
                  fontWeight: modalActiveTab === 'LEAVES' ? 'bold' : 'normal'
                }}
              >LEAVES</button>
              <button 
                onClick={() => setModalActiveTab('ATTENDANCE')}
                style={{
                  background: 'none', border: 'none', padding: '0.5rem 1rem', cursor: 'pointer', fontFamily: 'var(--font-mono)',
                  color: modalActiveTab === 'ATTENDANCE' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                  borderBottom: modalActiveTab === 'ATTENDANCE' ? '2px solid var(--accent-cyan)' : 'none',
                  fontWeight: modalActiveTab === 'ATTENDANCE' ? 'bold' : 'normal'
                }}
              >ATTENDANCE</button>
            </div>

            {modalLoading ? (
              <div style={{ textAlign: 'center' }}>Loading details...</div>
            ) : modalActiveTab === 'LEAVES' ? (
              <Table>
                <thead>
                  <tr>
                    <Th>Type</Th>
                    <Th>Duration</Th>
                    <Th>Status</Th>
                    <Th>Applied On</Th>
                  </tr>
                </thead>
                <tbody>
                  {modalLeaves.length === 0 ? (
                    <tr><Td colSpan="4" style={{textAlign: 'center', color: 'var(--text-muted)'}}>NO_RECORDS_FOUND</Td></tr>
                  ) : (
                    modalLeaves.map((leave, i) => (
                      <tr key={i}>
                        <Td>{leave.leaveType}</Td>
                        <Td>{leave.startDate} to {leave.endDate}</Td>
                        <Td style={{color: leave.status === 'APPROVED' ? 'var(--accent-lime)' : (leave.status === 'REJECTED' ? 'var(--accent-error)' : 'inherit')}}>
                          {leave.status}
                        </Td>
                        <Td>{new Date(leave.appliedOn || Date.now()).toLocaleDateString()}</Td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            ) : (
              <Table>
                <thead>
                  <tr>
                    <Th>Date</Th>
                    <Th>Check-In</Th>
                    <Th>Check-Out</Th>
                    <Th>Hours</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {modalAttendance.length === 0 ? (
                    <tr><Td colSpan="5" style={{textAlign: 'center', color: 'var(--text-muted)'}}>NO_RECORDS_FOUND</Td></tr>
                  ) : (
                    modalAttendance.map((att, i) => (
                      <tr key={i}>
                        <Td>{att.date}</Td>
                        <Td>{att.checkIn ? new Date(att.checkIn).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--'}</Td>
                        <Td>{att.checkOut ? new Date(att.checkOut).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--'}</Td>
                        <Td>{att.workingHours ? att.workingHours.toFixed(1) : '--'}</Td>
                        <Td style={{color: att.late ? 'var(--accent-error)' : 'var(--accent-lime)'}}>
                          {att.late ? 'LATE' : 'ON-TIME'}
                        </Td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            )}
          </div>
        </div>
      )}
    </PageContainer>
  );
}
