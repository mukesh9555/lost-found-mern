import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { MapPin, Calendar, Phone, Trash2, Edit2 } from 'lucide-react';

const ItemCard = ({ item, onDelete, onEdit }) => {
  const { user } = useContext(AuthContext);
  
  const isOwner = user && user._id === item.createdBy?._id;
  
  const formattedDate = new Date(item.date).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  });

  return (
    <div className={`item-card ${item.type.toLowerCase()}`}>
      <div className="item-card-header">
        <span className={`badge badge-${item.type.toLowerCase()}`}>{item.type}</span>
        {isOwner && (
          <div className="item-actions">
            <button className="action-btn edit-btn" onClick={() => onEdit(item)} title="Edit">
              <Edit2 size={16} />
            </button>
            <button className="action-btn delete-btn" onClick={() => onDelete(item._id)} title="Delete">
              <Trash2 size={16} />
            </button>
          </div>
        )}
      </div>
      
      <div className="item-card-body">
        <h3 className="item-title">{item.itemName}</h3>
        <p className="item-desc">{item.description}</p>
        
        <div className="item-details">
          <div className="detail-row">
            <MapPin size={16} className="detail-icon" />
            <span>{item.location}</span>
          </div>
          <div className="detail-row">
            <Calendar size={16} className="detail-icon" />
            <span>{formattedDate}</span>
          </div>
          <div className="detail-row">
            <Phone size={16} className="detail-icon" />
            <span>{item.contactInfo}</span>
          </div>
        </div>
      </div>
      
      <div className="item-card-footer">
        <div className="reporter-info">
          <span className="reporter-avatar">{item.createdBy?.name?.charAt(0) || 'U'}</span>
          <span className="reporter-name">Reported by {item.createdBy?.name || 'Unknown'}</span>
        </div>
      </div>
    </div>
  );
};

export default ItemCard;
