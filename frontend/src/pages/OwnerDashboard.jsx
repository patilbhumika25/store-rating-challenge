import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api';
import { useToast } from '../context/ToastContext';
import RatingStars from '../components/RatingStars';
import { Star, MessageSquare, ArrowUpDown, Lock, FileText } from 'lucide-react';

const OwnerDashboard = () => {
  const { showToast } = useToast();
  
  // Tab: 'reviews' or 'password'
  const [activeTab, setActiveTab] = useState('reviews');

  // Owner dashboard data
  const [dashboardData, setDashboardData] = useState(null);
  const [hasStore, setHasStore] = useState(true);
  const [loading, setLoading] = useState(true);

  // Sorting
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  // Password update form
  const [passwordForm, setPasswordForm] = useState({
    password: '', confirmPassword: ''
  });
  const [passwordLoading, setPasswordLoading] = useState(false);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        sortBy,
        sortOrder
      }).toString();

      const res = await fetchApi(`/owner/my-store?${queryParams}`);
      if (res.success) {
        setHasStore(res.hasStore);
        setDashboardData(res.data);
      }
    } catch (err) {
      showToast('Failed to load store dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [sortBy, sortOrder]);

  const handleSort = (field) => {
    const direction = sortBy === field && sortOrder === 'asc' ? 'desc' : 'asc';
    setSortBy(field);
    setSortOrder(direction);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    // Password validation: 8-16 characters, 1 uppercase, 1 special character
    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/;
    if (!passwordRegex.test(passwordForm.password)) {
      showToast('Password must be 8-16 characters long, and include at least one uppercase letter and one special character.', 'error');
      return;
    }

    if (passwordForm.password !== passwordForm.confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }

    setPasswordLoading(true);

    try {
      await fetchApi('/auth/password', {
        method: 'PUT',
        body: JSON.stringify({ password: passwordForm.password })
      });
      showToast('Password updated successfully!', 'success');
      setPasswordForm({ password: '', confirmPassword: '' });
      setActiveTab('reviews');
    } catch (err) {
      showToast(err.message || 'Failed to update password', 'error');
    } finally {
      setPasswordLoading(false);
    }
  };

  if (loading && !dashboardData) {
    return (
      <div className="main-content" style={{ display: 'flex', justifyContent: 'center', padding: '5rem 0' }}>
        <h3>Loading dashboard...</h3>
      </div>
    );
  }

  if (!hasStore) {
    return (
      <div className="main-content">
        <div className="card-glass" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <ShieldAlert size={48} style={{ color: 'var(--warning)', marginBottom: '1.5rem' }} />
          <h2>No Associated Store</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', maxWidth: '500px', margin: '0.5rem auto' }}>
            There is currently no store linked to this owner account. Please ask an administrator to register your store and link it to this profile.
          </p>
        </div>
      </div>
    );
  }

  const { store, averageRating, totalRatings, ratings } = dashboardData || {
    store: { name: '', email: '', address: '' },
    averageRating: 0,
    totalRatings: 0,
    ratings: []
  };

  return (
    <div className="main-content">
      {/* Header */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h2>{store.name} Dashboard</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.25rem' }}>
          Welcome back! Review user submissions and manage your store performance metrics
        </p>
      </div>

      {/* Stats Section */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ color: '#fbbf24', background: 'rgba(251, 191, 36, 0.15)' }}>
            <Star size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{averageRating}/5</span>
            <span className="stat-label">Average Store Rating</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ color: '#8b5cf6', background: 'rgba(139, 92, 246, 0.15)' }}>
            <MessageSquare size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{totalRatings}</span>
            <span className="stat-label">Total Submissions</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper">
            <FileText size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value" style={{ fontSize: '1rem', fontWeight: 600 }}>{store.email}</span>
            <span className="stat-label">Store Email</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-header">
        <button 
          className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
          onClick={() => setActiveTab('reviews')}
        >
          Customer Ratings
        </button>
        <button 
          className={`tab-btn ${activeTab === 'password' ? 'active' : ''}`}
          onClick={() => setActiveTab('password')}
        >
          Update Password
        </button>
      </div>

      {/* Content */}
      {activeTab === 'reviews' ? (
        <div className="card-glass">
          <div className="table-container">
            {ratings.length === 0 ? (
              <div className="empty-state">
                <Star className="empty-state-icon" size={40} />
                <p>No customer reviews submitted yet.</p>
              </div>
            ) : (
              <table className="table-premium">
                <thead>
                  <tr>
                    <th className="sortable" onClick={() => handleSort('name')}>
                      Reviewer Name <ArrowUpDown size={14} style={{ marginLeft: '0.25rem' }} />
                    </th>
                    <th className="sortable" onClick={() => handleSort('email')}>
                      Email Address <ArrowUpDown size={14} style={{ marginLeft: '0.25rem' }} />
                    </th>
                    <th className="sortable" onClick={() => handleSort('rating')}>
                      Rating Given <ArrowUpDown size={14} style={{ marginLeft: '0.25rem' }} />
                    </th>
                    <th className="sortable" onClick={() => handleSort('date')}>
                      Review Date <ArrowUpDown size={14} style={{ marginLeft: '0.25rem' }} />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ratings.map(r => (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>{r.user.name}</td>
                      <td>{r.user.email}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <RatingStars rating={r.rating} size={14} />
                          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>({r.rating})</span>
                        </div>
                      </td>
                      <td>{new Date(r.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric', month: 'long', day: 'numeric'
                      })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : (
        /* Password tab */
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div className="card-glass" style={{ width: '100%', maxWidth: '500px' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <Lock size={30} style={{ color: 'var(--primary)', marginBottom: '0.5rem' }} />
              <h3>Update Owner Password</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                Create a new secure password for your owner account
              </p>
            </div>

            <form onSubmit={handlePasswordSubmit}>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="8-16 chars, 1 uppercase, 1 special"
                  value={passwordForm.password}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, password: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={passwordLoading}
                style={{ marginTop: '1rem' }}
              >
                {passwordLoading ? 'Updating Password...' : 'Save New Password'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;
