const http = require('http');
const { spawn } = require('child_process');

const makeRequest = (method, path, headers = {}, body = null) => {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          body: data ? JSON.parse(data) : {}
        });
      });
    });

    req.on('error', (e) => reject(e));

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
};

const runTests = async () => {
  console.log('Starting Tests...');

  // 1. Admin: Add Book
  console.log('\n[Test 1] Admin: Add Book');
  const bookRes = await makeRequest('POST', '/api/books', { 'x-user-role': 'admin' }, {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    stock: 5
  });
  console.log('Status:', bookRes.status);
  console.log('Body:', bookRes.body);
  const bookId = bookRes.body.id;

  if (!bookId) {
    console.error('Failed to create book, stopping tests.');
    return;
  }

  // 2. Public: Get Books
  console.log('\n[Test 2] Public: Get all books');
  const listRes = await makeRequest('GET', '/api/books');
  console.log('Status:', listRes.status);
  console.log('Books count:', listRes.body.length);

  // 3. User: Borrow Book
  console.log('\n[Test 3] User: Borrow Book');
  const borrowRes = await makeRequest('POST', '/api/borrow', 
    { 'x-user-role': 'user', 'x-user-id': '101' },
    {
      bookId: bookId,
      latitude: -6.2088,
      longitude: 106.8456
    }
  );
  console.log('Status:', borrowRes.status);
  console.log('Body:', borrowRes.body);

  // 4. Verify Stock Reduction (Admin gets book details)
  console.log('\n[Test 4] Admin: Check Stock');
  const checkRes = await makeRequest('GET', `/api/books/${bookId}`);
  console.log('Status:', checkRes.status);
  console.log('Stock:', checkRes.body.stock); // Should be 4

  // 5. Unauthorized Access
  console.log('\n[Test 5] Unauthorized: Add Book as User');
  const failRes = await makeRequest('POST', '/api/books', { 'x-user-role': 'user' }, {
    title: 'Hacked Book',
    author: 'Hacker',
    stock: 100
  });
  console.log('Status:', failRes.status); // Should be 403

  console.log('\nTests Completed.');
};

const startServerAndTest = () => {
  console.log('Starting server...');
  const serverProcess = spawn('node', ['server.js'], { stdio: ['pipe', 'pipe', 'pipe'] });

  let serverStarted = false;

  serverProcess.stdout.on('data', (data) => {
    const output = data.toString();
    console.log(`[Server] ${output.trim()}`);
    if (output.includes('Server started on port') && !serverStarted) {
      serverStarted = true;
      console.log('Server is ready. Waiting 1s before tests...');
      setTimeout(() => {
        runTests().then(() => {
          console.log('Stopping server...');
          serverProcess.kill();
          process.exit(0);
        }).catch(err => {
          console.error('Test failed:', err);
          serverProcess.kill();
          process.exit(1);
        });
      }, 1000);
    }
  });

  serverProcess.stderr.on('data', (data) => {
    console.error(`[Server Error] ${data}`);
  });
};

startServerAndTest();
