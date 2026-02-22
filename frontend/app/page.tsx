"use client"; // Diz ao Next.js que este é um componente interativo (roda no navegador)

import { useState } from "react";
import { Send, Bot, User } from "lucide-react"; // Nossos ícones
import VisualizadorDados from "./components/VisualizadorDados";

// Tipagem para organizar as mensagens do chat
type Mensagem = {
  id: number;
  autor: "usuario" | "ia";
  texto: string;
  sql?: string;
  dados?: any[];
};

export default function Home() {
  const [pergunta, setPergunta] = useState("");
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [carregando, setCarregando] = useState(false);

  // Função que envia a pergunta para o nosso Backend (FastAPI)
  const enviarPergunta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pergunta.trim()) return;

    // 1. Adiciona a pergunta do usuário na tela imediatamente
    const novaMensagemUsuario: Mensagem = {
      id: Date.now(),
      autor: "usuario",
      texto: pergunta,
    };
    setMensagens((prev) => [...prev, novaMensagemUsuario]);
    setPergunta("");
    setCarregando(true);

    try {
      // 2. Faz a requisição HTTP para a nossa API na porta 8000
      const resposta = await fetch("http://127.0.0.1:8000/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pergunta: novaMensagemUsuario.texto }),
      });

      if (!resposta.ok) throw new Error("Falha na comunicação com a API");

      const dadosDaApi = await resposta.json();

      // 3. Adiciona a resposta da IA na tela
      const novaMensagemIA: Mensagem = {
        id: Date.now() + 1,
        autor: "ia",
        texto: dadosDaApi.explicacao,
        sql: dadosDaApi.sql_gerado,
        dados: dadosDaApi.dados,
      };
      setMensagens((prev) => [...prev, novaMensagemIA]);

    } catch (erro) {
      console.error(erro);
      // Tratamento de erro visual para o usuário
      setMensagens((prev) => [
        ...prev,
        { id: Date.now() + 1, autor: "ia", texto: "Desculpe, ocorreu um erro ao processar sua solicitação." }
      ]);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 font-sans">
      {/* Cabeçalho */}
      <header className="bg-blue-600 text-white p-4 shadow-md text-center">
        <h1 className="text-2xl font-bold">Assistente de Inteligência de Dados</h1>
        <p className="text-sm text-blue-100">Faça perguntas sobre suas vendas em linguagem natural</p>
      </header>

      {/* Área do Chat */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
        {mensagens.length === 0 && (
          <div className="text-center text-gray-400 mt-20">
            Nenhuma mensagem ainda. Faça sua primeira pergunta abaixo!
          </div>
        )}

        {mensagens.map((msg) => (
          <div key={msg.id} className={`flex ${msg.autor === "usuario" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-3xl rounded-xl p-4 shadow-sm flex gap-4 ${msg.autor === "usuario" ? "bg-blue-500 text-white" : "bg-white border border-gray-200 text-gray-800"}`}>
              <div className="mt-1">
                {msg.autor === "usuario" ? <User size={24} /> : <Bot size={24} className="text-blue-600" />}
              </div>
              <div className="flex flex-col gap-2 w-full">
                <span className="font-medium">{msg.autor === "usuario" ? "Você" : "Assistente"}</span>
                <p>{msg.texto}</p>
                
                {msg.autor === "ia" && msg.dados && (
  <VisualizadorDados dados={msg.dados} />
)}
              </div>
            </div>
          </div>
        ))}
        {carregando && <div className="text-gray-500 text-sm ml-12">O assistente está analisando os dados...</div>}
      </main>

      {/* Barra de Digitação */}
      <footer className="bg-white p-4 border-t border-gray-200 shadow-inner">
        <form onSubmit={enviarPergunta} className="max-w-4xl mx-auto flex gap-2">
          <input
            type="text"
            value={pergunta}
            onChange={(e) => setPergunta(e.target.value)}
            placeholder="Ex: Qual foi o total de vendas feitas no Pix?"
            className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
            disabled={carregando}
          />
          <button
            type="submit"
            disabled={carregando}
            className="bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400"
          >
            <Send size={24} />
          </button>
        </form>
      </footer>
    </div>
  );
}