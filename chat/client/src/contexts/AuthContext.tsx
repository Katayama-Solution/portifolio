import {
  createContext,
  useContext,
  useEffect,
  useState,
  // 1. Corrigido: Importando como tipo para respeitar o verbatimModuleSyntax
  type ReactNode,
} from "react";

export interface User {
  id: string | number;
  name: string;
  email: string;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (userData: User, token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean; // Adicionado para controle de inicialização
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true); // Inicializa como true

  useEffect(() => {
    const savedUser = localStorage.getItem("@ConnectDesk:user");
    const savedToken = localStorage.getItem("@ConnectDesk:token");

    if (savedUser && savedToken) {
      try {
        setUser(JSON.parse(savedUser));
        setToken(savedToken);
      } catch (error) {
        console.error("Erro ao restaurar sessão:", error);
        localStorage.clear();
      }
    }

    // Finaliza o carregamento após verificar o localStorage
    setLoading(false);
  }, []);

  const login = (userData: User, token: string) => {
    setUser(userData);
    setToken(token);
    localStorage.setItem("@ConnectDesk:user", JSON.stringify(userData));
    localStorage.setItem("@ConnectDesk:token", token);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("@ConnectDesk:user");
    localStorage.removeItem("@ConnectDesk:token");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAuthenticated: !!token,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context)
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  return context;
};
