const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');
const { MongoClient, ObjectId } = require('mongodb');
const nodemailer = require('nodemailer');

const uri = 'mongodb://abdulrasheed8223:abdulrash@ac-keceybh-shard-00-00.qez08g9.mongodb.net:27017,ac-keceybh-shard-00-01.qez08g9.mongodb.net:27017,ac-keceybh-shard-00-02.qez08g9.mongodb.net:27017/resturant?ssl=true&authSource=admin&replicaSet=atlas-jhg8jd-shard-0';
const client = new MongoClient(uri);
let dbConnected = false;
let inMemoryBookings = [];
let inMemoryUsers = [];
let inMemoryOtps = {};

const defaultMenu = [
  { name: 'Garlic Bread', price: 180, category: 'Starter', image: 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?auto=format&fit=crop&w=800&q=80' },
  { name: 'Paneer Tikka', price: 260, category: 'Starter', image: 'https://images.unsplash.com/photo-1543353071-873f17a7a088?auto=format&fit=crop&w=800&q=80' },
  { name: 'Veg Spring Rolls', price: 200, category: 'Starter', image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=800&q=80' },
  { name: 'Tomato Soup', price: 150, category: 'Starter', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80' },
  { name: 'Chicken Wings', price: 320, category: 'Starter', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80' },
  { name: 'Bruschetta', price: 220, category: 'Starter', image: 'https://images.unsplash.com/photo-1512058564366-c9e6d2d2f9c4?auto=format&fit=crop&w=800&q=80' },
  { name: 'Stuffed Mushrooms', price: 240, category: 'Starter', image: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=800&q=80' },
  { name: 'Crispy Fish Bites', price: 290, category: 'Starter', image: 'https://images.unsplash.com/photo-1516685018646-549d57d7f9f6?auto=format&fit=crop&w=800&q=80' },
  { name: 'Potato Croquettes', price: 210, category: 'Starter', image: 'https://images.unsplash.com/photo-1498575207491-6534a6bdda98?auto=format&fit=crop&w=800&q=80' },
  { name: 'Dal Tadka', price: 220, category: 'Main Course', image: 'https://images.unsplash.com/photo-1604908177522-628b9256d48d?auto=format&fit=crop&w=800&q=80' },
  { name: 'Butter Chicken', price: 420, category: 'Main Course', image: 'https://images.unsplash.com/photo-1604908554079-10cbbf081a45?auto=format&fit=crop&w=800&q=80' },
  { name: 'Veg Biryani', price: 380, category: 'Main Course', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80' },
  { name: 'Paneer Butter Masala', price: 360, category: 'Main Course', image: 'https://images.unsplash.com/photo-1598514977231-4b7ebe059b89?auto=format&fit=crop&w=800&q=80' },
  { name: 'Grilled Fish', price: 450, category: 'Main Course', image: 'https://images.unsplash.com/photo-1498654896293-37aacf113fd9?auto=format&fit=crop&w=800&q=80' },
  { name: 'Mushroom Risotto', price: 390, category: 'Main Course', image: 'https://images.unsplash.com/photo-1511690743698-d9d85f2fbf38?auto=format&fit=crop&w=800&q=80' },
  { name: 'Paneer Lababdar', price: 340, category: 'Main Course', image: 'https://images.unsplash.com/photo-1562967916-eb82221dfb43?auto=format&fit=crop&w=800&q=80' },
  { name: 'Rogan Josh', price: 460, category: 'Main Course', image: 'https://images.unsplash.com/photo-1532634896-26909d0d0e24?auto=format&fit=crop&w=800&q=80' },
  { name: 'Veg Noodles', price: 260, category: 'Main Course', image: 'https://images.unsplash.com/photo-1551218808-94e220e084d2?auto=format&fit=crop&w=800&q=80' },
  { name: 'Mango Lassi', price: 140, category: 'Drinks', image: 'https://images.unsplash.com/photo-1563805042-7684bfbf0d5f?auto=format&fit=crop&w=800&q=80' },
  { name: 'Masala Chai', price: 80, category: 'Drinks', image: 'https://images.unsplash.com/photo-1498804103079-a6351b050096?auto=format&fit=crop&w=800&q=80' },
  { name: 'Fresh Lime Soda', price: 110, category: 'Drinks', image: 'https://images.unsplash.com/photo-1571136896007-20b2f8831f48?auto=format&fit=crop&w=800&q=80' },
  { name: 'Cold Coffee', price: 150, category: 'Drinks', image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=800&q=80' },
  { name: 'Strawberry Shake', price: 170, category: 'Drinks', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80' },
  { name: 'Lemon Mint Cooler', price: 120, category: 'Drinks', image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=800&q=80' },
  { name: 'Iced Tea', price: 110, category: 'Drinks', image: 'https://images.unsplash.com/photo-1532634896-26909d0d0e24?auto=format&fit=crop&w=800&q=80' },
  { name: 'Coconut Water', price: 130, category: 'Drinks', image: 'https://images.unsplash.com/photo-1485905032088-7f96e7a7d2e8?auto=format&fit=crop&w=800&q=80' },
  { name: 'Mojito Mocktail', price: 190, category: 'Drinks', image: 'https://images.unsplash.com/photo-1497032205916-ac775f0649ae?auto=format&fit=crop&w=800&q=80' }
];

const defaultGallery = [
  { title: 'Main Dining Hall', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80', description: 'Experience luxury in our main dining area.' },
  { title: 'Chef\'s Kitchen', image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80', description: 'Where our world-class chefs prepare your meals.' },
  { title: 'Restaurant Building', image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=800&q=80', description: 'The iconic architecture of Maizban.' },
  { title: 'Private Dining Table', image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=800&q=80', description: 'Perfect for intimate family gatherings.' }
];

const defaultScannerImage = 'https://images.unsplash.com/photo-1581092795364-25330c97d89a?auto=format&fit=crop&w=800&q=80';
let scannerSetting = defaultScannerImage;

async function connectDB() {
  try {
    await client.connect();
    dbConnected = true;
    console.log('Connected to MongoDB');
    await seedDefaultMenu();
    await seedScannerSetting();
  } catch (err) {
    dbConnected = false;
    console.error('MongoDB connection failed:', err.message || err);
    console.error('Server will still start and serve pages using fallback menu data.');
  }
}

async function seedDefaultMenu() {
  if (!dbConnected) return;
  try {
    const db = client.db('restaurant');
    const menu = db.collection('menu');
    const count = await menu.countDocuments();
    if (count === 0) {
      await menu.insertMany(defaultMenu);
      console.log('Seeded default menu items');
    }
  } catch (err) {
    console.error('Menu seeding failed:', err);
  }
}

async function seedScannerSetting() {
  if (!dbConnected) return;
  try {
    const db = client.db('restaurant');
    const settings = db.collection('settings');
    const existing = await settings.findOne({ key: 'scannerImage' });
    if (!existing) {
      await settings.insertOne({ key: 'scannerImage', value: defaultScannerImage });
      console.log('Seeded default scanner image');
    }
  } catch (err) {
    console.error('Scanner seeding failed:', err);
  }
}

function getDb() {
  return dbConnected ? client.db('restaurant') : null;
}

async function getScannerImage() {
  const db = getDb();
  if (!db) return scannerSetting;
  try {
    const settings = db.collection('settings');
    const setting = await settings.findOne({ key: 'scannerImage' });
    return setting?.value || scannerSetting;
  } catch (err) {
    console.error('Error reading scanner setting:', err);
    return scannerSetting;
  }
}

async function getUserByEmail(email) {
  if (!email) return null;
  const db = getDb();
  if (db) {
    const users = db.collection('users');
    return users.findOne({ email });
  }
  return inMemoryUsers.find(user => user.email === email);
}

async function saveUser(user) {
  const db = getDb();
  if (db) {
    const users = db.collection('users');
    await users.insertOne(user);
  } else {
    inMemoryUsers.push(user);
  }
  return user;
}

async function updateUserPassword(email, password) {
  const db = getDb();
  if (db) {
    const users = db.collection('users');
    await users.updateOne({ email }, { $set: { password } });
    return;
  }
  const user = inMemoryUsers.find(u => u.email === email);
  if (user) user.password = password;
}

async function saveOtpCode(email, otp) {
  const expires = Date.now() + 10 * 60 * 1000;
  const db = getDb();
  if (db) {
    const otps = db.collection('passwordResets');
    await otps.updateOne({ email }, { $set: { otp, expires } }, { upsert: true });
  } else {
    inMemoryOtps[email] = { otp, expires };
  }
}

async function verifyOtpCode(email, otp) {
  const db = getDb();
  if (db) {
    const otps = db.collection('passwordResets');
    const record = await otps.findOne({ email, otp });
    return record && record.expires > Date.now();
  }
  const record = inMemoryOtps[email];
  return record && record.otp === otp && record.expires > Date.now();
}

async function deleteOtpCode(email) {
  const db = getDb();
  if (db) {
    const otps = db.collection('passwordResets');
    await otps.deleteOne({ email });
  } else {
    delete inMemoryOtps[email];
  }
}

async function sendOtpEmail(email, otp) {
  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: 'swnzo6nwxc4foryt@ethereal.email',
        pass: 'Z14rrcD3eqanY5PQUJ'
      }
    });

    const mailOptions = {
      from: '"Maizban Support" <noreply@maizban.com>',
      to: email,
      subject: 'Maizban Password Reset OTP',
      text: `Your password reset code is ${otp}. It will expire in 10 minutes.`
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (err) {
    console.error('OTP email send failed:', err);
    return false;
  }
}

async function sendBookingEmail(email, booking) {
  try {
    // For demo purposes, we'll use Ethereal (fake SMTP) for testing
    // In production, replace with real SMTP settings
    const transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: 'swnzo6nwxc4foryt@ethereal.email', // Ethereal test account
        pass: 'Z14rrcD3eqanY5PQUJ' // Ethereal test password
      }
    });

    const confirmationNumber = 'BK' + Date.now();
    const menuItems = booking.menu && booking.menu.length > 0 
      ? booking.menu.map(item => `${item.name} x${item.quantity} - ₹${item.price * item.quantity}`).join('\n')
      : 'No pre-booked items';
    
    const emailContent = `
Dear ${booking.name || 'Guest'},

Your table reservation has been confirmed!

Confirmation Number: ${confirmationNumber}
Restaurant: Maizban

BOOKING DETAILS:
Date: ${booking.date}
Time: ${booking.time}
Number of Guests: ${booking.people}

PRE-BOOKED ITEMS:
${menuItems}

IMPORTANT: Please arrive at the restaurant within 1 hour of your booking time.
If you're unable to arrive, please cancel your booking to free up the table for other guests.

If you need to cancel or modify your booking, contact us immediately.

Thank you for choosing Maizban. We look forward to serving you!

Best regards,
Maizban Restaurant Management System
    `;

    // Send actual email
    const mailOptions = {
      from: '"Maizban Restaurant" <noreply@maizban.com>',
      to: email,
      subject: `Maizban - Booking Confirmation ${confirmationNumber}`,
      text: emailContent
    };

    const info = await transporter.sendMail(mailOptions);
    
    // Also save to log file for backup
    const logEntry = `\n\n===== BOOKING CONFIRMATION EMAIL SENT =====\nTo: ${email}\nDate: ${new Date().toLocaleString()}\nConfirmation: ${confirmationNumber}\nEthereal URL: ${nodemailer.getTestMessageUrl(info)}\n${emailContent}`;
    fs.appendFileSync(path.join(__dirname, 'bookings-log.txt'), logEntry);
    
    console.log(`📧 Booking confirmation email SENT to: ${email}`);
    console.log(`Confirmation Number: ${confirmationNumber}`);
    console.log(`Test email URL: ${nodemailer.getTestMessageUrl(info)}`);
    return { success: true, confirmationNumber, testUrl: nodemailer.getTestMessageUrl(info) };
  } catch (err) {
    console.error('Email sending error:', err);
    
    // Fallback: just log to file if email fails
    try {
      const confirmationNumber = 'BK' + Date.now();
      const menuItems = booking.menu && booking.menu.length > 0 
        ? booking.menu.map(item => `${item.name} x${item.quantity} - ₹${item.price * item.quantity}`).join('\n')
        : 'No pre-booked items';
      
      const emailContent = `
Dear ${booking.name || 'Guest'},

Your table reservation has been confirmed!

Confirmation Number: ${confirmationNumber}
Restaurant: Maizban

BOOKING DETAILS:
Date: ${booking.date}
Time: ${booking.time}
Number of Guests: ${booking.people}

PRE-BOOKED ITEMS:
${menuItems}

IMPORTANT: Please arrive at the restaurant within 1 hour of your booking time.
If you're unable to arrive, please cancel your booking to free up the table for other guests.

If you need to cancel or modify your booking, contact us immediately.

Thank you for choosing Maizban. We look forward to serving you!

Best regards,
Maizban Restaurant Management System
      `;

      const logEntry = `\n\n===== BOOKING CONFIRMATION EMAIL (LOGGED ONLY - SEND FAILED) =====\nTo: ${email}\nDate: ${new Date().toLocaleString()}\nConfirmation: ${confirmationNumber}\nError: ${err.message}\n${emailContent}`;
      fs.appendFileSync(path.join(__dirname, 'bookings-log.txt'), logEntry);
      
      console.log(`⚠️ Email sending failed, logged to file: ${email}`);
      return { success: false, confirmationNumber, error: err.message };
    } catch (logErr) {
      console.error('Even logging failed:', logErr);
      return { success: false };
    }
  }
}

connectDB();

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  // Serve static files
  if (pathname.startsWith('/public/')) {
    const filePath = path.join(__dirname, pathname.slice(1));
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('File not found');
        return;
      }
      const ext = path.extname(filePath);
      const contentType = {
        '.html': 'text/html',
        '.css': 'text/css',
        '.js': 'text/javascript',
        '.png': 'image/png',
        '.jpg': 'image/jpeg'
      }[ext] || 'text/plain';
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    });
    return;
  }

  // API routes
  if (pathname === '/api/menu' && req.method === 'GET') {
    const db = getDb();
    if (db) {
      const menu = db.collection('menu');
      const items = await menu.find({}).toArray();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(items));
    } else {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(defaultMenu));
    }
  } else if (pathname === '/api/gallery' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(defaultGallery));
  } else if (pathname === '/api/bookings' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      try {
        const booking = JSON.parse(body);
        const bookingId = 'BK' + Date.now();
        booking._id = bookingId;
        booking.timestamp = new Date();
        booking.status = 'confirmed';

        const db = getDb();
        
        // Try to save to database first
        if (db) {
          try {
            const bookings = db.collection('bookings');
            await bookings.insertOne(booking);
            console.log('✅ Booking saved to database:', bookingId);
          } catch (dbErr) {
            console.log('⚠️ Database save failed, using in-memory storage:', dbErr.message);
            inMemoryBookings.push(booking);
          }
        } else {
          // Save to in-memory array when database unavailable
          inMemoryBookings.push(booking);
          console.log('💾 Booking saved to in-memory storage (MongoDB offline):', bookingId);
        }

        // Send booking confirmation email
        const emailResult = await sendBookingEmail(booking.email, booking);
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
          success: true, 
          bookingId: bookingId,
          message: 'Booking confirmed! Check your email for confirmation.',
          emailSent: emailResult.success
        }));
      } catch (err) {
        console.error('Booking creation error:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, message: 'Error creating booking' }));
      }
    });
  } else if (pathname === '/api/bookings' && req.method === 'GET') {
    const db = getDb();
    if (!db) {
      // Return in-memory bookings when database unavailable
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(inMemoryBookings));
      return;
    }
    const bookings = db.collection('bookings');
    const allBookings = await bookings.find({}).toArray();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(allBookings));
  } else if (pathname === '/api/booking' && req.method === 'GET') {
    // Return a single booking by id, used on the booking confirmation page.
    const id = parsedUrl.query.id;
    if (!id) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: 'Booking id required' }));
      return;
    }
    const db = getDb();
    let booking;
    if (db) {
      const bookings = db.collection('bookings');
      booking = await bookings.findOne({ _id: id });
    } else {
      booking = inMemoryBookings.find(b => b._id === id);
    }
    if (!booking) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: 'Booking not found' }));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(booking));
  } else if (pathname === '/api/settings/scanner' && req.method === 'GET') {
    const imageUrl = await getScannerImage();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ imageUrl }));
  } else if (pathname === '/api/settings/scanner' && req.method === 'PUT') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      const { imageUrl } = JSON.parse(body);
      scannerSetting = imageUrl || scannerSetting;
      const db = getDb();
      if (db) {
        const settings = db.collection('settings');
        await settings.updateOne({ key: 'scannerImage' }, { $set: { value: scannerSetting } }, { upsert: true });
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true }));
    });
  } else if (pathname === '/api/my-bookings' && req.method === 'GET') {
    const email = parsedUrl.query.email;
    if (!email) {
      res.writeHead(400);
      res.end(JSON.stringify({ success: false, message: 'Email required' }));
      return;
    }
    const db = getDb();
    const bookings = db ? db.collection('bookings') : null;
    const userBookings = db ? await bookings.find({ email }).toArray() : inMemoryBookings.filter(b => b.email === email);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(userBookings));
  } else if (pathname === '/api/login' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      const { email, password } = JSON.parse(body);
      const user = await getUserByEmail(email);
      if (!user || user.password !== password) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, message: 'Invalid email or password' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, name: user.name || '', email: user.email }));
    });
  } else if (pathname === '/api/signup' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      const { email, name, password } = JSON.parse(body);
      if (!email || !name || !password) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, message: 'All fields are required' }));
        return;
      }
      const existing = await getUserByEmail(email);
      if (existing) {
        res.writeHead(409, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, message: 'Email already registered' }));
        return;
      }
      const user = { email, name, password };
      await saveUser(user);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, name, email }));
    });
  } else if (pathname === '/api/password-reset/request' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      const { email } = JSON.parse(body);
      const user = await getUserByEmail(email);
      if (!user) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, message: 'No account found for that email' }));
        return;
      }
      const otp = String(Math.floor(100000 + Math.random() * 900000));
      await saveOtpCode(email, otp);
      const sent = await sendOtpEmail(email, otp);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, emailSent: sent }));
    });
  } else if (pathname === '/api/password-reset/complete' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      const { email, otp, newPassword } = JSON.parse(body);
      if (!await verifyOtpCode(email, otp)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, message: 'Invalid or expired OTP' }));
        return;
      }
      await updateUserPassword(email, newPassword);
      await deleteOtpCode(email);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true }));
    });
  } else if (pathname === '/api/admin/login' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      const { username, password } = JSON.parse(body);
      if (username === 'admin' && password === 'secret') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
      } else {
        res.writeHead(401);
        res.end(JSON.stringify({ success: false }));
      }
    });
  } else if (pathname === '/api/menu' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      const item = JSON.parse(body);
      const db = getDb();
      if (!db) {
        res.writeHead(503, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, message: 'Menu update unavailable' }));
        return;
      }
      const menu = db.collection('menu');
      await menu.insertOne(item);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true }));
    });
  } else if (pathname.startsWith('/api/menu/') && req.method === 'PUT') {
    const id = pathname.split('/')[3];
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      const update = JSON.parse(body);
      const db = getDb();
      if (!db) {
        res.writeHead(503, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, message: 'Menu update unavailable' }));
        return;
      }
      const menu = db.collection('menu');
      await menu.updateOne({ _id: new ObjectId(id) }, { $set: update });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true }));
    });
  } else if (pathname.startsWith('/api/menu/') && req.method === 'DELETE') {
    const id = pathname.split('/')[3];
    const db = getDb();
    if (!db) {
      res.writeHead(503, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, message: 'Menu delete unavailable' }));
      return;
    }
    const menu = db.collection('menu');
    await menu.deleteOne({ _id: new ObjectId(id) });
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true }));
  } else if (pathname === '/api/bookings' && req.method === 'PUT') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      const { id, reason } = JSON.parse(body);
      const db = getDb();
      if (!db) {
        const booking = inMemoryBookings.find(item => item._id === id);
        if (booking) {
          booking.status = 'cancelled';
          booking.reason = reason;
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, message: 'Booking cancelled in-memory' }));
        return;
      }
      const bookings = db.collection('bookings');
      // Use the string ID directly as stored in the POST route (e.g., BK123456)
      await bookings.updateOne({ _id: id }, { $set: { status: 'cancelled', reason } });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true }));
    });
  } else if (pathname.startsWith('/api/bookings/') && req.method === 'DELETE') {
    const id = pathname.split('/')[3] || pathname.split('/')[2];
    const db = getDb();
    if (db) {
      const bookings = db.collection('bookings');
      await bookings.deleteOne({ _id: id });
    } else {
      inMemoryBookings = inMemoryBookings.filter(booking => booking._id !== id);
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true }));
  } else {
    // Default to index.html
    fs.readFile(path.join(__dirname, 'public', 'index.html'), (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('File not found');
      } else {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(data);
      }
    });
  }
});

server.listen(3000, () => {
  console.log('Server running on port 3000');
});