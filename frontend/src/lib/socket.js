import { io } from 'socket.io-client';
import { authStorage } from '../utils/authStorage';

let socket;
const rawApiBase = import.meta.env.VITE_API_BASE?.trim();
const socketBaseUrl = rawApiBase ? rawApiBase.replace(/\/+$/, '') : undefined;

export function getSocket() {
  if (!socket) {
    const token = authStorage.get();
    socket = io(socketBaseUrl, {
      autoConnect: true,
      transports: ['websocket', 'polling'],
      auth: { token },
    });
  }
  return socket;
}

export function refreshSocketToken() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
