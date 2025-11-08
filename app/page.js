'use client'; // Necessário para usar 'useState' no App Router

import { useState } from 'react';

export default function Home() {
  // Estados para gerenciar o chat
  const [pergunta, setPergunta] = useState(''); // O que o usuário está digitando
  const [historico, setHistorico] = useState([]); // Lista de mensagens
  const [carregando, setCarregando] = useState(false); // Feedback de "carregando"

  const handleSubmit = async (e) => {
    e.preventDefault(); // Impede o refresh da página
    if (!pergunta) return; // Não envia se estiver vazio

    setCarregando(true);
    const perguntaAtual = pergunta;
    setPergunta(''); // Limpa o input

    // Adiciona a pergunta do usuário ao histórico
    setHistorico(prev => [...prev, { tipo: 'user', texto: perguntaAtual }]);

    // --- LÓGICA DA API (REAL) ---
    try {
      // Cole a URL do Passo 2 aqui e adicione /chat no final
      const URL_API = "https://agente-ia-backend-239286643811.us-central1.run.app/chat";

      const response = await fetch(URL_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ pergunta: perguntaAtual }),
      });

      if (!response.ok) {
        throw new Error('Falha ao buscar resposta da API');
      }

      const data = await response.json();

      // Adiciona a resposta da IA real ao histórico
      setHistorico(prev => [...prev, { tipo: 'ia', texto: data.resposta }]);

    } catch (error) {
      console.error(error);
      setHistorico(prev => [...prev, { tipo: 'ia', texto: 'Desculpe, não consegui me conectar ao meu cérebro.' }]);
    } finally {
      setCarregando(false);
    }
    // --- FIM DA LÓGICA DA API ---
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white">
      {/* Cabeçalho */}
      <header className="bg-gray-800 p-4 shadow-md">
        <h1 className="text-xl font-semibold">Agente Master (Noos)</h1>
      </header>

      {/* Área do Chat */}
      <main className="flex-1 overflow-y-auto p-4 space-y-4">
        {historico.map((msg, index) => (
          <div key={index} className={`flex ${msg.tipo === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`rounded-lg px-4 py-2 ${msg.tipo === 'user' ? 'bg-blue-600' : 'bg-gray-700'}`}>
              {msg.texto}
            </div>
          </div>
        ))}
        {carregando && (
          <div className="flex justify-start">
            <div className="rounded-lg px-4 py-2 bg-gray-700">
              Digitando...
            </div>
          </div>
        )}
      </main>

      {/* Área de Input */}
      <footer className="p-4 bg-gray-800">
        <form onSubmit={handleSubmit} className="flex space-x-2">
          <input
            type="text"
            value={pergunta}
            onChange={(e) => setPergunta(e.target.value)}
            placeholder="Digite sua pergunta..."
            className="flex-1 p-2 rounded-lg bg-gray-700 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={carregando}
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-500"
            disabled={carregando}
          >
            Enviar
          </button>
        </form>
      </footer>
    </div>
  );
}