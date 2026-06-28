import React from 'react';
import styled from '@emotion/styled';

const Box = styled.div`
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
`;

const Label = styled.div`
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  text-transform: uppercase;
  margin-bottom: 0.5rem;
`;

const Value = styled.div`
  color: var(--text-primary);
  font-family: var(--font-mono);
  font-size: 2rem;
  font-weight: 700;
`;

export default function StatBox({ label, value }) {
  return (
    <Box>
      <Label>{label}</Label>
      <Value>{value}</Value>
    </Box>
  );
}
