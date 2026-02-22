import sqlite3
import re
import os
from dotenv import load_dotenv

# Carrega as variáveis do arquivo .env
load_dotenv()

# Pega o caminho do banco de dados definido no .env
DB_PATH = os.getenv("DB_PATH", "vendas_ficticias.db")

def executar_consulta_segura(query: str) -> list[dict]:
    """
    Executa uma consulta SQL no banco de dados de forma segura.
    Permite estritamente operações de leitura (SELECT).
    """
    # 1. Limpeza básica da string
    query_limpa = query.strip()
    
    # 2. Barreira Primária: Garante que a query COMEÇA com SELECT
    # A expressão regular (Regex) verifica se, ignorando espaços, a primeira palavra é SELECT
    if not re.match(r"(?i)^\s*SELECT", query_limpa):
        raise ValueError("Bloqueio de Segurança: Apenas consultas de leitura (SELECT) são permitidas.")
    
    # 3. Barreira Secundária: Bloqueio de palavras-chave destrutivas
    palavras_proibidas = ["DROP", "DELETE", "UPDATE", "INSERT", "ALTER", "TRUNCATE"]
    if any(palavra in query_limpa.upper() for palavra in palavras_proibidas):
        raise ValueError("Bloqueio de Segurança: Comando SQL destrutivo detectado e bloqueado.")

    # 4. Execução no Banco de Dados
    conn = None
    try:
        conn = sqlite3.connect(DB_PATH)
        # O row_factory transforma o resultado (que vem como tupla) em um formato de dicionário
        # Isso será crucial para o FastAPI converter para JSON facilmente depois
        conn.row_factory = sqlite3.Row 
        cursor = conn.cursor()
        
        cursor.execute(query_limpa)
        resultados = cursor.fetchall()
        
        # Converte as linhas do banco para uma lista de dicionários Python
        dados = [dict(row) for row in resultados]
        return dados
        
    except sqlite3.Error as e:
        raise Exception(f"Erro interno ao executar a consulta no banco: {e}")
    finally:
        if conn:
            conn.close()