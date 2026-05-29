const { fetchJSON, setToken, updateAuthLink, showMessage, API_BASE } = window.api;

const handleLogin = async (event) => {
  event.preventDefault();
  const email = document.querySelector('#email').value.trim();
  const password = document.querySelector('#password').value.trim();

  try {
    const data = await fetchJSON(`${API_BASE}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token);
    updateAuthLink();
    window.location.href = '/dashboard.html';
  } catch (error) {
    showMessage(error.message);
  }
};

const handleRegister = async (event) => {
  event.preventDefault();
  const name = document.querySelector('#name').value.trim();
  const email = document.querySelector('#email').value.trim();
  const password = document.querySelector('#password').value.trim();

  try {
    const data = await fetchJSON(`${API_BASE}/auth/register`, {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    setToken(data.token);
    updateAuthLink();
    window.location.href = '/dashboard.html';
  } catch (error) {
    showMessage(error.message);
  }
};

window.addEventListener('DOMContentLoaded', () => {
  updateAuthLink();

  const loginForm = document.querySelector('#login-form');
  const registerForm = document.querySelector('#register-form');

  if (loginForm) loginForm.addEventListener('submit', handleLogin);
  if (registerForm) registerForm.addEventListener('submit', handleRegister);
});
