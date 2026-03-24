import os
from google import genai
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GOOGLE_API_KEY")
print(f"Usando API Key: {api_key[:10]}...")

client = genai.Client(api_key=api_key)

try:
    print("Probando conexión con el nuevo paquete google-genai...")
    response = client.models.generate_content(
        model='gemini-1.5-flash',
        contents="Hola, esto es una prueba."
    )
    print("RESPUESTA RECIBIDA:")
    print(response.text)
except Exception as e:
    print(f"ERROR: {str(e)}")

