import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useDispatch, useSelector } from 'react-redux';
import { loginSuccess, logout } from './store/authSlice';
import api from './utils/api';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Leaves from './pages/Leaves';
import ManageEmployees from './pages/ManageEmployees';
import Landing from './pages/Landing';
import MyTeam from './pages/MyTeam';
import Profile from './pages/Profile';
import './App.css';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  const dispatch = useDispatch();
  const token = useSelector(state => state.auth.token);
  const user = useSelector(state => state.auth.user);

  useEffect(() => {
    if (token && user?.id) {
      api.get(`/auth/users/${user.id}`)
        .then(res => dispatch(loginSuccess({ token, user: res.data })))
        .catch(err => {
          if(err.response?.status === 401) dispatch(logout());
        });
    }
  }, []);

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} theme="dark" />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/leaves" element={<Leaves />} />
          <Route path="/manage-employees" element={<ManageEmployees />} />
          <Route path="/my-team" element={<MyTeam />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
