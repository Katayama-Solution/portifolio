import axios from "axios";
import { Lock, Mail, User, UserPlus } from "lucide-react";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:3000/api/signup", formData);
      alert("Conta criada com sucesso! Faça login.");
      navigate("/login");
    } catch (error: any) {
      alert(error.response?.data?.error || "Erro ao cadastrar.");
    }
  };

  return (
    <div className="flex min-h-full items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-sidebar p-8 shadow-2xl ring-1 ring-white/10">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-500">
            <UserPlus size={28} />
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white">
            Criar Conta
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Junte-se à nossa comunidade
          </p>
        </div>

        <form className="mt-8 space-y-4" onSubmit={handleRegister}>
          <div className="relative">
            <User className="absolute top-3 left-3 text-slate-500" size={20} />
            <input
              type="text"
              required
              className="w-full rounded-lg bg-bg-dark border-none py-3 pl-10 pr-4 text-white placeholder-slate-500 focus:ring-2 focus:ring-primary outline-none transition-all"
              placeholder="Nome completo"
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />
          </div>
          <div className="relative">
            <Mail className="absolute top-3 left-3 text-slate-500" size={20} />
            <input
              type="email"
              required
              className="w-full rounded-lg bg-bg-dark border-none py-3 pl-10 pr-4 text-white placeholder-slate-500 focus:ring-2 focus:ring-primary outline-none transition-all"
              placeholder="Seu melhor e-mail"
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
          </div>
          <div className="relative">
            <Lock className="absolute top-3 left-3 text-slate-500" size={20} />
            <input
              type="password"
              required
              className="w-full rounded-lg bg-bg-dark border-none py-3 pl-10 pr-4 text-white placeholder-slate-500 focus:ring-2 focus:ring-primary outline-none transition-all"
              placeholder="Crie uma senha forte"
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-primary py-3 px-4 text-sm font-semibold text-white hover:bg-primary-hover transition-all active:scale-95 mt-4"
          >
            Finalizar Cadastro
          </button>
        </form>

        <p className="text-center text-sm text-slate-400">
          Já tem conta?{" "}
          <Link
            to="/login"
            className="font-medium text-primary hover:text-primary-hover transition-colors"
          >
            Voltar para o login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
