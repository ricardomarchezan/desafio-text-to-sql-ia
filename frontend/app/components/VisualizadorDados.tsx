import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';

type Props = {
  dados: any[];
};

export default function VisualizadorDados({ dados }: Props) {
  // Se não tem dados, não renderiza nada
  if (!dados || dados.length === 0) return null;

  // Extrai os nomes das colunas (ex: ['produto', 'total'])
  const colunas = Object.keys(dados[0]);

  // CENÁRIO 1: Métrica Única (Ex: Total de vendas no Pix)
  // Se o banco retornou apenas 1 linha e 1 coluna
  if (dados.length === 1 && colunas.length === 1) {
    const nomeDaMetrica = colunas[0];
    const valor = dados[0][nomeDaMetrica];
    
    // Tenta formatar como moeda se for um número
    const valorFormatado = typeof valor === 'number' 
      ? valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
      : valor;

    return (
      <div className="mt-4 bg-indigo-50 border border-indigo-100 rounded-xl p-6 text-center shadow-sm w-64">
        <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">
          {nomeDaMetrica.replace(/_/g, ' ')}
        </h4>
        <p className="text-3xl font-extrabold text-indigo-700">
          {valorFormatado}
        </p>
      </div>
    );
  }

  // CENÁRIO 2: Múltiplas linhas (Ex: Total por produto)
  // Define o Eixo X (geralmente a primeira coluna, texto) e Eixo Y (a segunda coluna, número)
  const eixoX = colunas[0];
  const eixoY = colunas.length > 1 ? colunas[1] : colunas[0];

  return (
    <div className="mt-4 flex flex-col gap-6 w-full">
      
      {/* Gráfico Dinâmico */}
      {dados.length > 1 && colunas.length > 1 && (
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm h-72 w-full">
          <h4 className="text-sm font-semibold text-gray-600 mb-4 text-center">Visão Gráfica</h4>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dados} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey={eixoX} tick={{ fill: '#6B7280', fontSize: 12 }} />
              <YAxis tick={{ fill: '#6B7280', fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey={eixoY} fill="#4F46E5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Tabela de Dados (Sempre visível para múltiplas linhas) */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-600">
            <thead className="bg-gray-50 text-gray-700 uppercase text-xs font-semibold">
              <tr>
                {colunas.map((coluna) => (
                  <th key={coluna} className="px-6 py-3 border-b border-gray-200">
                    {coluna.replace(/_/g, ' ')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dados.map((linha, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  {colunas.map((coluna) => (
                    <td key={coluna} className="px-6 py-4 whitespace-nowrap">
                      {/* Se for número, exibe formatado bonitinho */}
                      {typeof linha[coluna] === 'number' 
                        ? linha[coluna].toLocaleString('pt-BR') 
                        : linha[coluna]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}