const LOCAL_API_URL = "http://localhost:5000";
const API_URL = import.meta.env.VITE_API_URL || LOCAL_API_URL;

const defaultOpts = (body = {}) => ({
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify(body)
});

export const loginUser = async (email, password) => {
  const res = await fetch(`${API_URL}/api/v1/auth/login`, {
    method: "POST",
    ...defaultOpts({ email, password })
  });
  return res.json();
};

export const registerUser = async (name, email, password, organization) => {
  const res = await fetch(`${API_URL}/api/v1/auth/register`, {
    method: "POST",
    ...defaultOpts({ name, email, password, organization })
  });
  return res.json();
};

export const forgotPassword = async (email) => {
  const res = await fetch(`${API_URL}/api/v1/auth/forgot`, {
    method: "POST",
    ...defaultOpts({ email })
  });
  return res.json();
};

export const resetPassword = async (token, newPassword) => {
  const res = await fetch(`${API_URL}/api/v1/auth/reset`, {
    method: "POST",
    ...defaultOpts({ token, newPassword })
  });
  return res.json();
};

export const saveToken = (token, user) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};
