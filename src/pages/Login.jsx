import React, { useState } from 'react';
import styled from '@emotion/styled';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginSuccess } from '../store/authSlice';
import api from '../utils/api';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { useFormik } from 'formik';
import * as Yup from 'yup';

const LoginContainer = styled.div`
  display: flex;
  height: 100vh;
  width: 100vw;
  background-color: var(--bg-obsidian);
  align-items: center;
  justify-content: center;
`;

const LoginForm = styled.form`
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  padding: 3rem;
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const Title = styled.h1`
  font-size: 2rem;
  margin-bottom: 1rem;
  text-align: center;
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-family: var(--font-mono);
  color: var(--text-secondary);
  font-size: 0.85rem;
  text-transform: uppercase;
`;

const SubmitButton = styled(motion.button)`
  background: var(--accent-cyan);
  color: var(--bg-obsidian);
  padding: 1rem;
  font-size: 1rem;
  font-weight: 600;
  text-transform: uppercase;
  margin-top: 1rem;
  
  &:disabled {
    background: var(--border-active);
    color: var(--text-secondary);
    cursor: not-allowed;
  }
`;

const ErrorMsg = styled.div`
  color: var(--accent-error);
  font-family: var(--font-mono);
  font-size: 0.85rem;
  text-align: center;
`;

const FieldError = styled.div`
  color: var(--accent-error);
  font-family: var(--font-mono);
  font-size: 0.75rem;
`;

export default function Login() {
  const [apiError, setApiError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      email: '',
      password: ''
    },
    validationSchema: Yup.object({
      email: Yup.string().email('Invalid email address').required('Required'),
      password: Yup.string().required('Required')
    }),
    onSubmit: async (values, { setSubmitting }) => {
      setApiError('');
      try {
        const res = await api.post('/auth/login', values);
        
        const token = res.data.token;
        const profileRes = await api.get(`/auth/users/${res.data.userId}`, { headers: { Authorization: `Bearer ${token}` } });
        const user = profileRes.data;

        dispatch(loginSuccess({ token, user }));
        toast.success('Authentication Successful');
        navigate('/dashboard');
      } catch (err) {
        const errorMsg = err.response?.data?.message || err.response?.data?.error || 'Authentication Failed. Check credentials.';
        setApiError(errorMsg);
        toast.error(errorMsg);
      } finally {
        setSubmitting(false);
      }
    }
  });

  return (
    <LoginContainer>
      <LoginForm onSubmit={formik.handleSubmit}>
        <Title>Authenticate</Title>
        
        {apiError && <ErrorMsg>{apiError}</ErrorMsg>}
        
        <InputGroup>
          <Label>Email</Label>
          <input 
            id="email"
            name="email"
            type="email"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.email}
            placeholder="sys.user@technova.com"
          />
          {formik.touched.email && formik.errors.email ? (
            <FieldError>{formik.errors.email}</FieldError>
          ) : null}
        </InputGroup>
        
        <InputGroup>
          <Label>Password</Label>
          <input 
            id="password"
            name="password"
            type="password"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.password}
            placeholder="••••••••"
          />
          {formik.touched.password && formik.errors.password ? (
            <FieldError>{formik.errors.password}</FieldError>
          ) : null}
        </InputGroup>
        
        <SubmitButton 
          type="submit" 
          disabled={formik.isSubmitting}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {formik.isSubmitting ? 'Verifying...' : 'Login'}
        </SubmitButton>
      </LoginForm>
    </LoginContainer>
  );
}
