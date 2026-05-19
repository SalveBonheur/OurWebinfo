// Configuration
const API_BASE_URL = 'http://localhost:5001/api';
let allItems = [];
let currentEditId = null;
let deletePendingId = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    loadItems();
    checkApiHealth();
});

// Initialize event listeners
function initializeEventListeners() {
    // Modal controls
    const reportLostBtn = document.getElementById('reportLostBtn');
    const reportFoundBtn = document.getElementById('reportFoundBtn');
    const itemModal = document.getElementById('itemModal');
    const viewModal = document.getElementById('viewModal');
    const confirmModal = document.getElementById('confirmModal');
    const itemForm = document.getElementById('itemForm');

    reportLostBtn.addEventListener('click', () => openAddModal('lost'));
    reportFoundBtn.addEventListener('click', () => openAddModal('found'));
    document.getElementById('itemType').addEventListener('change', () => {
        document.getElementById('itemStatus').value = document.getElementById('itemType').value;
    });

    // Close modals
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.remove('active');
        });
    });

    window.addEventListener('click', (event) => {
        if (event.target.classList.contains('modal')) {
            event.target.classList.remove('active');
        }
    });

    // Form submission
    itemForm.addEventListener('submit', handleFormSubmit);

    // Search and filter
    document.getElementById('searchBtn').addEventListener('click', performSearch);
    document.getElementById('searchInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });

    document.getElementById('filterType').addEventListener('change', applyFilters);
    document.getElementById('filterCategory').addEventListener('change', applyFilters);
    document.getElementById('filterLocation').addEventListener('keyup', applyFilters);
    document.getElementById('resetFilters').addEventListener('click', resetFilters);

    // Confirmation modal
    document.getElementById('confirmYes').addEventListener('click', confirmDelete);
    document.getElementById('confirmNo').addEventListener('click', () => {
        confirmModal.classList.remove('active');
        deletePendingId = null;
    });
}

// Open add item modal
function openAddModal(type) {
    const modal = document.getElementById('itemModal');
    document.getElementById('itemForm').reset();
    document.getElementById('modalTitle').textContent = type === 'lost' ? '📝 Report Lost Item' : '✓ Report Found Item';
    document.getElementById('itemType').value = type;
    document.getElementById('itemStatus').value = type;
    currentEditId = null;
    modal.classList.add('active');
}

// Handle form submission
async function handleFormSubmit(e) {
    e.preventDefault();

    const formData = new FormData();
    formData.append('type', document.getElementById('itemType').value);
    formData.append('name', document.getElementById('itemName').value);
    formData.append('category', document.getElementById('itemCategory').value);
    formData.append('description', document.getElementById('itemDescription').value);
    formData.append('location', document.getElementById('itemLocation').value);
    formData.append('status', document.getElementById('itemStatus').value);
    formData.append('contact', document.getElementById('itemContact').value);

    const imageFile = document.getElementById('itemImage').files[0];
    if (imageFile) {
        formData.append('image', imageFile);
    }

    try {
        const url = currentEditId 
            ? `${API_BASE_URL}/items/${currentEditId}` 
            : `${API_BASE_URL}/items`;
        const method = currentEditId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            showToast(`Item ${currentEditId ? 'updated' : 'reported'} successfully!`, 'success');
            document.getElementById('itemModal').classList.remove('active');
            loadItems();
        } else {
            const errorMessage = data.errors 
                ? data.errors.join(', ') 
                : data.message;
            showToast(errorMessage, 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Failed to submit form. Please try again.', 'error');
    }
}

// Load all items
async function loadItems() {
    try {
        const response = await fetch(`${API_BASE_URL}/items`);
        const data = await response.json();

        if (data.success) {
            allItems = data.data;
            displayItems(allItems);
        } else {
            showToast('Failed to load items', 'error');
        }
    } catch (error) {
        console.error('Error loading items:', error);
        showToast('Error loading items. Please refresh the page.', 'error');
    }
}

// Display items in grid
function displayItems(items) {
    const container = document.getElementById('itemsContainer');
    const emptyState = document.getElementById('emptyState');

    if (items.length === 0) {
        container.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';
    container.innerHTML = items.map(item => createItemCard(item)).join('');

    // Attach event listeners to cards
    container.querySelectorAll('.item-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.item-actions')) {
                viewItemDetails(card.dataset.id);
            }
        });
    });
}

