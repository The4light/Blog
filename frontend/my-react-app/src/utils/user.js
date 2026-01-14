// src/utils/user.js
export const getCurrentUserId = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return String(payload.id); // Always return string
  } catch {
    return null;
  }
};

export const isOwner = (resourceAuthorId) => {
  const current = getCurrentUserId();
  if (!current || !resourceAuthorId) return false;
  return String(resourceAuthorId) === current;
};