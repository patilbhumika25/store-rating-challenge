import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api';
import { useToast } from '../context/ToastContext';
import RatingStars from '../components/RatingStars';
import { 
  Users, Store, Star, Plus, Shield, MapPin, 
  Mail, Key, UserCheck, Trash, Eye, X, ArrowUpDown, Search
} from 'lucide-react';

const AdminDashboard = () => {
  const { showToast } = useToast();
  
  // Stats
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  
  // Active Tab: 'users' or 'stores'
  const [activeTab, setActiveTab] = useState('stores');
  
  // Data lists
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [availableOwners, setAvailableOwners] = useState([]);

  // Modals & Panels
  const [showAddUser, setShowAddUser] = useState(false);
  const [showAddStore, setShowAddStore] = useState(false);
  const [selectedUserDetail, setSelectedUserDetail] = useState(null);

  // User Form State
  const [userForm, setUserForm] = useState({
    name: '', email: '', password: '', address: '', role: 'user'
  });

  // Store Form State
  const [storeForm, setStoreForm] = useState({
    name: '', email: '', address: '', ownerId: ''
  });

  // Filters State
  const [userFilters, setUserFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [storeFilters, setStoreFilters] = useState({ name: '', email: '', address: '' });

  // Sorting State
  const [userSort, setUserSort] = useState({ field: 'createdAt', direction: 'desc' });
  const [storeSort, setStoreSort] = useState({ field: 'name', direction: 'asc' });

  // Load Admin Stats
  const loadStats = async () => {
    try {
      const res = await fetchApi('/admin/stats');
      if (res.success) setStats(res.data);
    } catch (e) {
      showToast('Failed to load dashboard stats', 'error');
    }
  };

  // Load Users List
  const loadUsers = async () => {
    try {
      const queryParams = new URLSearchParams({
        ...userFilters,
        sortBy: userSort.field,
        sortOrder: userSort.direction
      }).toString();
      
      const res = await fetchApi(`/admin/users?${queryParams}`);
      if (res.success) setUsers(res.data);
    } catch (e) {
      showToast('Failed to load users list', 'error');
    }
  };

  // Load Stores List
  const loadStores = async () => {
    try {
      const queryParams = new URLSearchParams({
        ...storeFilters,
        sortBy: storeSort.field,
        sortOrder: storeSort.direction
      }).toString();
      
      const res = await fetchApi(`/admin/stores?${queryParams}`);
      if (res.success) setStores(res.data);
    } catch (e) {
      showToast('Failed to load stores list', 'error');
    }
  };

  // Load Available Owners (for store creation dropdown)
  const loadAvailableOwners = async () => {
    try {
      const res = await fetchApi('/admin/available-owners');
      if (res.success) setAvailableOwners(res.data);
    } catch (e) {
      console.error('Error loading available owners:', e);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  useEffect(() => {
    loadUsers();
  }, [userFilters, userSort]);

  useEffect(() => {
    loadStores();
  }, [storeFilters, storeSort]);

  useEffect(() => {
    if (showAddStore) {
      loadAvailableOwners();
    }
  }, [showAddStore]);

  // Handle User Sorting Change
  const handleUserSort = (field) => {
    const direction = userSort.field === field && userSort.direction === 'asc' ? 'desc' : 'asc';
    setUserSort({ field, direction });
  };

  // Handle Store Sorting Change
  const handleStoreSort = (field) => {
    const direction = storeSort.field === field && storeSort.direction === 'asc' ? 'desc' : 'asc';
    setStoreSort({ field, direction });
  };

  // Handle Add User Form Submission
  const handleAddUserSubmit = async (e) => {
    e.preventDefault();

    // Form Validations
    if (userForm.name.length < 20 || userForm.name.length > 60) {
      showToast('Name must be between 20 and 60 characters.', 'error');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userForm.email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    if (userForm.address.length > 400) {
      showToast('Address cannot exceed 400 characters.', 'error');
      return;
    }
    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/;
    if (!passwordRegex.test(userForm.password)) {
      showToast('Password must be 8-16 characters and contain at least one uppercase letter and one special character.', 'error');
      return;
    }

    try {
      await fetchApi('/admin/users', {
        method: 'POST',
        body: JSON.stringify(userForm)
      });
      showToast('User created successfully!', 'success');
      setShowAddUser(false);
      setUserForm({ name: '', email: '', password: '', address: '', role: 'user' });
      loadUsers();
      loadStats();
    } catch (err) {
      showToast(err.message || 'Failed to create user', 'error');
    }
  };

  // Handle Add Store Form Submission
  const handleAddStoreSubmit = async (e) => {
    e.preventDefault();

    // Form Validations
    if (storeForm.name.length < 20 || storeForm.name.length > 60) {
      showToast('Store Name must be between 20 and 60 characters.', 'error');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(storeForm.email)) {
      showToast('Please enter a valid store email.', 'error');
      return;
    }
    if (storeForm.address.length > 400) {
      showToast('Store Address cannot exceed 400 characters.', 'error');
      return;
    }

    try {
      await fetchApi('/admin/stores', {
        method: 'POST',
        body: JSON.stringify({
          ...storeForm,
          ownerId: storeForm.ownerId ? parseInt(storeForm.ownerId, 10) : null
        })
      });
      showToast('Store created successfully!', 'success');
      setShowAddStore(false);
      setStoreForm({ name: '', email: '', address: '', ownerId: '' });
      loadStores();
      loadStats();
    } catch (err) {
      showToast(err.message || 'Failed to create store', 'error');
    }
  };

  return (
    <div className="main-content">
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2>System Administration</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.25rem' }}>
            Manage stores, users, and view platform metrics
          </p>
        </div>
        
        {/* Quick Actions */}
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary btn-small" onClick={() => setShowAddUser(true)}>
            <Plus size={16} style={{ marginRight: '0.4rem' }} />
            Add User
          </button>
          <button className="btn btn-primary btn-small" onClick={() => setShowAddStore(true)}>
            <Plus size={16} style={{ marginRight: '0.4rem' }} />
            Add Store
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon-wrapper">
            <Users size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.totalUsers}</span>
            <span className="stat-label">Total Users</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ color: '#06b6d4', background: 'rgba(6, 182, 212, 0.15)' }}>
            <Store size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.totalStores}</span>
            <span className="stat-label">Total Stores</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ color: '#fbbf24', background: 'rgba(251, 191, 36, 0.15)' }}>
            <Star size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.totalRatings}</span>
            <span className="stat-label">Submitted Ratings</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-header">
        <button 
          className={`tab-btn ${activeTab === 'stores' ? 'active' : ''}`}
          onClick={() => setActiveTab('stores')}
        >
          Stores ({stores.length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Users ({users.length})
        </button>
      </div>

      {/* Content Area */}
      {activeTab === 'stores' ? (
        <div className="card-glass">
          {/* Filters Toolbar */}
          <div className="filter-toolbar">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <input
                type="text"
                className="form-input"
                placeholder="Filter by Store Name..."
                value={storeFilters.name}
                onChange={(e) => setStoreFilters(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <input
                type="text"
                className="form-input"
                placeholder="Filter by Email..."
                value={storeFilters.email}
                onChange={(e) => setStoreFilters(prev => ({ ...prev, email: e.target.value }))}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <input
                type="text"
                className="form-input"
                placeholder="Filter by Address..."
                value={storeFilters.address}
                onChange={(e) => setStoreFilters(prev => ({ ...prev, address: e.target.value }))}
              />
            </div>
          </div>

          {/* Stores Table */}
          <div className="table-container">
            {stores.length === 0 ? (
              <div className="empty-state">
                <Store className="empty-state-icon" size={40} />
                <p>No registered stores found matching filters.</p>
              </div>
            ) : (
              <table className="table-premium">
                <thead>
                  <tr>
                    <th className="sortable" onClick={() => handleStoreSort('name')}>
                      Store Name <ArrowUpDown size={14} style={{ marginLeft: '0.25rem' }} />
                    </th>
                    <th className="sortable" onClick={() => handleStoreSort('email')}>
                      Email <ArrowUpDown size={14} style={{ marginLeft: '0.25rem' }} />
                    </th>
                    <th className="sortable" onClick={() => handleStoreSort('address')}>
                      Address <ArrowUpDown size={14} style={{ marginLeft: '0.25rem' }} />
                    </th>
                    <th>Average Rating</th>
                    <th>Owner</th>
                  </tr>
                </thead>
                <tbody>
                  {stores.map(store => (
                    <tr key={store.id}>
                      <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>{store.name}</td>
                      <td>{store.email}</td>
                      <td>{store.address}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <RatingStars rating={Math.round(store.averageRating)} size={14} />
                          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>({store.averageRating})</span>
                        </div>
                      </td>
                      <td>{store.owner ? store.owner.name : <span style={{ color: 'var(--text-muted)' }}>No Owner</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : (
        <div className="card-glass">
          {/* Filters Toolbar */}
          <div className="filter-toolbar">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <input
                type="text"
                className="form-input"
                placeholder="Filter by Name..."
                value={userFilters.name}
                onChange={(e) => setUserFilters(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <input
                type="text"
                className="form-input"
                placeholder="Filter by Email..."
                value={userFilters.email}
                onChange={(e) => setUserFilters(prev => ({ ...prev, email: e.target.value }))}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <input
                type="text"
                className="form-input"
                placeholder="Filter by Address..."
                value={userFilters.address}
                onChange={(e) => setUserFilters(prev => ({ ...prev, address: e.target.value }))}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <select
                className="form-input form-select"
                value={userFilters.role}
                onChange={(e) => setUserFilters(prev => ({ ...prev, role: e.target.value }))}
              >
                <option value="">All Roles</option>
                <option value="admin">System Administrator</option>
                <option value="user">Normal User</option>
                <option value="owner">Store Owner</option>
              </select>
            </div>
          </div>

          {/* Users Table */}
          <div className="table-container">
            {users.length === 0 ? (
              <div className="empty-state">
                <Users className="empty-state-icon" size={40} />
                <p>No registered users found matching filters.</p>
              </div>
            ) : (
              <table className="table-premium">
                <thead>
                  <tr>
                    <th className="sortable" onClick={() => handleUserSort('name')}>
                      Name <ArrowUpDown size={14} style={{ marginLeft: '0.25rem' }} />
                    </th>
                    <th className="sortable" onClick={() => handleUserSort('email')}>
                      Email <ArrowUpDown size={14} style={{ marginLeft: '0.25rem' }} />
                    </th>
                    <th className="sortable" onClick={() => handleUserSort('address')}>
                      Address <ArrowUpDown size={14} style={{ marginLeft: '0.25rem' }} />
                    </th>
                    <th className="sortable" onClick={() => handleUserSort('role')}>
                      Role <ArrowUpDown size={14} style={{ marginLeft: '0.25rem' }} />
                    </th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id}>
                      <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>{user.name}</td>
                      <td>{user.email}</td>
                      <td>{user.address}</td>
                      <td>
                        <span className={`badge ${user.role === 'admin' ? 'badge-admin' : user.role === 'owner' ? 'badge-owner' : 'badge-user'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td>
                        <button 
                          className="btn btn-secondary btn-small"
                          onClick={() => setSelectedUserDetail(user)}
                          style={{ padding: '0.35rem 0.75rem' }}
                        >
                          <Eye size={14} style={{ marginRight: '0.25rem' }} />
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* --- ADD USER MODAL --- */}
      {showAddUser && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Add New User</h3>
              <button className="modal-close" onClick={() => setShowAddUser(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddUserSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">
                    Full Name 
                    <span style={{ fontSize: '0.75rem', color: userForm.name.length < 20 || userForm.name.length > 60 ? '#f87171' : '#34d399' }}>
                      ({userForm.name.length}/60 - min 20)
                    </span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter full name"
                    value={userForm.name}
                    onChange={(e) => setUserForm(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="e.g. user@domain.com"
                    value={userForm.email}
                    onChange={(e) => setUserForm(prev => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-input"
                    placeholder="8-16 chars, 1 uppercase, 1 special"
                    value={userForm.password}
                    onChange={(e) => setUserForm(prev => ({ ...prev, password: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Address
                    <span style={{ fontSize: '0.75rem', color: userForm.address.length > 400 ? '#f87171' : '#94a3b8' }}>
                      ({userForm.address.length}/400)
                    </span>
                  </label>
                  <textarea
                    className="form-input form-textarea"
                    placeholder="Enter full address"
                    value={userForm.address}
                    onChange={(e) => setUserForm(prev => ({ ...prev, address: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select
                    className="form-input form-select"
                    value={userForm.role}
                    onChange={(e) => setUserForm(prev => ({ ...prev, role: e.target.value }))}
                  >
                    <option value="user">Normal User</option>
                    <option value="owner">Store Owner</option>
                    <option value="admin">System Administrator</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddUser(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- ADD STORE MODAL --- */}
      {showAddStore && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Add New Store</h3>
              <button className="modal-close" onClick={() => setShowAddStore(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddStoreSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">
                    Store Name
                    <span style={{ fontSize: '0.75rem', color: storeForm.name.length < 20 || storeForm.name.length > 60 ? '#f87171' : '#34d399' }}>
                      ({storeForm.name.length}/60 - min 20)
                    </span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter store name"
                    value={storeForm.name}
                    onChange={(e) => setStoreForm(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Store Email</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="e.g. coffee@store.com"
                    value={storeForm.email}
                    onChange={(e) => setStoreForm(prev => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Store Address
                    <span style={{ fontSize: '0.75rem', color: storeForm.address.length > 400 ? '#f87171' : '#94a3b8' }}>
                      ({storeForm.address.length}/400)
                    </span>
                  </label>
                  <textarea
                    className="form-input form-textarea"
                    placeholder="Enter store address"
                    value={storeForm.address}
                    onChange={(e) => setStoreForm(prev => ({ ...prev, address: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Associate Owner (Optional)</label>
                  <select
                    className="form-input form-select"
                    value={storeForm.ownerId}
                    onChange={(e) => setStoreForm(prev => ({ ...prev, ownerId: e.target.value }))}
                  >
                    <option value="">No Owner assigned</option>
                    {availableOwners.map(owner => (
                      <option key={owner.id} value={owner.id}>
                        {owner.name} ({owner.email})
                      </option>
                    ))}
                  </select>
                  {availableOwners.length === 0 && (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      No available owner accounts without a store. Create a Store Owner user account first.
                    </span>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddStore(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Store
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- USER DETAIL MODAL --- */}
      {selectedUserDetail && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">User Account Details</h3>
              <button className="modal-close" onClick={() => setSelectedUserDetail(null)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="detail-item">
                <p className="detail-label">Full Name</p>
                <p className="detail-value detail-value-strong">{selectedUserDetail.name}</p>
              </div>
              <div className="detail-item">
                <p className="detail-label">Email Address</p>
                <p className="detail-value">{selectedUserDetail.email}</p>
              </div>
              <div className="detail-item">
                <p className="detail-label">Role</p>
                <p className="detail-value" style={{ textTransform: 'capitalize' }}>{selectedUserDetail.role}</p>
              </div>
              <div className="detail-item">
                <p className="detail-label">Address</p>
                <p className="detail-value">{selectedUserDetail.address}</p>
              </div>

              {/* Show rating if user is a Store Owner */}
              {selectedUserDetail.role === 'owner' && (
                <div className="detail-item" style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-glass)' }}>
                  <p className="detail-label">Owned Store Rating</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                    <RatingStars rating={Math.round(selectedUserDetail.storeRating || 0)} size={18} />
                    <span style={{ fontWeight: 600 }}>({selectedUserDetail.storeRating || 0}/5)</span>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                    Store name: {selectedUserDetail.ownedStore ? selectedUserDetail.ownedStore.name : 'No store assigned yet'}
                  </p>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setSelectedUserDetail(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