// Create item card HTML
function createItemCard(item) {
    const statusClass = `status-${item.status.toLowerCase()}`;
    const imageUrl = item.image ? item.image : null;
    const imageSrc = imageUrl ? `${API_BASE_URL}${imageUrl.replace(/\\/g, '/')}` : null;
    const formattedDate = formatDate(item.created_at);

    return `
        <div class="item-card" data-id="${item.id}">
            <div class="item-image ${!imageSrc ? 'placeholder' : ''}" 
                 ${imageSrc ? `style="background-image: url('${imageSrc}'); background-size: cover; background-position: center;"` : ''}>
                ${!imageSrc ? '📦' : ''}
            </div>
            <div class="item-content">
                <div class="item-header">
                    <span class="item-status ${statusClass}">${item.status}</span>
                    <span class="item-category">${item.category}</span>
                </div>
                <h3 class="item-title">${escapeHtml(item.name)}</h3>
                <p class="item-description">${escapeHtml(item.description.substring(0, 100))}${item.description.length > 100 ? '...' : ''}</p>
                <div class="item-meta">
                    <div class="item-meta-item">
                        <strong>📍 Location:</strong>
                        <span>${escapeHtml(item.location)}</span>
                    </div>
                    <div class="item-meta-item">
                        <strong>📞 Contact:</strong>
                        <span>${escapeHtml(item.contact)}</span>
                    </div>
                </div>
                <div class="item-timestamp">Reported: ${formattedDate}</div>
                <div class="item-actions">
                    <button class="btn btn-primary" onclick="viewItemDetails(${item.id})">View Details</button>
                    <button class="btn btn-secondary" onclick="editItem(${item.id})">Edit</button>
                    <button class="btn btn-danger" onclick="deleteItem(${item.id})">Delete</button>
                </div>
            </div>
        </div>
    `;
}

// View item details
function viewItemDetails(id) {
    const item = allItems.find(i => i.id === parseInt(id));
    if (!item) return;

    const imageSrc = item.image ? `${API_BASE_URL}${item.image.replace(/\\/g, '/')}` : null;
    const formattedDate = formatDate(item.created_at);
    const formattedUpdated = formatDate(item.updated_at);

    const detailHTML = `
        <div class="item-detail">
            <h2>${escapeHtml(item.name)}</h2>
            ${imageSrc ? `<img src="${imageSrc}" alt="${escapeHtml(item.name)}" class="item-detail-image" onerror="this.style.display='none'">` : ''}
            <div class="item-detail-info">
                <div class="detail-field">
                    <strong>Type</strong>
                    <span style="text-transform: capitalize;">${item.type}</span>
                </div>
                <div class="detail-field">
                    <strong>Status</strong>
                    <span style="text-transform: capitalize;">${item.status}</span>
                </div>
                <div class="detail-field">
                    <strong>Category</strong>
                    <span>${escapeHtml(item.category)}</span>
                </div>
                <div class="detail-field">
                    <strong>Location</strong>
                    <span>${escapeHtml(item.location)}</span>
                </div>
                <div class="detail-field">
                    <strong>Contact</strong>
                    <span>${escapeHtml(item.contact)}</span>
                </div>
                <div class="detail-field">
                    <strong>Reported</strong>
                    <span>${formattedDate}</span>
                </div>
                <div class="detail-field" style="grid-column: 1 / -1;">
                    <strong>Description</strong>
                    <span>${escapeHtml(item.description)}</span>
                </div>
                <div class="detail-field" style="grid-column: 1 / -1;">
                    <strong>Last Updated</strong>
                    <span>${formattedUpdated}</span>
                </div>
            </div>
            <div class="detail-actions">                ${item.status !== 'claimed' ? `<button class="btn btn-success" onclick="markAsClaimed(${item.id})">Mark as Claimed</button>` : ''}                <button class="btn btn-primary" onclick="editItem(${item.id})">Edit Item</button>
                <button class="btn btn-danger" onclick="deleteItem(${item.id})">Delete Item</button>
            </div>
        </div>
    `;

    document.getElementById('itemDetailContent').innerHTML = detailHTML;
    document.getElementById('viewModal').classList.add('active');
}

