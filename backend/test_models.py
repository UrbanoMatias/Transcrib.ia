import os
from google import genai
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GOOGLE_API_KEY")
client = genai.Client(api_key=api_key)

models_to_test = [
    'gemini-1.5-flash',
    'gemini-1.5-flash-latest',
    'gemini-flash-latest',
    'gemini-2.0-flash'
]

for model_name in models_to_test:
    print(f"\n--- Probando modelo: {model_name} ---")
    try:
        response = client.models.generate_content(
            model=model_name,
            contents="Hola, responde 'OK' si recibes esto."
        )
        print(f"ÉXITO con {model_name}!")
        print(f"Respuesta: {response.text}")
        break
    except Exception as e:
        print(f"FALLO con {model_name}: {str(e)}")

