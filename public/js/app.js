const API_URL = 'http://localhost:3000/api';

// State
let currentRole = 'guest'; // guest, user, admin
let currentUserId = '';

// Elements
const roleSelector = document.getElementById('roleSelector');
const userIdInput = document.getElementById('userIdInput');
const adminPanel = document.getElementById('adminPanel');
const bookGrid = document.getElementById('bookGrid');
const loading = document.getElementById('loading');
const addBookForm = document.getElementById('addBookForm');
const toastInfo = document.getElementById('toast');

// Init
document.addEventListener('DOMContentLoaded', () => {
    fetchBooks();
    
    roleSelector.addEventListener('change', (e) => {
        currentRole = e.target.value;
        updateUI();
    });

    userIdInput.addEventListener('input', (e) => {
        currentUserId = e.target.value;
    });

    addBookForm.addEventListener('submit', handleAddBook);
});

function updateUI() {
    // Show/Hide Admin Panel
    if (currentRole === 'admin') {
        adminPanel.classList.remove('hidden');
    } else {
        adminPanel.classList.add('hidden');
    }

    // Show/Hide User ID Input
    if (currentRole === 'user') {
        userIdInput.style.display = 'block';
    } else {
        userIdInput.style.display = 'none';
    }

    // Colors
    if (currentRole === 'admin') {
        document.body.style.setProperty('--primary', '#DC2626'); // Red for admin
    } else if (currentRole === 'user') {
        document.body.style.setProperty('--primary', '#4F46E5'); // Blue for user
    } else {
        document.body.style.setProperty('--primary', '#6B7280'); // Gray for guest
    }

    // Re-render books to update buttons
    fetchBooks();
}

async function fetchBooks() {
    loading.classList.remove('hidden');
    bookGrid.innerHTML = '';

    try {
        const res = await fetch(`${API_URL}/books`);
        const books = await res.json();
        renderBooks(books);
    } catch (err) {
        showToast('Error fetching books: ' + err.message, true);
    } finally {
        loading.classList.add('hidden');
    }
}

function renderBooks(books) {
    bookGrid.innerHTML = '';
    
    if (books.length === 0) {
        bookGrid.innerHTML = '<p>No books available.</p>';
        return;
    }

    books.forEach(book => {
        const card = document.createElement('div');
        card.className = 'book-card';
        
        let actionButtons = '';
        if (currentRole === 'user') {
            actionButtons = `<button class="btn btn-primary" onclick="handleBorrow(${book.id}, '${book.title}')" ${book.stock <= 0 ? 'disabled' : ''}>${book.stock > 0 ? 'Borrow' : 'Out of Stock'}</button>`;
        } else if (currentRole === 'admin') {
            actionButtons = `<button class="btn" onclick="handleDelete(${book.id})" style="background:#FEE2E2; color:#991B1B;">Delete</button>`;
        }

        const stockClass = book.stock < 3 ? 'low' : 'normal';

        card.innerHTML = `
            <h3>${book.title}</h3>
            <p>by ${book.author}</p>
            <span class="stock-badge ${stockClass}">${book.stock} left</span>
            <div style="margin-top: 1rem;">
                ${actionButtons}
            </div>
        `;
        bookGrid.appendChild(card);
    });
}

async function handleAddBook(e) {
    e.preventDefault();
    
    const title = document.getElementById('bookTitle').value;
    const author = document.getElementById('bookAuthor').value;
    const stock = document.getElementById('bookStock').value;

    try {
        const res = await fetch(`${API_URL}/books`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-user-role': 'admin'
            },
            body: JSON.stringify({ title, author, stock })
        });

        if (res.ok) {
            showToast('Book added successfully');
            addBookForm.reset();
            fetchBooks();
        } else {
            const data = await res.json();
            throw new Error(data.message);
        }
    } catch (err) {
        showToast(err.message, true);
    }
}

async function handleDelete(id) {
    if(!confirm('Are you sure you want to delete this book?')) return;

    try {
        const res = await fetch(`${API_URL}/books/${id}`, {
            method: 'DELETE',
            headers: { 'x-user-role': 'admin' }
        });

        if (res.ok) {
            showToast('Book deleted');
            fetchBooks();
        } else {
            throw new Error('Failed to delete');
        }
    } catch (err) {
        showToast(err.message, true);
    }
}

function handleBorrow(bookId, title) {
    if (!currentUserId) {
        showToast('Please enter your User ID in the top bar.', true);
        userIdInput.focus();
        return;
    }

    if (!navigator.geolocation) {
        showToast('Geolocation is not supported by your browser', true);
        return;
    }

    showToast('Getting location...');

    navigator.geolocation.getCurrentPosition(async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        try {
            const res = await fetch(`${API_URL}/borrow`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-user-role': 'user',
                    'x-user-id': currentUserId
                },
                body: JSON.stringify({ bookId, latitude, longitude })
            });

            const data = await res.json();

            if (res.ok) {
                showToast(`Borrowed "${title}" successfully!`);
                fetchBooks();
            } else {
                throw new Error(data.message);
            }
        } catch (err) {
            showToast(err.message, true);
        }
    }, (err) => {
        showToast('Unable to retrieve location: ' + err.message, true);
    });
}

function showToast(msg, isError = false) {
    toastInfo.textContent = msg;
    toastInfo.className = `toast ${isError ? 'error' : ''}`; // Reset class
    
    // Trigger reflow to restart animation
    void toastInfo.offsetWidth; 

    setTimeout(() => {
        toastInfo.classList.add('hidden');
    }, 3000);
}

// Global scope for onclick handlers
window.handleBorrow = handleBorrow;
window.handleDelete = handleDelete;
