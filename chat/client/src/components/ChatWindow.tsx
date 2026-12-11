import { useEffect, useRef, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useSocket } from "../hooks/useSocket";
import { MessageInput } from "./MessageInput";

// Definimos uma interface para a mensagem para evitar o erro de 'any' implícito
interface Message {
  id: string;
  text: string;
  senderId: number | string;
  timestamp: Date;
}

export const ChatWindow = () => {
  const { user } = useAuth();

  // 1. Corrigido: O hook useSocket retorna 'on', 'emit', 'off' e 'isConnected'
  // 2. Corrigido: Usamos casting 'as string' ou fallback para evitar erro de undefined
  const { on, off, emit, isConnected } = useSocket("http://localhost:3000");

  const [messages, setMessages] = useState<Message[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Escutando mensagens do servidor
    // Corrigido: Tipamos o parâmetro 'msg' como Message
    on("receive_message", (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      off("receive_message");
    };
  }, [on, off]); // Adicionados como dependência

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (text: string) => {
    if (!user) return;

    const newMsg: Message = {
      id: Date.now().toString(),
      text,
      senderId: user.id,
      timestamp: new Date(),
    };

    // Corrigido: Usamos 'emit' em vez de 'sendMessage'
    emit("send_message", newMsg);

    // Opcional: Adicionar localmente para resposta instantânea
    setMessages((prev) => [...prev, newMsg]);
  };

  return (
    <div className="flex flex-col h-full bg-transparent">
      {/* Indicador de conexão opcional */}
      {!isConnected && (
        <div className="bg-red-500/10 text-red-500 text-[10px] text-center py-1">
          Desconectado do servidor...
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.senderId === user?.id ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[70%] px-4 py-2 rounded-2xl shadow-sm ${
                m.senderId === user?.id
                  ? "bg-blue-600 text-white rounded-tr-none"
                  : "bg-slate-800 text-slate-100 rounded-tl-none border border-white/5"
              }`}
            >
              <p className="text-sm leading-relaxed">{m.text}</p>
              <span className="text-[10px] opacity-50 block text-right mt-1">
                {new Date(m.timestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </div>
        ))}
        <div ref={scrollRef} />
      </div>
      <MessageInput onSendMessage={handleSend} />
    </div>
  );
};
