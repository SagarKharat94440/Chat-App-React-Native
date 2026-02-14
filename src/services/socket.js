import { io } from 'socket.io-client';
import { SOCKET_URL } from '../config';

/**
 * Creates and returns a socket.io client instance.
 * We keep this in a service so the component only deals with
 * high-level events, not connection details.
 */
export const createSocket = () => {
  const socket = io(SOCKET_URL, {
    transports: ['websocket'], // prefer websocket on mobile for performance
    autoConnect: true,
  });
  return socket;
};
