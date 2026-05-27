import React, { useState, useEffect } from 'react';
import './App.css';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  // --- APPLICATION STATES ---
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Filtering, Searching & Sorting States
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Modal States
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('create'); // 'create' or 'edit'
  const [editingId, setEditingId] = useState(null);

  // Form States
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'Work',
    status: 'Draft',
    priority: 'Medium',
    tags: ''
  });

  // Custom Toast States
  const [toasts, setToasts] = useState([]);

  // --- COMPONENT DID MOUNT & TRIGGER FETCH ---
  useEffect(() => {
    fetchDocuments();
  }, [search, categoryFilter, statusFilter, sortBy]);

  // --- DYNAMIC COUNTERS (STATS) ---
  const stats = {
    total: documents.length,
    published: documents.filter(d => d.status === 'Published').length,
    drafts: documents.filter(d => d.status === 'Draft').length,
    archived: documents.filter(d => d.status === 'Archived').length
  };

  // --- TOAST MANAGER ---
  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  // ==========================================
  // API CALLS (MERN INTEGRATION)
  // ==========================================

  // 🔍 READ: Fetch all documents (with optional filter parameters)
  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        search,
        category: categoryFilter,
        status: statusFilter,
        sortBy
      });

      const response = await fetch(`${API_BASE_URL}/documents?${queryParams}`);
      const result = await response.json();

      if (result.success) {
        setDocuments(result.data);
        setError('');
      } else {
        setError(result.message || 'Failed to fetch documents');
      }
    } catch (err) {
      console.error(err);
      setError('Could not connect to backend server. Make sure server is running on Port 5000!');
    } finally {
      setLoading(false);
    }
  };

  // 🚀 CREATE / UPDATE: Submit document data
  const handleFormSubmit = async (e) => {
    e.preventDefault();

    // Prepare tags: convert comma-separated string to clean array
    const cleanTags = formData.tags
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    const payload = {
      ...formData,
      tags: cleanTags
    };

    try {
      let response;
      if (modalType === 'create') {
        // --- CREATE (POST) OPERATION ---
        response = await fetch(`${API_BASE_URL}/documents`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        // --- UPDATE (PUT) OPERATION ---
        response = await fetch(`${API_BASE_URL}/documents/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      const result = await response.json();

      if (result.success) {
        showToast(
          modalType === 'create' 
            ? '✨ Document created successfully!' 
            : '✏️ Document updated successfully!'
        );
        setShowModal(false);
        resetForm();
        fetchDocuments(); // Refresh list
      } else {
        // Server side validation failure
        if (result.errors) {
          showToast(`❌ Error: ${result.errors.join(', ')}`, 'danger');
        } else {
          showToast(`❌ Error: ${result.message}`, 'danger');
        }
      }
    } catch (err) {
      showToast('❌ Server request failed. Please check connection.', 'danger');
    }
  };

  // 🗑️ DELETE: Remove a document by ID
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;

    try {
      // --- DELETE (DELETE) OPERATION ---
      const response = await fetch(`${API_BASE_URL}/documents/${id}`, {
        method: 'DELETE'
      });
      const result = await response.json();

      if (result.success) {
        showToast('🗑️ Document deleted successfully!');
        fetchDocuments(); // Refresh list
      } else {
        showToast(`❌ Error: ${result.message}`, 'danger');
      }
    } catch (err) {
      showToast('❌ Server request failed. Please check connection.', 'danger');
    }
  };

  // ==========================================
  // HELPERS & MODAL HANDLERS
  // ==========================================

  const openCreateModal = () => {
    setModalType('create');
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (doc) => {
    setModalType('edit');
    setEditingId(doc._id);
    setFormData({
      title: doc.title,
      content: doc.content,
      category: doc.category,
      status: doc.status,
      priority: doc.priority || 'Medium',
      tags: doc.tags ? doc.tags.join(', ') : ''
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      category: 'Work',
      status: 'Draft',
      priority: 'Medium',
      tags: ''
    });
    setEditingId(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="app-container">
      {/* 1. APP HEADER */}
      <header className="app-header">
        <div className="brand-section">
          <h1>
            <span className="brand-logo">S</span>
            Synapse Docs
          </h1>
          <p>Mongoose CRUD Operations Dashboard Assessment</p>
        </div>
        <button className="btn-primary" onClick={openCreateModal}>
          <span>➕</span> Create Document
        </button>
      </header>

      {/* 2. STATS PANEL */}
      <section className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Documents</span>
          <span className="stat-value primary">{stats.total}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Published</span>
          <span className="stat-value success">{stats.published}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Drafts</span>
          <span className="stat-value warning">{stats.drafts}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Archived</span>
          <span className="stat-value danger">{stats.archived}</span>
        </div>
      </section>

      {/* 3. FILTER / SEARCH CONTROLS */}
      <section className="controls-panel">
        <div className="search-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="Search documents by title or content..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="filters-wrapper">
          <select
            className="filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Work">Work</option>
            <option value="Personal">Personal</option>
            <option value="Ideas">Ideas</option>
            <option value="Research">Research</option>
            <option value="Templates">Templates</option>
          </select>

          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Published">Published</option>
            <option value="Archived">Archived</option>
          </select>

          <select
            className="filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="updated">Recently Updated</option>
            <option value="alphabetical">Alphabetical</option>
          </select>
        </div>
      </section>

      {/* 4. MAIN INTERFACE OR LOADERS */}
      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          padding: '1rem',
          borderRadius: '12px',
          color: '#F87171',
          marginBottom: '2rem',
          textAlign: 'center'
        }}>
          ⚠️ {error}
        </div>
      )}

      {loading ? (
        <div className="loading-wrapper">
          <div className="spinner"></div>
        </div>
      ) : documents.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📂</div>
          <h3>No documents found</h3>
          <p>Try creating a new document or adjusting your search filters.</p>
        </div>
      ) : (
        <section className="docs-grid">
          {documents.map((doc) => (
            <article className="doc-card" key={doc._id}>
              <div>
                <div className="doc-card-header">
                  <span className={`doc-category-badge ${doc.category.toLowerCase()}`}>
                    {doc.category}
                  </span>
                  <span className={`doc-priority-indicator priority-${doc.priority.toLowerCase()}`}>
                    <span className="doc-priority-dot"></span>
                    {doc.priority}
                  </span>
                </div>
                <h2 className="doc-title">{doc.title}</h2>
                <p className="doc-content-preview">{doc.content}</p>
                {doc.tags && doc.tags.length > 0 && (
                  <div className="doc-tags">
                    {doc.tags.map((tag, idx) => (
                      <span className="tag-badge" key={idx}>#{tag}</span>
                    ))}
                  </div>
                )}
              </div>

              <div className="doc-card-footer">
                <div className={`doc-status-wrapper status-${doc.status.toLowerCase()}`}>
                  <span className="status-dot"></span>
                  {doc.status}
                </div>
                <div className="doc-actions">
                  <button
                    className="btn-icon edit"
                    title="Edit Document"
                    onClick={() => openEditModal(doc)}
                  >
                    ✏️
                  </button>
                  <button
                    className="btn-icon delete"
                    title="Delete Document"
                    onClick={() => handleDelete(doc._id)}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* 5. POPUP DIALOG MODAL */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">
                {modalType === 'create' ? '➕ Create New Document' : '✏️ Edit Document'}
              </h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                &times;
              </button>
            </div>
            
            <form onSubmit={handleFormSubmit}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input
                  type="text"
                  name="title"
                  className="form-input"
                  placeholder="Enter document title (e.g. Project Specs)"
                  required
                  value={formData.title}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Content</label>
                <textarea
                  name="content"
                  className="form-textarea"
                  placeholder="Write the document content here..."
                  required
                  value={formData.content}
                  onChange={handleInputChange}
                ></textarea>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    name="category"
                    className="form-select"
                    value={formData.category}
                    onChange={handleInputChange}
                  >
                    <option value="Work">Work</option>
                    <option value="Personal">Personal</option>
                    <option value="Ideas">Ideas</option>
                    <option value="Research">Research</option>
                    <option value="Templates">Templates</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select
                    name="priority"
                    className="form-select"
                    value={formData.priority}
                    onChange={handleInputChange}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    name="status"
                    className="form-select"
                    value={formData.status}
                    onChange={handleInputChange}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Tags (comma separated)</label>
                  <input
                    type="text"
                    name="tags"
                    className="form-input"
                    placeholder="e.g. database, plan, test"
                    value={formData.tags}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {modalType === 'create' ? 'Create' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. TOAST NOTIFICATION CONTAINER */}
      <div className="toast-container">
        {toasts.map(toast => (
          <div className={`toast ${toast.type}`} key={toast.id}>
            <span>{toast.type === 'success' ? '✅' : '❌'}</span>
            <div>{toast.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
