import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [filters, setFilters] = useState({});
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });
  const [isLocked, setIsLocked] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({
    item_name: '',
    purchase_date: '',
    vendor: '',
    cost: ''
  });

  // Apply theme to body
  useEffect(() => {
    document.body.className = isDarkMode ? 'dark-mode' : 'light-mode';
    localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
  }, [isDarkMode]);

  // Fetch items from backend
  const fetchItems = async () => {
    try {
      const response = await fetch('/api/items');
      if (!response.ok) {
        throw new Error('Failed to fetch items');
      }
      const data = await response.json();
      setItems(data);
      setFilteredItems(data);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  // Get column names from first item
  const columns = items.length > 0 ? Object.keys(items[0]) : [];

  // Handle filter change
  const handleFilterChange = (column, value) => {
    const newFilters = { ...filters, [column]: value };
    setFilters(newFilters);
    applyFiltersAndSort(items, newFilters, sortConfig);
  };

  // Handle sort
  const handleSort = (column) => {
    let direction = 'asc';
    if (sortConfig.key === column && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    const newSortConfig = { key: column, direction };
    setSortConfig(newSortConfig);
    applyFiltersAndSort(items, filters, newSortConfig);
  };

  // Apply filters and sorting
  const applyFiltersAndSort = (data, currentFilters, currentSort) => {
    let result = [...data];

    // Apply filters (exclude cost column)
    Object.keys(currentFilters).forEach(column => {
      const filterValue = currentFilters[column];
      if (filterValue && column !== 'cost') {
        result = result.filter(item => {
          const itemValue = item[column]?.toString().toLowerCase() || '';
          return itemValue.includes(filterValue.toLowerCase());
        });
      }
    });

    // Apply sorting
    if (currentSort.key) {
      result.sort((a, b) => {
        const aVal = a[currentSort.key];
        const bVal = b[currentSort.key];

        // Handle numeric values
        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return currentSort.direction === 'asc' ? aVal - bVal : bVal - aVal;
        }

        // Handle string values
        const aStr = aVal?.toString().toLowerCase() || '';
        const bStr = bVal?.toString().toLowerCase() || '';
        
        if (currentSort.direction === 'asc') {
          return aStr.localeCompare(bStr);
        } else {
          return bStr.localeCompare(aStr);
        }
      });
    }

    setFilteredItems(result);
  };

  // Get sort indicator
  const getSortIndicator = (column) => {
    if (sortConfig.key === column) {
      return sortConfig.direction === 'asc' ? ' ▲' : ' ▼';
    }
    return '';
  };

  // Format date to YYYY-MM-DD
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Format cell value
  const formatCellValue = (column, value) => {
    if (column.toLowerCase().includes('date') || column.toLowerCase() === 'purchase_date') {
      return formatDate(value);
    }
    return value;
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    
    try {
      const response = await fetch(`/api/items/${id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete item');
      
      await fetchItems();
    } catch (err) {
      alert('Error deleting item: ' + err.message);
    }
  };

  // Handle edit start
  const handleEditStart = (item) => {
    setEditingId(item.id);
    setEditForm({
      item_name: item.item_name,
      purchase_date: formatDate(item.purchase_date),
      vendor: item.vendor,
      cost: item.cost
    });
  };

  // Handle edit cancel
  const handleEditCancel = () => {
    setEditingId(null);
    setEditForm({});
  };

  // Handle edit save
  const handleEditSave = async (id) => {
    try {
      // Prepare data with proper type conversion for cost
      const itemData = {
        ...editForm,
        cost: editForm.cost === '' ? null : parseFloat(editForm.cost)
      };
      
      const response = await fetch(`/api/items/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemData)
      });
      
      if (!response.ok) throw new Error('Failed to update item');
      
      setEditingId(null);
      setEditForm({});
      await fetchItems();
    } catch (err) {
      alert('Error updating item: ' + err.message);
    }
  };

  // Handle create new item
  const handleCreate = async () => {
    try {
      // Prepare data with proper type conversion for cost
      const itemData = {
        ...newItem,
        cost: newItem.cost === '' ? null : parseFloat(newItem.cost)
      };
      
      const response = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemData)
      });
      
      if (!response.ok) throw new Error('Failed to create item');
      
      setShowAddForm(false);
      setNewItem({ item_name: '', purchase_date: '', vendor: '', cost: '' });
      await fetchItems();
    } catch (err) {
      alert('Error creating item: ' + err.message);
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (error) {
    return <div className="container error">Error: {error}</div>;
  }

  return (
    <div className="container">
      <div className="header">
        <h1>Items Viewer</h1>
        <div className="header-controls">
          <button 
            className={`lock-button ${isLocked ? 'locked' : 'unlocked'}`}
            onClick={() => setIsLocked(!isLocked)}
            aria-label={isLocked ? 'Unlock editing' : 'Lock editing'}
            title={isLocked ? 'Click to unlock editing' : 'Click to lock editing'}
          >
            {isLocked ? '🔒' : '🔓'}
          </button>
          <button 
            className="theme-toggle" 
            onClick={() => setIsDarkMode(!isDarkMode)}
            aria-label="Toggle dark mode"
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>
        </div>
      </div>

      {!isLocked && (
        <div className="add-item-section">
          {!showAddForm ? (
            <button className="add-button" onClick={() => setShowAddForm(true)}>
              ➕ Add New Item
            </button>
          ) : (
            <div className="add-form">
              <h3>Add New Item</h3>
              <div className="form-grid">
                <input
                  type="text"
                  placeholder="Item Name"
                  value={newItem.item_name}
                  onChange={(e) => setNewItem({...newItem, item_name: e.target.value})}
                />
                <input
                  type="date"
                  placeholder="Purchase Date"
                  value={newItem.purchase_date}
                  onChange={(e) => setNewItem({...newItem, purchase_date: e.target.value})}
                />
                <input
                  type="text"
                  placeholder="Vendor"
                  value={newItem.vendor}
                  onChange={(e) => setNewItem({...newItem, vendor: e.target.value})}
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Cost"
                  value={newItem.cost}
                  onChange={(e) => setNewItem({...newItem, cost: e.target.value})}
                />
              </div>
              <div className="form-actions">
                <button className="save-button" onClick={handleCreate}>Save</button>
                <button className="cancel-button" onClick={() => {
                  setShowAddForm(false);
                  setNewItem({ item_name: '', purchase_date: '', vendor: '', cost: '' });
                }}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              {columns.map(column => (
                <th key={column}>
                  <div className="header-cell">
                    <button 
                      className="sort-button"
                      onClick={() => handleSort(column)}
                    >
                      {column}{getSortIndicator(column)}
                    </button>
                  </div>
                  {column !== 'cost' && (
                    <input
                      type="text"
                      placeholder={`Filter ${column}...`}
                      value={filters[column] || ''}
                      onChange={(e) => handleFilterChange(column, e.target.value)}
                      className="filter-input"
                    />
                  )}
                </th>
              ))}
              {!isLocked && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (!isLocked ? 1 : 0)} className="no-data">
                  No items found
                </td>
              </tr>
            ) : (
              filteredItems.map((item) => (
                <tr key={item.id}>
                  {editingId === item.id ? (
                    <>
                      <td>{item.id}</td>
                      <td>
                        <input
                          type="text"
                          value={editForm.item_name}
                          onChange={(e) => setEditForm({...editForm, item_name: e.target.value})}
                          className="edit-input"
                        />
                      </td>
                      <td>
                        <input
                          type="date"
                          value={editForm.purchase_date}
                          onChange={(e) => setEditForm({...editForm, purchase_date: e.target.value})}
                          className="edit-input"
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          value={editForm.vendor}
                          onChange={(e) => setEditForm({...editForm, vendor: e.target.value})}
                          className="edit-input"
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="0.01"
                          value={editForm.cost}
                          onChange={(e) => setEditForm({...editForm, cost: e.target.value})}
                          className="edit-input"
                        />
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button className="save-btn" onClick={() => handleEditSave(item.id)}>💾</button>
                          <button className="cancel-btn" onClick={handleEditCancel}>❌</button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      {columns.map(column => (
                        <td key={column}>{formatCellValue(column, item[column])}</td>
                      ))}
                      {!isLocked && (
                        <td>
                          <div className="action-buttons">
                            <button className="edit-btn" onClick={() => handleEditStart(item)}>✏️</button>
                            <button className="delete-btn" onClick={() => handleDelete(item.id)}>🗑️</button>
                          </div>
                        </td>
                      )}
                    </>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="info">
        Showing {filteredItems.length} of {items.length} items
      </div>
    </div>
  );
}

export default App;
