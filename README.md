# Library Management Backend

Backend sederhana untuk manajemen perpustakaan dengan fitur peminjaman berbasis lokasi.

## Teknologi
- Node.js & Express.js
- Sequelize ORM (MySQL)

## Struktur Folder
- `config/` : Konfigurasi database.
- `models/` : Definisi tabel database (Book, BorrowLog).
- `middleware/` : Authentication (Simulasi Role).
- `routes/` : API endpoints.
- `server.js` : Entry point.

## Cara Menjalankan

1. **Prasyarat**:
   - Node.js terinstall.
   - MySQL Server berjalan (misal via XAMPP).

2. **Setup Database**:
   - Buat database baru di MySQL bernama `library_db`.
     ```sql
     CREATE DATABASE library_db;
     ```
   - Pastikan konfigurasi di `config/database.js` sesuai dengan user/password MySQL Anda (default: root, tanpa password).

3. **Install Dependencies**:
   ```bash
   npm install
   ```

4. **Jalankan Server**:
   ```bash
   node server.js
   ```
   *Server akan berjalan di port 3000 dan otomatis melakukan sync database (membuat tabel).*

5. **Test API**:
   Jalankan script test yang tersedia:
   ```bash
   node test_verification.js
   ```

## Dokumentasi API

### 1. Public
- **GET /api/books**
  - Mengambil daftar semua buku.

- **GET /api/books/:id**
  - Mengambil detail buku.

### 2. Admin (Requires Header `x-user-role: admin`)
- **POST /api/books**
  - Menambah buku baru.
  - Body: `{ "title": "Judul", "author": "Penulis", "stock": 10 }`

- **PUT /api/books/:id**
  - Update buku.

- **DELETE /api/books/:id**
  - Hapus buku.

### 3. User (Requires Header `x-user-role: user` & `x-user-id: [id]`)
- **POST /api/borrow**
  - Meminjam buku (mengurangi stok dan mencatat lokasi).
  - Body:
    ```json
    {
      "bookId": 1,
      "latitude": -6.2088,
      "longitude": 106.8456
    }
    ```

## Struktur Database

- **Books**: `id`, `title`, `author`, `stock`, `createdAt`, `updatedAt`
- **BorrowLogs**: `id`, `userId`, `bookId`, `borrowDate`, `latitude`, `longitude`, `createdAt`, `updatedAt`

## Screenshot Hasil (Expected)

### Start Server
```
Database connected...
Database synced...
Server started on port 3000
```

### Test Script Output
```
[Test 1] Admin: Add Book
Status: 201
Body: { id: 1, title: 'Clean Code', author: 'Robert C. Martin', stock: 5, ... }

[Test 2] Public: Get all books
Status: 200
Books count: 1

[Test 3] User: Borrow Book
Status: 200
Body: { message: 'Book borrowed successfully', log: { ... } }

[Test 4] Admin: Check Stock
Status: 200
Stock: 4
```
