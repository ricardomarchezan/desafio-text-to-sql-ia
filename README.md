# 📊 Assistente de Inteligência de Dados (Text-to-SQL)

Este projeto é uma aplicação full-stack que integra Inteligência Artificial Generativa (LLMs) com um banco de dados relacional. O objetivo é permitir que usuários façam perguntas de negócios em linguagem natural, que são convertidas de forma segura em consultas SQL (Text-to-SQL), executadas no banco e apresentadas em um Dashboard Dinâmico.

## 🛠️ Tecnologias Utilizadas

* **Backend:** Python 3, FastAPI, Uvicorn, Pydantic.
* **Frontend:** React, Next.js (App Router), Tailwind CSS.
* **Banco de Dados:** SQLite (nativo).
* **IA Generativa:** Google Gemini API (SDK `google-generativeai`).
* **Visualização de Dados:** Recharts e Lucide React.

## ⚙️ Arquitetura e Decisões Técnicas

1.  **Separação de Responsabilidades:** O projeto adota uma arquitetura desacoplada. O backend atua como uma API RESTful isolada, enquanto o frontend gerencia exclusivamente o estado da interface e a renderização dinâmica.
2.  **Segurança e Mitigação de Riscos:** A execução de SQL gerado por IA apresenta riscos de *Prompt Injection*. O sistema implementa uma validação rigorosa (Regex e verificação de palavras-chave) na camada de banco de dados (`database.py`) para permitir **estritamente comandos de leitura (`SELECT`)**. Comandos destrutivos (`DROP`, `DELETE`, `UPDATE`) são bloqueados antes da execução.
3.  **Engenharia de Prompt:** O LLM recebe o DDL (Data Definition Language) do banco como contexto via `System Prompt`. A saída é forçada estritamente para o formato JSON (`response_mime_type="application/json"`), garantindo previsibilidade para o *parser* do backend.
4.  **Dashboard Dinâmico:** O frontend possui um motor de inferência visual. Se a resposta contiver um valor único, renderiza um Card de Métrica (KPI). Se contiver múltiplas linhas, renderiza automaticamente um Gráfico de Barras pareado com uma Tabela formatada.

---

## 🚀 Como Executar o Projeto Localmente

### Pré-requisitos
* [Python 3.9+](https://www.python.org/downloads/) instalado.
* [Node.js 18+](https://nodejs.org/) instalado.
* Uma chave de API válida do Google Gemini.

### 1. Configurando o Backend (API)

Abra o terminal na raiz do projeto e siga os passos:

```bash
# Navegue até a pasta do backend
cd backend

# Crie e ative um ambiente virtual (Windows)
python -m venv venv
venv\Scripts\activate
# (No Mac/Linux use: source venv/bin/activate)

# Instale as dependências
pip install -r requirements.txt
# Caso não tenha o arquivo requirements.txt gerado, rode:
# pip install fastapi uvicorn google-generativeai python-dotenv pydantic
```

**Configuração das Variáveis de Ambiente:**
Dentro da pasta `backend`, crie um arquivo chamado `.env` e insira suas credenciais:
```env
DB_PATH=vendas_ficticias.db
GEMINI_API_KEY=sua_chave_de_api_aqui
```

**Iniciando o Servidor:**
```bash


# Inicie o servidor da API (rodará em [http://127.0.0.1:8000](http://127.0.0.1:8000))
uvicorn main:app --reload
```

A documentação interativa da API (Swagger) estará disponível em: `http://127.0.0.1:8000/docs`.

### 2. Configurando o Frontend (Interface Web)

Abra **outro terminal** na raiz do projeto e siga os passos:

```bash
# Navegue até a pasta do frontend
cd frontend

# Instale as dependências do Node
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

Acesse a interface da aplicação no seu navegador: **http://localhost:3000**

---

## 🧪 Exemplos de Uso (Testando a Aplicação)

Na interface do chat, experimente os seguintes cenários para testar a inteligência do sistema e a renderização dinâmica:

* **Métrica Simples:** *"Qual foi o faturamento total da loja?"* (Renderiza um Card KPI).
* **Filtro Específico:** *"Quantos itens foram vendidos usando Pix?"* (Renderiza um Card KPI).
* **Agrupamento:** *"Qual foi o total faturado por cada produto?"* (Renderiza Gráfico de Barras + Tabela).
* **Ranqueamento:** *"Quais foram as 3 formas de pagamento que mais geraram faturamento?"* (Renderiza Gráfico + Tabela com dados limitados e ordenados).

---

## 👨‍💻 Autor
Desenvolvido como desafio técnico para a vaga de Analisador de IA.