// Edit item
async function editItem(id) {
    const item = allItems.find(i => i.id === parseInt(id));
    if (!item) return;

    currentEditId = id;
    document.getElementById('itemType').value = item.type;
    document.getElementById('itemName').value = item.name;
    document.getElementById('itemCategory').value = item.category;
    document.getElementById('itemDescription').value = item.description;
    document.getElementById('itemLocation').value = item.location;
    document.getElementById('itemStatus').value = item.status;
    document.getElementById('itemContact').value = item.contact;
    document.getElementById('modalTitle').textContent = 'Edit Item';

    document.getElementById('viewModal').classList.remove('active');
    document.getElementById('itemModal').classList.add('active');
}

// Delete item (with confirmation)
function deleteItem(id) {
    deletePendingId = id;
    document.getElementById('confirmMessage').textContent = 'Are you sure you want to delete this item? This action cannot be undone.';
    document.getElementById('confirmModal').classList.add('active');
}

// Confirm delete
async function confirmDelete() {
    if (!deletePendingId) return;

    try {
        const response = await fetch(`${API_BASE_URL}/items/${deletePendingId}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            showToast('Item deleted successfully', 'success');
            loadItems();
        } else {
            showToast(data.message || 'Failed to delete item', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Failed to delete item', 'error');
    }

    document.getElementById('confirmModal').classList.remove('active');
    deletePendingId = null;
}

// Perform search
async function performSearch() {
    const query = document.getElementById('searchInput').value.trim();
    const type = document.getElementById('filterType').value;
    const category = document.getElementById('filterCategory').value;
    const location = document.getElementById('filterLocation').value.trim();

    let queryString = '?';
    if (query) queryString += `q=${encodeURIComponent(query)}&`;
    if (type) queryString += `type=${encodeURIComponent(type)}&`;
    if (category) queryString += `category=${encodeURIComponent(category)}&`;
    if (location) queryString += `location=${encodeURIComponent(location)}&`;

    if (queryString === '?') {
        loadItems();
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/items/search${queryString}`);
        const data = await response.json();

        if (data.success) {
            allItems = data.data;
            displayItems(data.data);
        } else {
            showToast(data.message || 'Failed to search items', 'error');
        }
    } catch (error) {
        console.error('Error searching items:', error);
        showToast('Search failed. Please try again.', 'error');
    }
}

// Apply filters
function applyFilters() {
    performSearch();
}

// Reset filters
function resetFilters() {
    document.getElementById('filterType').value = '';
    document.getElementById('filterCategory').value = '';
    document.getElementById('filterLocation').value = '';
    document.getElementById('searchInput').value = '';
    loadItems();
}

// Update item status by id
async function updateItemStatus(id, status) {
    try {
        const response = await fetch(`${API_BASE_URL}/items/${id}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status })
        });

        const data = await response.json();
        if (data.success) {
            showToast('Item status updated successfully', 'success');
            loadItems();
            document.getElementById('viewModal').classList.remove('active');
        } else {
            showToast(data.message || 'Unable to update status', 'error');
        }
    } catch (error) {
        console.error('Error updating status:', error);
        showToast('Failed to update item status', 'error');
    }
}

function markAsClaimed(id) {
    updateItemStatus(id, 'claimed');
}

// Show toast notification
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast active ${type}`;

    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}

// Format date
function formatDate(dateString) {
    const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Check API health
async function checkApiHealth() {
    try {
        const response = await fetch(`${API_BASE_URL.replace('/api', '')}/api/health`);
        const data = await response.json();
        console.log('✓ API Health:', data);
    } catch (error) {
        console.error('✗ API Connection Error:', error);
        showToast('Unable to connect to server. Please ensure the backend is running on http://localhost:5000', 'error');
    }
}
