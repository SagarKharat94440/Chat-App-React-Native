import { API_BASE_URL } from '../config';

/**
 * Centralized API service for all HTTP calls to the backend.
 * Keeps fetch logic out of components for cleaner code.
 */
const api = {
  // ─── Auth ────────────────────────────────────────────

  /** Register a new user account */
  register: async (username, password) => {
    const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed');
    return data;
  },

  /** Log in with existing credentials */
  login: async (username, password) => {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');
    return data;
  },

  // ─── Rooms ───────────────────────────────────────────

  /** Fetch all available chat rooms */
  getRooms: async () => {
    const res = await fetch(`${API_BASE_URL}/api/rooms`);
    if (!res.ok) throw new Error('Failed to load rooms');
    return res.json();
  },

  /** Create a new chat room */
  createRoom: async (name) => {
    const res = await fetch(`${API_BASE_URL}/api/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create room');
    return data;
  },

  // ─── Messages ────────────────────────────────────────

  /** Fetch message history for a specific room */
  getMessages: async (roomId) => {
    const res = await fetch(`${API_BASE_URL}/api/messages/${roomId}`);
    if (!res.ok) throw new Error('Failed to load messages');
    return res.json();
  },
};

export default api;
