function ensureAuth() {
  if (!sessionStorage.getItem("loggedIn") || !sessionStorage.getItem("authToken")) {
    window.location.replace("login.html");
  }
}

function getAuthHeaders() {
  const token = sessionStorage.getItem("authToken");
  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  };
}

function logout() {
  sessionStorage.clear();
  window.location.replace("login.html");
}
