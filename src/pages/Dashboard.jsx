import React, { useEffect, useState } from 'react';
import styled from '@emotion/styled';
import { useSelector } from 'react-redux';
import ClockInCard from '../components/ClockInCard';
import StatBox from '../components/StatBox';
import AttendanceTable from '../components/AttendanceTable';
import api from '../utils/api';

const DashboardContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const Header = styled.h1`
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
`;

const SubText = styled.div`
  color: var(--text-secondary);
  font-family: var(--font-mono);
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-top: 2rem;
`;

export default function Dashboard() {
  const user = useSelector(state => state.auth.user);
  const [stats, setStats] = useState(null);

  
  useEffect(() => {
    if (user?.role === 'HR' || user?.role === 'ADMIN') {
      api.get('/hr/dashboard')
        .then(res => setStats(res.data))
        .catch(err => console.error("Error fetching stats", err));
    }
  }, [user]);


  return (
    <DashboardContainer>
      <div>
        <Header>Terminal Access</Header>
        <SubText>Welcome, {user?.email} | Session Active</SubText>

      </div>
      
      <ClockInCard />
      
      {(user?.role === 'HR' || user?.role === 'ADMIN') && stats && (
        <StatsGrid>
          <StatBox label="TOTAL_HEADCOUNT" value={stats.totalHeadcount || stats.totalEmployees || 0} />
          <StatBox label="CHECKED_IN" value={stats.checkedInToday || 0} />
          <StatBox label="LATE_ARRIVALS" value={stats.lateArrivalsToday || 0} />
          <StatBox label="ACTIVE_LEAVES" value={stats.activeApprovedLeaves || stats.activeLeavesToday || 0} />
        </StatsGrid>
      )}

      {user?.role !== 'ADMIN' && <AttendanceTable />}
    </DashboardContainer>
  );
}
