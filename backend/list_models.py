import os
from google import genai
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GOOGLE_API_KEY")
client = genai.Client(api_key=api_key)

try:
    print("Listando modelos disponibles...")
    for model in client.models.list():
        print(f"Model ID: {model.name}")
except Exception as e:
    print(f"ERROR: {str(e)}")

