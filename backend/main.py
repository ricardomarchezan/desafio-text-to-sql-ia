from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any

# Importando os módulos que criamos nas Fases 2 e 3
from llm_service import gerar_sql_com_gemini
from database import executar_consulta_segura

# 1. Inicializando a aplicação FastAPI
app = FastAPI(
    title="API de Inteligência de Dados",
    description="API para traduzir linguagem natural em SQL e consultar o banco de dados.",
    version="1.0.0"
)

# 2. Configuração de CORS (Cross-Origin Resource Sharing)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Em produção, colocaríamos a URL exata do Frontend (ex: http://localhost:3000)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. Modelos de Validação de Dados (Pydantic)
class PerguntaRequest(BaseModel):
    pergunta: str

class RespostaResponse(BaseModel):
    sql_gerado: str
    explicacao: str
    dados: List[Dict[str, Any]]

# 4. O Endpoint Principal
@app.post("/ask", response_model=RespostaResponse)
async def fazer_pergunta(request: PerguntaRequest):
    """
    Recebe uma pergunta em linguagem natural, gera o SQL via Gemini,
    executa no banco de dados e retorna os resultados.
    """
    try:
        # Passo A: Chama a IA para gerar o SQL
        resposta_ia = gerar_sql_com_gemini(request.pergunta)
        sql = resposta_ia.get("sql")
        explicacao = resposta_ia.get("explicacao")

        if not sql:
            raise ValueError("A IA não conseguiu gerar uma consulta SQL válida.")

        # Passo B: Executa o SQL gerado de forma segura no banco
        resultados_banco = executar_consulta_segura(sql)

        # Passo C: Monta e retorna o pacote final
        return RespostaResponse(
            sql_gerado=sql,
            explicacao=explicacao,
            dados=resultados_banco
        )

    except ValueError as ve:
        # Captura nossos erros de segurança e validação
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        # Captura erros gerais (banco fora do ar, falha na API do Google, etc)
        raise HTTPException(status_code=500, detail=f"Erro interno no servidor: {str(e)}")