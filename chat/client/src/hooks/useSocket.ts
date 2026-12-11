import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

export const useSocket = (serverUrl: string) => {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Inicializa a conexão
    const socket = io(serverUrl, {
      transports: ["websocket"], // Força o uso de Websockets para melhor performance
    });

    socketRef.current = socket;

    socket.on("connect", () => setIsConnected(true));
    socket.on("disconnect", () => setIsConnected(false));

    // Cleanup: Desconecta ao desmontar o componente
    return () => {
      socket.disconnect();
    };
  }, [serverUrl]);

  const emit = (event: string, ...args: any[]) => {
    socketRef.current?.emit(event, ...args);
  };

  const on = (event: string, callback: (...args: any[]) => void) => {
    socketRef.current?.on(event, callback);
  };

  const off = (event: string) => {
    socketRef.current?.off(event);
  };

  return { isConnected, emit, on, off, socketId: socketRef.current?.id };
};
