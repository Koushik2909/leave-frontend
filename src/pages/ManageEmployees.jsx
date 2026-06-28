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

const FormCard = styled.div`
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  padding: 2.5rem;
  box-shadow: 0 8px 32px rgba(0,0,0,0.2);
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  display: block;
  font-family: var(--font-mono);
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin-bottom: 0.5rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

const Input = styled.input`
  width: 100%;
  background-color: var(--bg-obsidian);
  border: 1px solid var(--border-subtle);
  border-radius: 4px;
  padding: 0.75rem 1rem;
  color: var(--text-primary);
  font-family: var(--font-ui);
  font-size: 1rem;
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: var(--accent-cyan);
    box-shadow: 0 0 0 1px var(--accent-cyan);
  }
`;

const Select = styled.select`
  width: 100%;
  background-color: var(--bg-obsidian);
  border: 1px solid var(--border-subtle);
  border-radius: 4px;
  padding: 0.75rem 1rem;
  color: var(--text-primary);
  font-family: var(--font-ui);
  font-size: 1rem;
  transition: all 0.2s ease;
  appearance: none;

  &:focus {
    outline: none;
    border-color: var(--accent-cyan);
    box-shadow: 0 0 0 1px var(--accent-cyan);
  }
`;

const SubmitButton = styled.button`
  width: 100%;
  background-color: var(--accent-cyan);
  color: var(--bg-obsidian);
  border: none;
  border-radius: 4px;
  padding: 1rem;
  font-family: var(--font-mono);
  font-weight: 600;
  font-size: 1rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  cursor: pointer;
  margin-top: 1rem;
  transition: all 0.2s ease;

  &:hover {
    background-color: #00e6e6;
    box-shadow: 0 0 15px var(--accent-cyan-glow);
  }
  
  &:disabled {
    background-color: var(--border-subtle);
    color: var(--text-muted);
    cursor: not-allowed;
    box-shadow: none;
  }
`;

const StatusMessage = styled.div`
  margin-top: 1.5rem;
  padding: 1rem;
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 0.9rem;
  background-color: ${props => props.type === 'error' ? 'rgba(255, 76, 76, 0.1)' : 'rgba(0, 255, 204, 0.1)'};
  color: ${props => props.type === 'error' ? 'var(--accent-error)' : 'var(--accent-lime)'};
  border: 1px solid ${props => props.type === 'error' ? 'var(--accent-error)' : 'var(--accent-lime)'};
`;

const SubHeader = styled.h2`
  font-family: var(--font-ui);
  color: var(--text-primary);
  font-size: 1.5rem;
  margin-bottom: 1rem;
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

export default function ManageEmployees() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'EMPLOYEE',
    hrId: ''
  });
  const [hrs, setHrs] = useState([]);
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const adminUser = useSelector(state => state.auth.user);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/auth/users');
      setUsers(res.data);
      setHrs(res.data.filter(u => u.role === 'HR'));
    } catch (err) {
      console.error("Failed to load users", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setStatus({ type: '', message: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });

    try {
      const registerPayload = { ...formData };
      if (registerPayload.role !== 'EMPLOYEE' && registerPayload.role !== 'MANAGER') {
        registerPayload.hrId = null;
      }

      await api.post('/auth/register', registerPayload);

      setStatus({ type: 'success', message: `> SYS_MSG: User [${formData.username}] created successfully.` });
      setFormData({
        username: '',
        email: '',
        password: '',
        role: 'EMPLOYEE',
        hrId: ''
      });
      fetchUsers();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.response?.data || "Failed to create user";
      setStatus({ type: 'error', message: `> ERR: ${errorMsg}` });
    } finally {
      setLoading(false);
    }
  };

  const handleBlockToggle = async (userId, currentStatus) => {
    try {
      if (currentStatus === 'ACTIVE') {
        await api.post(`/auth/block/${userId}`);
      } else {
        await api.post(`/auth/unblock/${userId}`);
      }
      fetchUsers();
    } catch (err) {
      console.error("Action failed", err);
    }
  };

  const handleDelete = async (userId) => {
    if (userId === adminUser.id) {
      alert("You cannot delete your own admin account.");
      return;
    }
    if (window.confirm("Are you sure you want to PERMANENTLY delete this user?")) {
      try {
        await api.delete(`/auth/users/${userId}`);
        fetchUsers();
      } catch (err) {
        console.error("Delete failed", err);
      }
    }
  };

  return (
    <PageContainer>
      <div>
        <Header>Manage <span>Employees</span></Header>
        <FormCard>
          <form onSubmit={handleSubmit}>
            <FormGroup>
              <Label>Username</Label>
              <Input 
                type="text" 
                name="username" 
                value={formData.username} 
                onChange={handleChange} 
                required 
              />
            </FormGroup>

            <FormGroup>
              <Label>Email Address</Label>
              <Input 
                type="email" 
                name="email" 
                value={formData.email} 
                onChange={handleChange} 
                required 
              />
            </FormGroup>

            <FormGroup>
              <Label>Password</Label>
              <Input 
                type="password" 
                name="password" 
                value={formData.password} 
                onChange={handleChange} 
                required 
                minLength="6"
              />
            </FormGroup>

            <FormGroup>
              <Label>Role</Label>
              <Select name="role" value={formData.role} onChange={handleChange}>
                <option value="EMPLOYEE">Employee</option>
                <option value="MANAGER">Manager</option>
                <option value="HR">HR</option>
                <option value="ADMIN">Admin</option>
              </Select>
            </FormGroup>

            {(formData.role === 'EMPLOYEE' || formData.role === 'MANAGER') && (
              <FormGroup>
                <Label>Assign HR Representative</Label>
                <Select 
                  name="hrId" 
                  value={formData.hrId} 
                  onChange={handleChange} 
                  required
                >
                  <option value="">-- Select HR --</option>
                  {hrs.map(m => (
                    <option key={m.id} value={m.id}>{m.username} ({m.email})</option>
                  ))}
                </Select>
              </FormGroup>
            )}

            <SubmitButton type="submit" disabled={loading}>
              {loading ? 'INITIALIZING...' : '[ CREATE_USER ]'}
            </SubmitButton>

            {status.message && (
              <StatusMessage type={status.type}>
                {status.message}
              </StatusMessage>
            )}
          </form>
        </FormCard>
      </div>

      <div>
        <SubHeader>User Roster & Access Control</SubHeader>
        <Table>
          <thead>
            <tr>
              <Th>ID</Th>
              <Th>Username / Email</Th>
              <Th>Role</Th>
              <Th>KYC</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <Td>#{u.id}</Td>
                <Td>
                  <div>{u.username}</div>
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
                  <ActionRowButton 
                    color={u.status === 'ACTIVE' ? 'var(--accent-error)' : 'var(--accent-lime)'}
                    onClick={() => handleBlockToggle(u.id, u.status)}
                    disabled={u.id === adminUser.id}
                  >
                    {u.status === 'ACTIVE' ? 'BLOCK' : 'UNBLOCK'}
                  </ActionRowButton>
                  <ActionRowButton 
                    color="var(--accent-error)" 
                    onClick={() => handleDelete(u.id)}
                    disabled={u.id === adminUser.id}
                  >
                    PURGE
                  </ActionRowButton>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </PageContainer>
  );
}
