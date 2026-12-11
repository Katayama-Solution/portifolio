import axios from "axios";
import { Circle, Hash, LogOut, Paperclip, Send, Users } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import MessageSkeleton from "../components/MessageSkeleton";
import { useSocket } from "../hooks/useSocket";

interface Message {
  sender_name: string;
  content: string;
  time: string;
  file_url?: string;
  userId: number;
}

interface UserOnline {
  id: string;
  name: string;
  userId: number;
  status: string;
}

const ChatPage = () => {
  const navigate = useNavigate();
  const { on, emit, isConnected } = useSocket("http://localhost:3000");

  // Estados
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<UserOnline[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [myStatus, setMyStatus] = useState("Disponível");

  // Refs
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Dados do usuário (LocalStorage)
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) navigate("/login");

    // Identificação no servidor
    emit("login", user.name, user.id);

    // Ouvinte: Carregar Histórico
    on("load history", (history: Message[]) => {
      setMessages(history);
      // Simula um loading para o efeito de Skeleton aparecer
      setTimeout(() => setIsLoading(false), 1000);
    });

    // Ouvinte: Novas Mensagens
    on("chat message", (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    // Ouvinte: Lista de Usuários
    on("user list", (userList: UserOnline[]) => {
      setUsers(userList);
    });

    return () => {
      // Eventos são limpos no hook useSocket
    };
  }, [token, navigate]);

  // Scroll automático sempre que as mensagens mudarem
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    emit("chat message", inputText, time, user.id);
    setInputText("");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("anexo", file);

    const uploadPromise = axios.post(
      "http://localhost:3000/api/upload",
      formData,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    toast.promise(uploadPromise, {
      loading: "Enviando arquivo...",
      success: "Arquivo enviado!",
      error: "Erro no upload.",
    });

    try {
      await uploadPromise;
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    toast.success("Sessão encerrada");
    navigate("/login");
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-bg-dark text-slate-200">
      {/* Sidebar - Fixa no desktop, oculta no mobile (pode ser melhorada com um drawer) */}
      <aside className="hidden lg:flex w-80 flex-col bg-sidebar border-r border-white/5 shadow-2xl">
        <div className="p-6 bg-black/20 flex justify-between items-center border-b border-white/5">
          <div className="flex items-center gap-3">
            <div
              className={`h-3 w-3 rounded-full animate-pulse ${isConnected ? "bg-emerald-500 shadow-[0_0_12px_#10b981]" : "bg-red-500"}`}
            />
            <span className="font-bold text-xl tracking-tight text-white">
              NexusChat
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-red-400 transition-all"
          >
            <LogOut size={18} />
          </button>
        </div>

        {/* Lista de Usuários */}
        <div className="grow overflow-y-auto p-4 custom-scrollbar">
          <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-4 px-2">
            <Users size={12} /> Online agora — {users.length}
          </div>
          <div className="space-y-1">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all group border border-transparent hover:border-white/5"
              >
                <div className="relative">
                  <div className="h-10 w-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center font-bold text-primary">
                    {u.name[0]?.toUpperCase()}
                  </div>
                  <Circle
                    size={10}
                    fill={u.status === "Disponível" ? "#10b981" : "#f59e0b"}
                    className="absolute bottom-0 right-0 border-2 border-sidebar rounded-full text-transparent"
                  />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-200">
                    {u.name} {u.userId === user.id && "(Você)"}
                  </div>
                  <div className="text-[11px] text-slate-500">{u.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Status Picker */}
        <div className="p-4 bg-black/20 border-t border-white/5">
          <select
            value={myStatus}
            onChange={(e) => {
              setMyStatus(e.target.value);
              emit("update status", e.target.value);
              toast(`Status: ${e.target.value}`, { icon: "👤" });
            }}
            className="w-full bg-bg-dark border border-white/10 rounded-xl p-2.5 text-xs font-medium outline-none focus:ring-2 focus:ring-primary/50 transition-all cursor-pointer"
          >
            <option value="Disponível">🟢 Disponível</option>
            <option value="Ocupado">🔴 Ocupado</option>
            <option value="Ausente">🟡 Ausente</option>
          </select>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="grow flex flex-col min-w-0 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent">
        {/* Header Mobile/Chat Info */}
        <header className="h-16 flex items-center px-6 border-b border-white/5 bg-sidebar/50 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <Hash size={18} className="text-primary" />
            <span className="font-semibold text-white">Geral</span>
          </div>
        </header>

        {/* Messages Container */}
        <div className="grow overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {isLoading
            ? // Exibe 4 Skeletons enquanto carrega
              Array.from({ length: 4 }).map((_, i) => (
                <MessageSkeleton key={i} isMine={i % 2 !== 0} />
              ))
            : messages.map((msg, idx) => {
                const isMine = msg.userId === user.id;
                return (
                  <div
                    key={idx}
                    className={`flex w-full animate-in fade-in slide-in-from-bottom-2 duration-300 ${isMine ? "justify-end" : "justify-start"}`}
                  >
                    <div className={`max-w-[75%] lg:max-w-[55%]`}>
                      <div
                        className={`text-[10px] mb-1 px-1 font-bold text-slate-500 tracking-wide ${isMine ? "text-right" : "text-left"}`}
                      >
                        {msg.sender_name.toUpperCase()} • {msg.time}
                      </div>
                      <div
                        className={`
                      p-4 rounded-2xl shadow-lg text-sm leading-relaxed
                      ${
                        isMine
                          ? "bg-primary text-white rounded-tr-none"
                          : "bg-sidebar text-slate-200 rounded-tl-none border border-white/10"
                      }
                    `}
                      >
                        {msg.content}
                        {msg.file_url && (
                          <a
                            href={`http://localhost:3000${msg.file_url}`}
                            target="_blank"
                            rel="noreferrer"
                            className={`mt-3 flex items-center gap-3 p-3 rounded-xl bg-black/20 hover:bg-black/40 transition-all border border-white/5 no-underline ${isMine ? "text-white" : "text-primary"}`}
                          >
                            <Paperclip size={16} />
                            <span className="text-xs font-semibold truncate">
                              Ver anexo enviado
                            </span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
          <div ref={scrollRef} />
        </div>

        {/* Input Form */}
        <div className="p-6 bg-linear-to-t from-bg-dark to-transparent">
          <form
            onSubmit={handleSendMessage}
            className="max-w-5xl mx-auto flex items-center gap-2 bg-sidebar p-2 rounded-2xl border border-white/10 focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10 transition-all shadow-2xl"
          >
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              onChange={handleFileUpload}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-3 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-xl transition-all"
            >
              <Paperclip size={22} />
            </button>
            <input
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Envie uma mensagem para #geral..."
              className="grow bg-transparent border-none outline-none text-slate-200 px-2 placeholder:text-slate-600 font-medium"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="p-3 bg-primary text-white rounded-xl hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-primary/20 active:scale-95"
            >
              <Send size={20} />
            </button>
          </form>
          <p className="text-[10px] text-center mt-3 text-slate-600">
            Dica: NexusChat utiliza WebSockets para mensagens em tempo real.
          </p>
        </div>
      </main>
    </div>
  );
};

export default ChatPage;
