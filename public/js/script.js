function updateNavBar() {
  const loggedIn = localStorage.getItem('loggedIn');
  const adminLoggedIn = localStorage.getItem('admin-logged-in') === 'true';
  const loginLinks = document.querySelectorAll('[id^="login-link"]');
  const logoutLinks = document.querySelectorAll('[id^="logout-link"]');
  const myBookingsLinks = document.querySelectorAll('[id^="my-bookings-link"]');
  const adminLinks = document.querySelectorAll('#admin-link');

  const showUserLinks = loggedIn && loggedIn !== 'guest';

  loginLinks.forEach(link => link.style.display = showUserLinks ? 'none' : 'block');
  logoutLinks.forEach(link => link.style.display = showUserLinks ? 'block' : 'none');
  myBookingsLinks.forEach(link => link.style.display = showUserLinks ? 'block' : 'none');

  adminLinks.forEach(link => {
    if (!adminLoggedIn && showUserLinks) {
      link.style.display = 'none';
    } else {
      link.style.display = 'block';
    }
  });
}

function logout() {
  localStorage.removeItem('loggedIn');
  localStorage.removeItem('admin-logged-in');
  localStorage.removeItem('userName');
  localStorage.removeItem('cart');
  window.location.href = '/public/index.html';
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function clearFieldError(id) {
  const el = document.getElementById(id);
  if (el) el.textContent = '';
}

function clearFieldErrors(...ids) {
  ids.forEach(clearFieldError);
}
