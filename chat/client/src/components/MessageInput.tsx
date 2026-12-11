import { Paperclip, Send } from "lucide-react";
import { useRef, useState } from "react";

export const MessageInput = ({
  onSendMessage,
}: {
  onSendMessage: (text: string) => void;
}) => {
  const [message, setMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (message.trim()) {
      onSendMessage(message);
      setMessage("");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 bg-slate-900 border-t border-slate-800 flex items-center gap-3"
    >
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="p-2 text-slate-400 hover:text-blue-400"
      >
        <Paperclip size={22} />
      </button>
      <input type="file" ref={fileInputRef} className="hidden" />
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Escreva uma mensagem..."
        className="flex-1 bg-slate-800 border-none rounded-full px-5 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none text-white"
      />
      <button
        type="submit"
        disabled={!message.trim()}
        className="p-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-full text-white"
      >
        <Send size={20} />
      </button>
    </form>
  );
};
