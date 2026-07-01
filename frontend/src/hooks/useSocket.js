import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useSelector } from 'react-redux';

const SOCKET_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5001';

export const useSocket = () => {
  const token = useSelector((state) => state.auth.accessToken);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!token) return undefined;

    const instance = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
    });

    setSocket(instance);
    return () => {
      instance.disconnect();
    };
  }, [token]);

  return socket;
};
