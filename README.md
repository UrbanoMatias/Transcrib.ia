# Transcrib.ia 🦜

<p align="center">
  <img src="./docs/banner.png" alt="Transcrib.ia Tech Parrot Banner" />
</p>

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Author](https://img.shields.io/badge/author-Matias%20Urbano-orange.svg)

[English](#english) | [Español](#español)

---

## Español

**Transcrib.ia** es una herramienta profesional de código abierto diseñada para transcribir archivos de audio y video a texto de forma 100% privada, local y gratuita, utilizando la potencia de **OpenAI Whisper** y el análisis inteligente de modelos como **Google Gemini, ChatGPT o Claude**.

### 🌟 Características Principales

- **Privacidad Total:** Tus audios nunca salen de tu computadora durante la transcripción.
- **Inteligencia Universal:** Elige el motor de IA que prefieras (Gemini, OpenAI, Anthropic).
- **Multiformato:** Soporta MP3, WAV, MP4, MOV y más.
- **Exportación Profesional:** Descarga tus resultados en PDF con un diseño impecable.
- **Uso Local:** Utiliza la potencia de tu propio hardware para ahorrar costos.

### ⚡ Inicio Rápido (Para Usuarios)

Si ya tienes el proyecto en tu PC y quieres usarlo ahora mismo:

1. Asegúrate de tener instalado **Python**, **Node.js** y **FFmpeg**.
2. Haz doble clic en el archivo **`run_transcrib_ia.bat`** en la carpeta principal.
3. ¡Listo! Espera unos **5 segundos** y la aplicación se abrirá sola en tu navegador.

### 📖 Guía de Uso

1. **Configuración:** Al abrir la app, haz clic en el icono de engranajes (**Ajustes**) arriba a la derecha. Pega tu API Key de Google Gemini (u otro proveedor) para habilitar el análisis inteligente.
2. **Subida:** Arrastra tu audio o video al recuadro central o haz clic para seleccionarlo.
3. **Modelo:** Selecciona la calidad de transcripción (**Rápido, Equilibrado o Turbo**). Esto determina qué tan pesado será el procesamiento para tu computadora.
4. **Procesar:** Haz clic en el botón de **Comenzar** y espera a que la IA local y la nube hagan su magia.
5. **Finalizar:** Revisa tu transcripción y el análisis. Puedes copiarlos o descargarlos como un PDF profesional.

#### 🖥️ Manejo de Consolas (Terminales)

Al ejecutar el proyecto, se abrirán 3 ventanas de comandos. **No las cierres** mientras usas la app:
- **Principal:** Gestiona el lanzamiento inicial.
- **Backend:** Donde "viven" las IA de Whisper.
- **Frontend:** Si la app no se abre sola, haz clic en esta ventana y presiona las teclas **`o` + `Enter`** para abrirla en tu navegador (o usa **`h` + `Enter`** para ver ayuda).

> [!TIP]
> **Error "WinError 10048":** Si ves este error en la consola negra, significa que ya hay una versión de la app abierta o el puerto (8000) está ocupado. Cierra todas las ventanas de comandos negras y vuelve a intentar.

---

## English

**Transcrib.ia** is a professional open-source tool designed to transcribe audio and video files to text 100% privately, locally, and for free, leveraging the power of **OpenAI Whisper** and intelligent analysis from models like **Google Gemini, ChatGPT, or Claude**.

### 🌟 Key Features

- **Total Privacy:** Your audio files never leave your machine during the transcription process.
- **Universal Intelligence:** Choose your preferred AI engine (Gemini, OpenAI, Anthropic).
- **Multiformat:** Supports MP3, WAV, MP4, MOV, and more.
- **Professional Export:** Download your results as beautifully designed PDFs.
- **Local Processing:** Use your own hardware's power to eliminate transcription costs.

### ⚡ Quick Start (For Users)

If you already have the project on your PC and want to use it right now:

1. Ensure you have **Python**, **Node.js**, and **FFmpeg** installed.
2. Double-click the **`run_transcrib_ia.bat`** file in the root folder.
3. That's it! Wait about **5 seconds** and the application will open automatically in your browser.

### 📖 Usage Guide

1. **Setup:** Once the app is open, click the gear icon (**Settings**) at the top right. Paste your Google Gemini (or another provider's) API Key to enable smart analysis.
2. **Upload:** Drag your audio or video file into the central box or click to select one.
3. **Model:** Choose your transcription quality (**Fast, Balanced, or Turbo**). This determines the processing load on your machine.
4. **Process:** Click the **Start** button and wait for the local AI and the cloud to work their magic.
5. **Finish:** Review your transcription and analysis. You can copy them or download them as professional PDFs.

#### 🖥️ Terminal Management

Running the project opens 3 command windows. **Do not close them** while using the app:
- **Main:** Manages the initial launch process.
- **Backend:** Where the Whisper AI models "live".
- **Frontend:** If the app doesn't open automatically, click this window and press **`o` + `Enter`** to open it in your browser (or use **`h` + `Enter`** for help).

> [!TIP]
> **Error "WinError 10048":** If you see this error in the black console, it means an instance of the app is already running or the port (8000) is occupied. Close all black command windows and try again.

---

## 🛠️ Developer Documentation / Documentación para Desarrolladores

Para detalles técnicos, instalación desde cero o arquitectura del sistema, por favor consulta los siguientes documentos:

- 🏗️ [**System Architecture & Flow**](./docs/architecture.md)
- 🖥️ [**Frontend Setup & Tech Stack**](./frontend/README.md)
- ⚙️ [**Backend API & AI Factory**](./backend/README.md)
- 🤝 [**How to Contribute**](./CONTRIBUTING.md)
- 📜 [**MIT License**](./LICENSE)

---

*Created with ❤️ by [Matias Urbano](mailto:urbanomatias007@gmail.com)*

