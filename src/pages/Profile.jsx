import React, { useState } from 'react';
import styled from '@emotion/styled';
import { useSelector, useDispatch } from 'react-redux';
import { updateProfileSuccess } from '../store/authSlice';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { useSearchParams } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';

const PageContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
  max-width: 800px;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 1.5rem;
  border-bottom: 1px solid var(--border-subtle);
  padding-bottom: 2rem;
`;

const Avatar = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: var(--accent-cyan);
  color: var(--bg-obsidian);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.5rem;
  font-family: var(--font-ui);
  font-weight: bold;
`;

const UserInfo = styled.div`
  h1 {
    margin: 0;
    font-family: var(--font-ui);
    font-size: 2rem;
    letter-spacing: -0.02em;
  }
  p {
    margin: 0.25rem 0 0 0;
    font-family: var(--font-mono);
    color: var(--text-secondary);
    font-size: 0.9rem;
  }
`;

const Section = styled.div`
  background-color: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  padding: 2rem;
  border-radius: 8px;
  
  h2 {
    margin-top: 0;
    margin-bottom: 1.5rem;
    font-family: var(--font-ui);
    font-size: 1.25rem;
    color: var(--text-primary);
  }
`;

const KycWarning = styled.div`
  background-color: rgba(255, 76, 76, 0.1);
  border: 1px solid var(--accent-error);
  color: var(--accent-error);
  padding: 1rem;
  border-radius: 4px;
  font-family: var(--font-mono);
  margin-bottom: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
  
  label {
    font-family: var(--font-mono);
    color: var(--text-secondary);
    font-size: 0.85rem;
    text-transform: uppercase;
  }
  
  input {
    background: var(--bg-obsidian);
    border: 1px solid var(--border-subtle);
    color: white;
    padding: 0.75rem;
    font-family: var(--font-mono);
    border-radius: 4px;
    
    &:focus {
      outline: none;
      border-color: var(--accent-cyan);
    }
  }
`;

const FieldError = styled.div`
  color: var(--accent-error);
  font-family: var(--font-mono);
  font-size: 0.75rem;
`;

const Button = styled.button`
  background: var(--accent-cyan);
  color: var(--bg-obsidian);
  border: none;
  padding: 0.75rem 1.5rem;
  font-family: var(--font-mono);
  font-weight: bold;
  border-radius: 4px;
  cursor: pointer;
  
  &:hover {
    opacity: 0.9;
  }
  
  &:disabled {
    background: var(--border-active);
    color: var(--text-secondary);
    cursor: not-allowed;
  }
`;

