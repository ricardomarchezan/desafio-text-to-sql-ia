import os
import google.generativeai as genai
from dotenv import load_dotenv

# 1. Carrega a chave exata que a empresa te mandou no .env
load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    print("Erro: Chave não encontrada no .env")
else:
    genai.configure(api_key=api_key)
    print("=== Modelos Disponíveis para sua Chave ===")
    
    try:
        # 2. Pergunta ao Google quais modelos suportam geração de texto
        for m in genai.list_models():
            if 'generateContent' in m.supported_generation_methods:
                print(m.name)
    except Exception as e:
        print(f"Erro ao consultar a API: {e}")