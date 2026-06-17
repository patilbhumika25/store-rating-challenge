import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { fetchApi } from '../api';
import { useToast } from '../context/ToastContext';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const { showToast } = useToast();

  const validateForm = () => {
    // 1. Name: Min 20, Max 60 characters
    if (name.length < 20 || name.length > 60) {
      showToast('Name must be between 20 and 60 characters long.', 'error');
      return false;
    }

    // 2. Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showToast('Please enter a valid email address.', 'error');
      return false;
    }

    // 3. Address: Max 400 characters
    if (address.length > 400) {
      showToast('Address cannot exceed 400 characters.', 'error');
      return false;
    }

    // 4. Password: 8-16 characters, 1 uppercase, 1 special character
    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/;
    if (!passwordRegex.test(password)) {
      showToast('Password must be 8-16 characters long, and include at least one uppercase letter and one special character.', 'error');
      return false;
    }

    // 5. Password matches confirm
    if (password !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return false;
    }

    return true;
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const res = await fetchApi('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, address, password })
      });

      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res.user));
      
      showToast('Registration successful!', 'success');
      navigate('/user/dashboard');
    } catch (error) {
      showToast(error.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="card-glass auth-card">
        <div className="auth-header">
          <div className="auth-logo">RateStore</div>
          <p className="auth-subtitle">Create a new customer account</p>
        </div>

        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label className="form-label">
              Full Name 
              <span style={{ fontSize: '0.75rem', color: name.length < 20 || name.length > 60 ? '#f87171' : '#34d399' }}>
                ({name.length}/60 - min 20)
              </span>
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Jonathan William Smithson"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="e.g. john@normaluser.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Address
              <span style={{ fontSize: '0.75rem', color: address.length > 400 ? '#f87171' : '#94a3b8' }}>
                ({address.length}/400)
              </span>
            </label>
            <textarea
              className="form-input form-textarea"
              placeholder="Enter your address..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password (8-16 chars, 1 Upper, 1 Special)</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
            style={{ marginTop: '1rem' }}
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        <p className="auth-subtitle" style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          Already have an account? <Link to="/login" style={{ fontWeight: 600 }}>Sign in here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
