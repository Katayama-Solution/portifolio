import { LogOut } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export const Sidebar = () => {
  const { user, logout } = useAuth();

  return (
    <aside className="w-80 bg-slate-900 h-full flex flex-col border-r border-slate-800">
      <div className="p-4 border-b border-slate-800 flex justify-between items-center">
        <div>
          <h2 className="font-bold text-white">{user?.name}</h2>
          <span className="text-xs text-green-400">Online</span>
        </div>
        <button
          onClick={logout}
          className="p-2 text-slate-400 hover:text-red-400"
        >
          <LogOut size={20} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        <p className="text-sm text-slate-500 text-center mt-10">
          Nenhuma conversa ainda.
        </p>
      </div>
    </aside>
  );
};
