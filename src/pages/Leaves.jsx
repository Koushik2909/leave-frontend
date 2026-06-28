import React, { useState, useEffect } from 'react';
import styled from '@emotion/styled';
import api from '../utils/api';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { useFormik } from 'formik';
import * as Yup from 'yup';

const PageContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const BalancesContainer = styled.div`
  display: flex;
  gap: 1.5rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
`;

const BalanceCard = styled(motion.div)`
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  padding: 1.5rem;
  flex: 1;
  min-width: 150px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  
  h3 {
    color: var(--text-secondary);
    font-size: 0.9rem;
    text-transform: uppercase;
    margin-bottom: 0.5rem;
  }
  
  .count {
    font-size: 2.5rem;
    font-weight: bold;
    color: var(--accent-cyan);
  }
`;

const Header = styled.h1`
  font-size: 2.5rem;
  margin-bottom: 1rem;
`;

const Tabs = styled.div`
  display: flex;
  gap: 1rem;
  border-bottom: 1px solid var(--border-subtle);
  margin-bottom: 1rem;
`;

const Tab = styled.button`
  background: transparent;
  border: none;
  color: ${props => props.active ? 'var(--accent-cyan)' : 'var(--text-secondary)'};
  border-bottom: 2px solid ${props => props.active ? 'var(--accent-cyan)' : 'transparent'};
  padding: 0.75rem 1rem;
  font-family: var(--font-mono);
  font-size: 0.95rem;
  font-weight: ${props => props.active ? 'bold' : 'normal'};
  cursor: pointer;
  
  &:hover {
    color: var(--text-primary);
  }
`;

const FormCard = styled.div`
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  padding: 2rem;
  max-width: 600px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  font-family: var(--font-mono);
  color: var(--text-secondary);
  font-size: 0.85rem;
  text-transform: uppercase;
`;

const Button = styled.button`
  background: var(--accent-cyan);
  color: var(--bg-obsidian);
  padding: 0.75rem 1.5rem;
  font-size: 0.9rem;
  font-weight: 600;
  text-transform: uppercase;
  border: none;
  cursor: pointer;
  border-radius: 4px;
  
  &:disabled {
    background: var(--border-active);
    color: var(--text-secondary);
    cursor: not-allowed;
  }
  &:hover:not(:disabled) {
    opacity: 0.9;
  }
`;

const ActionButton = styled.button`
  background: transparent;
  color: ${props => props.type === 'approve' ? 'var(--accent-lime)' : 'var(--accent-error)'};
  border: 1px solid ${props => props.type === 'approve' ? 'var(--accent-lime)' : 'var(--accent-error)'};
  padding: 0.4rem 0.8rem;
  font-size: 0.8rem;
  font-family: var(--font-mono);
  margin-right: 0.5rem;
  cursor: pointer;
  border-radius: 4px;

  &:hover {
    background: ${props => props.type === 'approve' ? 'rgba(0, 255, 127, 0.1)' : 'rgba(255, 76, 76, 0.1)'};
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-family: var(--font-mono);
  font-size: 0.9rem;
`;

const Th = styled.th`
  text-align: left;
  padding: 1rem;
  border-bottom: 1px solid var(--border-active);
  color: var(--text-secondary);
  text-transform: uppercase;
`;

const Td = styled.td`
  padding: 1rem;
  border-bottom: 1px solid var(--border-subtle);
`;

const FieldError = styled.div`
  color: var(--accent-error);
  font-family: var(--font-mono);
  font-size: 0.75rem;
`;

