import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

# Carrega as variáveis de ambiente (onde está a nossa chave da API)
load_dotenv()

# 1. Configuração da API do Google
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    raise ValueError("ERRO: Chave GEMINI_API_KEY não encontrada no arquivo .env")

genai.configure(api_key=api_key)

# 2. O Prompt de Sistema (A Engenharia de Prompt)
SYSTEM_PROMPT = """
Você é um Analista de Dados Sênior e especialista em banco de dados SQLite.
Sua tarefa é converter perguntas de negócios em linguagem natural para consultas SQL válidas.

Aqui está o esquema (DDL) do banco de dados que você está consultando:
<schema>
CREATE TABLE vendas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    data TEXT, -- Formato da data: 'YYYY-MM-DD'
    produto TEXT,
    valor_unidade REAL,
    quantidade INTEGER,
    total REAL,
    forma_pagamento TEXT,
    parcelado TEXT -- Valores possíveis: 'Sim' ou 'Não'
)
</schema>

REGRAS OBRIGATÓRIAS:
1. Retorne APENAS um objeto JSON válido.
2. O JSON deve conter exatamente duas chaves: "sql" e "explicacao".
3. A chave "sql" deve conter APENAS a query SQLite pronta para execução.
4. A query DEVE ser apenas de leitura (SELECT).
5. A chave "explicacao" deve conter uma síntese curta (máximo de 2 linhas) explicando o resultado.
"""

def gerar_sql_com_gemini(pergunta_usuario: str) -> dict:
    """
    Envia a pergunta do usuário para o Gemini e retorna um dicionário com o SQL e a explicação.
    """
    try:
        # 3. Configuração do Modelo
        # Usamos o modelo flash por ser mais rápido e ideal para tarefas diretas como text-to-SQL
        model = genai.GenerativeModel(
            model_name="gemini-3-flash-preview",
            system_instruction=SYSTEM_PROMPT,
            # Força a IA a devolver uma string puramente em formato JSON
            generation_config={"response_mime_type": "application/json"}
        )

        # 4. Chamada da API
        response = model.generate_content(pergunta_usuario)
        
        # 5. Transformando a resposta (string JSON) em um dicionário Python
        resultado_json = json.loads(response.text)
        
        return resultado_json

    except Exception as e:
        raise Exception(f"Erro ao processar a requisição com o Gemini: {e}")