export default function Profile() {
  const user = useSelector(state => state.auth.user);
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'profile';
  const [kycSubmitted, setKycSubmitted] = useState(!!user?.panCard);

  const kycFormik = useFormik({
    initialValues: {
      panCard: '',
      certificatesLink: ''
    },
    validationSchema: Yup.object({
      panCard: Yup.string().required('Required'),
      certificatesLink: Yup.string().url('Must be a valid URL').required('Required')
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        await api.post(`/auth/users/${user.id}/kyc`, values);
        dispatch(updateProfileSuccess({ panCard: values.panCard, certificatesLink: values.certificatesLink }));
        setKycSubmitted(true);
        toast.success('KYC submitted successfully.');
      } catch (err) {
        console.error("Error submitting KYC", err);
        toast.error("Failed to submit KYC.");
      } finally {
        setSubmitting(false);
      }
    }
  });

  const profileFormik = useFormik({
    initialValues: {
      phoneNumber: user?.phoneNumber || '',
      address: user?.address || '',
      bio: user?.bio || ''
    },
    validationSchema: Yup.object({
      phoneNumber: Yup.string(),
      address: Yup.string(),
      bio: Yup.string()
    }),
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const res = await api.put(`/auth/users/${user.id}/profile`, values);
        dispatch(updateProfileSuccess(res.data));
        toast.success('PROFILE UPDATED SUCCESSFULLY.');
      } catch (err) {
        console.error("Error updating profile", err);
        toast.error('FAILED TO UPDATE PROFILE.');
      } finally {
        setSubmitting(false);
      }
    }
  });

  const pwdFormik = useFormik({
    initialValues: {
      oldPassword: '',
      newPassword: ''
    },
    validationSchema: Yup.object({
      oldPassword: Yup.string().required('Required'),
      newPassword: Yup.string().min(6, 'Password must be at least 6 characters').required('Required')
    }),
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        await api.put(`/auth/users/${user.id}/password`, values);
        toast.success('PASSWORD CHANGED SUCCESSFULLY.');
        resetForm();
      } catch (err) {
        console.error("Error changing password", err);
        toast.error(err.response?.data?.message || 'FAILED TO CHANGE PASSWORD.');
      } finally {
        setSubmitting(false);
      }
    }
  });

  return (
    <PageContainer>
      <Header>
        <Avatar>{user?.username?.[0]?.toUpperCase() || 'U'}</Avatar>
        <UserInfo>
          <h1>{user?.username}</h1>
          <p>{user?.email} | ROLE: {user?.role}</p>
        </UserInfo>
      </Header>

      {tab === 'profile' && (
        <>
          {user?.role === 'EMPLOYEE' && !user?.approved && (
            <Section>
              <h2>KYC Verification</h2>
              <KycWarning>
                {'>'} WARNING: YOUR ACCOUNT IS PENDING KYC APPROVAL FROM YOUR MANAGER.
              </KycWarning>
              {kycSubmitted ? (
                <div style={{ color: 'var(--accent-lime)', fontFamily: 'var(--font-mono)' }}>[ KYC SUBMITTED SUCCESSFULLY. PENDING APPROVAL. ]</div>
              ) : (
                <form onSubmit={kycFormik.handleSubmit} style={{ maxWidth: '500px' }}>
                  <FormGroup>
                    <label>PAN Card Number</label>
                    <input 
                      id="panCard"
                      name="panCard"
                      type="text" 
                      onChange={kycFormik.handleChange}
                      onBlur={kycFormik.handleBlur}
                      value={kycFormik.values.panCard} 
                    />
                    {kycFormik.touched.panCard && kycFormik.errors.panCard ? (
                      <FieldError>{kycFormik.errors.panCard}</FieldError>
                    ) : null}
                  </FormGroup>
                  <FormGroup>
                    <label>Certificates Link</label>
                    <input 
                      id="certificatesLink"
                      name="certificatesLink"
                      type="text"
                      onChange={kycFormik.handleChange}
                      onBlur={kycFormik.handleBlur}
                      value={kycFormik.values.certificatesLink} 
                    />
                    {kycFormik.touched.certificatesLink && kycFormik.errors.certificatesLink ? (
                      <FieldError>{kycFormik.errors.certificatesLink}</FieldError>
                    ) : null}
                  </FormGroup>
                  <Button type="submit" disabled={kycFormik.isSubmitting}>SUBMIT KYC</Button>
                </form>
              )}
            </Section>
          )}

          <Section>
            <h2>Complete Your Profile</h2>
            <form onSubmit={profileFormik.handleSubmit} style={{ maxWidth: '500px' }}>
              <FormGroup>
                <label>Phone Number</label>
                <input 
                  id="phoneNumber"
                  name="phoneNumber"
                  type="text" 
                  onChange={profileFormik.handleChange}
                  onBlur={profileFormik.handleBlur}
                  value={profileFormik.values.phoneNumber} 
                />
                {profileFormik.touched.phoneNumber && profileFormik.errors.phoneNumber ? (
                  <FieldError>{profileFormik.errors.phoneNumber}</FieldError>
                ) : null}
              </FormGroup>
              <FormGroup>
                <label>Address</label>
                <input 
                  id="address"
                  name="address"
                  type="text" 
                  onChange={profileFormik.handleChange}
                  onBlur={profileFormik.handleBlur}
                  value={profileFormik.values.address} 
                />
                {profileFormik.touched.address && profileFormik.errors.address ? (
                  <FieldError>{profileFormik.errors.address}</FieldError>
                ) : null}
              </FormGroup>
              <FormGroup>
                <label>Bio</label>
                <input 
                  id="bio"
                  name="bio"
                  type="text" 
                  onChange={profileFormik.handleChange}
                  onBlur={profileFormik.handleBlur}
                  value={profileFormik.values.bio} 
                />
                {profileFormik.touched.bio && profileFormik.errors.bio ? (
                  <FieldError>{profileFormik.errors.bio}</FieldError>
                ) : null}
              </FormGroup>
              <Button type="submit" disabled={profileFormik.isSubmitting}>UPDATE PROFILE</Button>
            </form>
          </Section>
        </>
      )}

      {tab === 'settings' && (
        <Section>
          <h2>Change Password</h2>
          <form onSubmit={pwdFormik.handleSubmit} style={{ maxWidth: '500px' }}>
            <FormGroup>
              <label>Old Password</label>
              <input 
                id="oldPassword"
                name="oldPassword"
                type="password" 
                onChange={pwdFormik.handleChange}
                onBlur={pwdFormik.handleBlur}
                value={pwdFormik.values.oldPassword} 
              />
              {pwdFormik.touched.oldPassword && pwdFormik.errors.oldPassword ? (
                <FieldError>{pwdFormik.errors.oldPassword}</FieldError>
              ) : null}
            </FormGroup>
            <FormGroup>
              <label>New Password</label>
              <input 
                id="newPassword"
                name="newPassword"
                type="password" 
                onChange={pwdFormik.handleChange}
                onBlur={pwdFormik.handleBlur}
                value={pwdFormik.values.newPassword} 
              />
              {pwdFormik.touched.newPassword && pwdFormik.errors.newPassword ? (
                <FieldError>{pwdFormik.errors.newPassword}</FieldError>
              ) : null}
            </FormGroup>
            <Button type="submit" disabled={pwdFormik.isSubmitting}>CHANGE PASSWORD</Button>
          </form>
        </Section>
      )}
    </PageContainer>
  );
}
