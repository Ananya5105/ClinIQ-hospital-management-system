function ensureAuth() {
  const token = localStorage.getItem("token");

  if (!token) {
    window.location.replace("login.html");
  }
}

function getAuthHeaders() {
  const token = localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  };
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  window.location.replace("login.html");
}