export default function Leaves() {
  const currentUser = useSelector(state => state.auth.user);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('my');
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [balance, setBalance] = useState({ casualLeave: 0, medicalLeave: 0, paidLeave: 0 });
  const [usersMap, setUsersMap] = useState({});


  const fetchLeaves = async () => {
    try {
      const res = await api.get('/leaves/my');
      setLeaves(res.data.content || res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBalance = async () => {
    try {
      const res = await api.get('/leaves/balance');
      setBalance(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPendingLeaves = async () => {
    try {
      const res = await api.get('/leaves/pending');
      setPendingLeaves(res.data.content || res.data);
      
      // Fetch users mapping if not already fetched
      if (Object.keys(usersMap).length === 0) {
        const usersRes = await api.get('/auth/users');
        const userMapping = {};
        usersRes.data.forEach(u => {
          userMapping[u.id] = u.username;
        });
        setUsersMap(userMapping);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeTab === 'my') {
      fetchLeaves();
      if (currentUser?.role !== 'ADMIN') fetchBalance();
    } else {
      fetchPendingLeaves();
    }
  }, [activeTab]);

  const handleApprove = async (id) => {
    try {
      await api.post(`/leaves/${id}/approve`);
      fetchPendingLeaves();
    } catch (err) {
      const errorMsg = typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message;
      toast.error(errorMsg || 'Failed to approve');
    }
  };

  const handleReject = async (id) => {
    try {
      await api.post(`/leaves/${id}/reject`);
      fetchPendingLeaves();
    } catch (err) {
      const errorMsg = typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message;
      toast.error(errorMsg || 'Failed to reject');
    }
  };

  const handleWithdraw = async (id) => {
    if (window.confirm('Are you sure you want to withdraw this leave request?')) {
      try {
        await api.post(`/leaves/${id}/cancel`);
        toast.success('Leave request withdrawn');
        fetchLeaves();
      } catch (err) {
        const errorMsg = typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message;
        toast.error(errorMsg || 'Failed to withdraw');
      }
    }
  };

  const formik = useFormik({
    initialValues: {
      startDate: '',
      endDate: '',
      leaveType: 'CASUAL',
      reason: '',
      medicalCertificate: ''
    },
    validationSchema: Yup.object({
      startDate: Yup.date().required('Start date is required'),
      endDate: Yup.date()
        .min(Yup.ref('startDate'), 'End date cannot be before start date')
        .required('End date is required'),
      leaveType: Yup.string().required('Required'),
      reason: Yup.string().required('Reason is required')
    }),
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const payload = { ...values };
        if (currentUser.role === 'MANAGER') {
          payload.hrId = currentUser.hrId;
        } else {
          payload.managerId = currentUser.managerId;
          payload.hrId = currentUser.hrId;
        }
        await api.post('/leaves/apply', payload);
        toast.success('Leave application submitted');
        fetchLeaves();
        resetForm();
      } catch (err) {
        const errorMsg = typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message;
        toast.error(errorMsg || 'Error submitting leave');
      } finally {
        setSubmitting(false);
      }
    }
  });

  return (
    <PageContainer>
      <Header>Leave Management</Header>
      
      {(currentUser?.role === 'MANAGER' || currentUser?.role === 'HR') && (
        <Tabs>
          <Tab active={activeTab === 'my'} onClick={() => setActiveTab('my')}>My Leaves</Tab>
          <Tab active={activeTab === 'team'} onClick={() => setActiveTab('team')}>Pending Approvals</Tab>
        </Tabs>
      )}

      {activeTab === 'my' && (
        <>
          {currentUser?.role !== 'ADMIN' && (
            <BalancesContainer>
              <BalanceCard whileHover={{ y: -5 }}>
                <h3>Casual Leave</h3>
                <div className="count">{balance.casualLeave}</div>
              </BalanceCard>
              <BalanceCard whileHover={{ y: -5 }}>
                <h3>Medical Leave</h3>
                <div className="count">{balance.medicalLeave}</div>
              </BalanceCard>
              <BalanceCard whileHover={{ y: -5 }}>
                <h3>Paid Leave</h3>
                <div className="count">{balance.paidLeave}</div>
              </BalanceCard>
            </BalancesContainer>
          )}
          <FormCard>
            <h2 style={{marginBottom: '2rem'}}>Submit Request</h2>
            <form onSubmit={formik.handleSubmit}>
              <div style={{display: 'flex', gap: '1rem'}}>
                <FormGroup style={{flex: 1}}>
                  <Label>Start Date</Label>
                  <input 
                    id="startDate"
                    name="startDate"
                    type="date" 
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.startDate} 
                  />
                  {formik.touched.startDate && formik.errors.startDate ? (
                    <FieldError>{formik.errors.startDate}</FieldError>
                  ) : null}
                </FormGroup>
                <FormGroup style={{flex: 1}}>
                  <Label>End Date</Label>
                  <input 
                    id="endDate"
                    name="endDate"
                    type="date" 
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.endDate} 
                  />
                  {formik.touched.endDate && formik.errors.endDate ? (
                    <FieldError>{formik.errors.endDate}</FieldError>
                  ) : null}
                </FormGroup>
              </div>
              
              <FormGroup>
                <Label>Type</Label>
                <select 
                  id="leaveType"
                  name="leaveType"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.leaveType}
                >
                  <option value="CASUAL">Casual</option>
                  <option value="MEDICAL">Medical</option>
                  <option value="PAID">Paid</option>
                </select>
                {formik.touched.leaveType && formik.errors.leaveType ? (
                  <FieldError>{formik.errors.leaveType}</FieldError>
                ) : null}
              </FormGroup>

              {formik.values.leaveType === 'MEDICAL' && (
                <FormGroup>
                  <Label>Medical Certificate Link (Required if &gt;3 days)</Label>
                  <input 
                    id="medicalCertificate"
                    name="medicalCertificate"
                    type="text" 
                    placeholder="https://drive.google.com/..."
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.medicalCertificate} 
                  />
                  {formik.touched.medicalCertificate && formik.errors.medicalCertificate ? (
                    <FieldError>{formik.errors.medicalCertificate}</FieldError>
                  ) : null}
                </FormGroup>
              )}
              
              <FormGroup>
                <Label>Reason</Label>
                <textarea 
                  id="reason"
                  name="reason"
                  rows="3" 
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.reason}
                ></textarea>
                {formik.touched.reason && formik.errors.reason ? (
                  <FieldError>{formik.errors.reason}</FieldError>
                ) : null}
              </FormGroup>
              
              <Button type="submit" disabled={formik.isSubmitting}>
                {formik.isSubmitting ? 'Submitting...' : 'Submit Request'}
              </Button>
            </form>
          </FormCard>

          <div style={{marginTop: '2rem'}}>
            <h2>Request History</h2>
            <div style={{overflowX: 'auto', marginTop: '1rem'}}>
              <Table>
                <thead>
                  <tr>
                    <Th>Type</Th>
                    <Th>Duration</Th>
                    <Th>Status</Th>
                    <Th>Applied On</Th>
                    <Th>Action</Th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.length === 0 ? (
                    <tr>
                      <Td colSpan="5" style={{textAlign: 'center', color: 'var(--text-muted)'}}>NO_RECORDS_FOUND</Td>
                    </tr>
                  ) : (
                    leaves.map((leave, i) => (
                      <tr key={i}>
                        <Td>{leave.leaveType}</Td>
                        <Td>{leave.startDate} to {leave.endDate}</Td>
                        <Td style={{color: leave.status === 'APPROVED' ? 'var(--accent-lime)' : 'inherit'}}>{leave.status}</Td>
                        <Td>{new Date(leave.appliedOn || Date.now()).toLocaleDateString()}</Td>
                        <Td>
                          {(leave.status === 'PENDING_MANAGER' || leave.status === 'PENDING_HR') && (
                            <ActionButton type="reject" onClick={() => handleWithdraw(leave.id)}>
                              WITHDRAW
                            </ActionButton>
                          )}
                        </Td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'team' && (
        <div>
          <h2>Pending Approvals</h2>
          <div style={{overflowX: 'auto', marginTop: '1rem'}}>
            <Table>
              <thead>
                <tr>
                  <Th>Employee ID</Th>
                  <Th>Type</Th>
                  <Th>Duration</Th>
                  <Th>Reason</Th>
                  <Th>Action</Th>
                </tr>
              </thead>
              <tbody>
                {pendingLeaves.length === 0 ? (
                  <tr>
                    <Td colSpan="5" style={{textAlign: 'center', color: 'var(--text-muted)'}}>NO_PENDING_APPROVALS</Td>
                  </tr>
                ) : (
                  pendingLeaves.map((leave, i) => (
                    <tr key={i}>
                      <Td>{usersMap[leave.userId] || `USR-${leave.userId}`}</Td>
                      <Td>{leave.leaveType}</Td>
                      <Td>{leave.startDate} to {leave.endDate}</Td>
                      <Td>{leave.reason}</Td>
                      <Td>
                        <ActionButton type="approve" onClick={() => handleApprove(leave.id)}>APPROVE</ActionButton>
                        <ActionButton type="reject" onClick={() => handleReject(leave.id)}>REJECT</ActionButton>
                      </Td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
