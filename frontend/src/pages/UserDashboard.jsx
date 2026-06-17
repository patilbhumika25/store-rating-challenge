import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api';
import { useToast } from '../context/ToastContext';
import RatingStars from '../components/RatingStars';
import { Search, ShieldAlert, Star, Lock, Store, ArrowUpDown, X } from 'lucide-react';

const UserDashboard = () => {
  const { showToast } = useToast();
  
  // Tab: 'stores' or 'password'
  const [activeTab, setActiveTab] = useState('stores');

  // Stores data
  const [stores, setStores] = useState([]);
  const [searchName, setSearchName] = useState('');
  const [searchAddress, setSearchAddress] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  // Password update form state
  const [passwordForm, setPasswordForm] = useState({
    password: '', confirmPassword: ''
  });
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Rating Modal state
  const [activeRatingStore, setActiveRatingStore] = useState(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingLoading, setRatingLoading] = useState(false);

  const loadStores = async () => {
    try {
      const queryParams = new URLSearchParams({
        name: searchName,
        address: searchAddress,
        sortBy,
        sortOrder
      }).toString();

      const res = await fetchApi(`/stores?${queryParams}`);
      if (res.success) {
        setStores(res.data);
      }
    } catch (err) {
      showToast('Failed to load stores list', 'error');
    }
  };

  useEffect(() => {
    loadStores();
  }, [searchName, searchAddress, sortBy, sortOrder]);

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
      setActiveTab('stores');
    } catch (err) {
      showToast(err.message || 'Failed to update password', 'error');
    } finally {
      setPasswordLoading(false);
    }
  };

  const openRatingModal = (store) => {
    setActiveRatingStore(store);
    setRatingValue(store.userRating || 5); // Default to existing rating or 5 stars
  };

  const handleRateSubmit = async (e) => {
    e.preventDefault();
    if (!activeRatingStore) return;

    setRatingLoading(true);

    try {
      await fetchApi(`/stores/${activeRatingStore.id}/rate`, {
        method: 'POST',
        body: JSON.stringify({ rating: ratingValue })
      });
      showToast('Rating submitted successfully!', 'success');
      setActiveRatingStore(null);
      loadStores();
    } catch (err) {
      showToast(err.message || 'Failed to submit rating', 'error');
    } finally {
      setRatingLoading(false);
    }
  };

  return (
    <div className="main-content">
      {/* Dashboard Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h2>Store Ratings</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.25rem' }}>
            Browse registered stores, submit ratings, and share feedback
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-header">
        <button 
          className={`tab-btn ${activeTab === 'stores' ? 'active' : ''}`}
          onClick={() => setActiveTab('stores')}
        >
          Stores Directory
        </button>
        <button 
          className={`tab-btn ${activeTab === 'password' ? 'active' : ''}`}
          onClick={() => setActiveTab('password')}
        >
          Update Password
        </button>
      </div>

      {/* Content Area */}
      {activeTab === 'stores' ? (
        <div>
          {/* Filtering Bar */}
          <div className="filter-toolbar" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '200px' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Search by store name..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '200px' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Search by address..."
                value={searchAddress}
                onChange={(e) => setSearchAddress(e.target.value)}
              />
            </div>
            
            {/* Sorting Toggles */}
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button 
                className={`btn btn-secondary btn-small ${sortBy === 'name' ? 'btn-primary' : ''}`}
                onClick={() => handleSort('name')}
              >
                Sort Name {sortBy === 'name' && (sortOrder === 'asc' ? '▲' : '▼')}
              </button>
              <button 
                className={`btn btn-secondary btn-small ${sortBy === 'address' ? 'btn-primary' : ''}`}
                onClick={() => handleSort('address')}
              >
                Sort Address {sortBy === 'address' && (sortOrder === 'asc' ? '▲' : '▼')}
              </button>
              <button 
                className={`btn btn-secondary btn-small ${sortBy === 'averageRating' ? 'btn-primary' : ''}`}
                onClick={() => handleSort('averageRating')}
              >
                Sort Rating {sortBy === 'averageRating' && (sortOrder === 'asc' ? '▲' : '▼')}
              </button>
            </div>
          </div>

          {/* Stores Grid */}
          {stores.length === 0 ? (
            <div className="card-glass empty-state">
              <Store className="empty-state-icon" size={48} />
              <p>No stores match your search query.</p>
            </div>
          ) : (
            <div className="stores-grid">
              {stores.map((store) => (
                <div key={store.id} className="card-glass store-card">
                  <div className="store-card-header">
                    <h3 className="store-title">{store.name}</h3>
                    <p className="store-address">{store.address}</p>
                  </div>
                  
                  <div className="store-divider"></div>

                  <div className="store-meta-row">
                    <span className="store-rating-label">Overall Average Rating</span>
                    <span className="store-rating-value">
                      <RatingStars rating={Math.round(store.averageRating)} size={14} />
                      <span>({store.averageRating.toFixed(1)})</span>
                    </span>
                  </div>

                  <div className="store-meta-row">
                    <span className="store-rating-label">Your Rating</span>
                    <span className="store-rating-value">
                      {store.userRating ? (
                        <>
                          <RatingStars rating={store.userRating} size={14} />
                          <span>({store.userRating})</span>
                        </>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontStyle: 'italic' }}>Not Rated Yet</span>
                      )}
                    </span>
                  </div>

                  <div className="store-actions">
                    {store.userRating ? (
                      <button 
                        className="btn btn-secondary btn-small"
                        onClick={() => openRatingModal(store)}
                      >
                        Modify My Rating
                      </button>
                    ) : (
                      <button 
                        className="btn btn-primary btn-small"
                        onClick={() => openRatingModal(store)}
                      >
                        Submit Rating
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Password Form */
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div className="card-glass" style={{ width: '100%', maxWidth: '500px' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <Lock size={30} style={{ color: 'var(--primary)', marginBottom: '0.5rem' }} />
              <h3>Update Security Password</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                Create a new secure password for your account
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

      {/* --- RATING INPUT MODAL --- */}
      {activeRatingStore && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">
                {activeRatingStore.userRating ? 'Modify Rating' : 'Submit Rating'}
              </h3>
              <button className="modal-close" onClick={() => setActiveRatingStore(null)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleRateSubmit}>
              <div className="modal-body" style={{ textAlign: 'center' }}>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                  Please rate <strong>{activeRatingStore.name}</strong>
                </p>
                
                {/* Large Interactive Star Selection */}
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
                  <RatingStars 
                    rating={ratingValue} 
                    onRatingChange={setRatingValue} 
                    interactive={true} 
                    size={36} 
                  />
                </div>
                
                <span style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fbbf24' }}>
                  {ratingValue} / 5 Stars
                </span>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setActiveRatingStore(null)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={ratingLoading}
                >
                  {ratingLoading ? 'Submitting...' : 'Submit Rating'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
