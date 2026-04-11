# Restaurant Management System

A simple restaurant management system built with HTML, CSS, JavaScript for the frontend and Node.js for the backend, using MongoDB for data storage.

## Features

- Home page with restaurant photos, table booking option, reviews, and footer
- Navbar with links to Home, Menu, Login, and Admin
- Menu page with food items, images, add/remove functionality, and cart
- Table booking page with date, time, number of people, and optional pre-booking menu
- Login page with email login and skip option
- Admin page with secret login, bookings management, and menu management

## Setup

1. Install dependencies: `npm install`
2. Replace `YOUR_MONGODB_CONNECTION_STRING` in `server.js` with your MongoDB connection string.
3. Run the server: `npm start`
4. Open `http://localhost:3000` in your browser.

## MongoDB Setup

You need a MongoDB account. Get your connection string from MongoDB Atlas or your local MongoDB instance and replace the placeholder in `server.js`.

## Admin Access

Username: admin
Password: secret

## Note

Images are placeholder URLs. Replace with actual images as needed.