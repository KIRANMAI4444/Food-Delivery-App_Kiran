import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Temporary debug logs
console.log('[SOCKET] URL is:', SOCKET_URL);
console.log('[SOCKET] AutoConnect is:', false);

export const socket = io(SOCKET_URL, {
  autoConnect: false,        // we connect manually after login
  withCredentials: true,
});

//connect and error logs
socket.on('connect', () => {
  console.log('[SOCKET] Connected! ID:', socket.id);
});

socket.on('connect_error', (err) => {
  console.error('[SOCKET] Connection Error:', err.message);
});
//these two socket.on functions to check logs

export const connectSocket = () => {
  //if (!socket.connected) socket.connect();
  //===========
  console.log('[SOCKET] connectSocket() was called');
  if (!socket.connected) {
    console.log('[SOCKET] Attempting to connect...');
    socket.connect();
  } else {
    console.log('[SOCKET] Already connected.');
  }
  //===========
};

export const disconnectSocket = () => {
  if (socket.connected) socket.disconnect();
};
