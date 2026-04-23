import React, { useState, useEffect } from 'react';
import api from '../services/api';
import ItemCard from '../components/ItemCard';
import { Search, Plus, X } from 'lucide-react';

const Dashboard = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchName, setSearchName] = useState('');
  const [searchCategory, setSearchCategory] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentItemId, setCurrentItemId] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    itemName: '',
    description: '',
    type: 'Lost',
    location: '',
    contactInfo: ''
  });

  const fetchItems = async () => {
    try {
      setLoading(true);
      const res = await api.get('/items');
      setItems(res.data);
    } catch (error) {
      console.error('Error fetching items:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await api.get(`/items/search?name=${searchName}&category=${searchCategory}`);
      setItems(res.data);
    } catch (error) {
      console.error('Error searching items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await api.delete(`/items/${id}`);
        setItems(items.filter(item => item._id !== id));
      } catch (error) {
        console.error('Error deleting item:', error);
        alert('Failed to delete item. You can only delete your own items.');
      }
    }
  };

  const openAddModal = () => {
    setIsEditing(false);
    setFormData({ itemName: '', description: '', type: 'Lost', location: '', contactInfo: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setIsEditing(true);
    setCurrentItemId(item._id);
    setFormData({
      itemName: item.itemName,
      description: item.description,
      type: item.type,
      location: item.location,
      contactInfo: item.contactInfo
    });
    setIsModalOpen(true);
  };

  const closeFormModal = () => {
    setIsModalOpen(false);
  };

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        const res = await api.put(`/items/${currentItemId}`, formData);
        setItems(items.map(item => item._id === currentItemId ? res.data : item));
      } else {
        const res = await api.post('/items', formData);
        // Add new item and re-fetch to get populated creator
        fetchItems();
      }
      closeFormModal();
    } catch (error) {
      console.error('Error saving item:', error);
      alert('Failed to save item. Please check your inputs.');
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-actions">
          <form className="search-bar" onSubmit={handleSearch}>
            <div className="search-input-group">
              <Search className="search-icon" size={18} />
              <input 
                type="text" 
                placeholder="Search items..." 
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
            </div>
            <select 
              value={searchCategory} 
              onChange={(e) => setSearchCategory(e.target.value)}
              className="category-select"
            >
              <option value="">All Types</option>
              <option value="Lost">Lost</option>
              <option value="Found">Found</option>
            </select>
            <button type="submit" className="btn btn-secondary">Filter</button>
          </form>

          <button className="btn btn-primary" onClick={openAddModal}>
            <Plus size={18} />
            Report Item
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loader-container"><div className="loader"></div></div>
      ) : (
        <div className="items-grid">
          {items.length > 0 ? (
            items.map(item => (
              <ItemCard 
                key={item._id} 
                item={item} 
                onDelete={handleDelete}
                onEdit={openEditModal}
              />
            ))
          ) : (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <h3>No items found</h3>
              <p>Be the first to report a lost or found item.</p>
            </div>
          )}
        </div>
      )}

      {/* Modal Form */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{isEditing ? 'Edit Item' : 'Report Item'}</h2>
              <button className="close-btn" onClick={closeFormModal}>
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleFormSubmit} className="item-form">
              <div className="form-group">
                <label>Item Name</label>
                <input 
                  type="text" 
                  name="itemName"
                  value={formData.itemName}
                  onChange={handleFormChange}
                  required 
                  placeholder="E.g., Blue Backpack, Keys"
                />
              </div>

              <div className="form-group">
                <label>Type</label>
                <div className="type-toggle">
                  <label className={`toggle-option ${formData.type === 'Lost' ? 'active-lost' : ''}`}>
                    <input 
                      type="radio" 
                      name="type" 
                      value="Lost" 
                      checked={formData.type === 'Lost'} 
                      onChange={handleFormChange} 
                    />
                    Lost
                  </label>
                  <label className={`toggle-option ${formData.type === 'Found' ? 'active-found' : ''}`}>
                    <input 
                      type="radio" 
                      name="type" 
                      value="Found" 
                      checked={formData.type === 'Found'} 
                      onChange={handleFormChange} 
                    />
                    Found
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea 
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  required 
                  rows="3"
                  placeholder="Provide details like color, brand, condition..."
                ></textarea>
              </div>

              <div className="form-row">
                <div className="form-group half">
                  <label>Location</label>
                  <input 
                    type="text" 
                    name="location"
                    value={formData.location}
                    onChange={handleFormChange}
                    required 
                    placeholder="Where was it?"
                  />
                </div>
                <div className="form-group half">
                  <label>Contact Info</label>
                  <input 
                    type="text" 
                    name="contactInfo"
                    value={formData.contactInfo}
                    onChange={handleFormChange}
                    required 
                    placeholder="Phone or email"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={closeFormModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {isEditing ? 'Save Changes' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
