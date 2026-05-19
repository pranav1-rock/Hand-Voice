# SaaSum AI - Gestural & Voice PC Controller

SaaSum AI is a futuristic touchless PC controller blending AI-based hand gesture recognition, voice command processing, and desktop automation into a seamless experience.

## Architecture

This project is divided into two primary subsystems:
1. **Frontend Dashboard (Web-based Interface)**: A React/Tailwind dashboard for configuration, logs, and WebRTC fallback processing.
2. **Local AI Engine (Python/Native)**: An OS-level daemon that runs MediaPipe, SpeechRecognition, and PyAutoGUI to directly manipulate the host machine.

*Note on AI Studio Sandbox Constraints:* Because this environment is hosted in a secure cloud container, it is impossible for the backend to run PyAutoGUI commands that control your *local physical mouse*. Therefore, we provide the web frontend UI and the Python codebase intended for you to run locally.

---

## 1. Running the Frontend Dashboard
The frontend is already built into this environment. It features a React-based UI that can access your webcam (if allowed) to simulate the vision engine's diagnostic view.

Scripts:
- `npm run dev` (starts the Express server)

---

## 2. Deploying the Local Python Daemon

To get actual OS-level control (mouse movement, launching native apps), you must copy the `backend_python` folder to your local Windows/Mac/Linux machine and run it.

### Prerequisites (Python 3.9+)
```bash
cd backend_python
pip install -r requirements.txt
```

### Running the Daemon
```bash
python main.py
```

## Features Supported by Python Daemon

### Gestures:
- **Open Palm:** Move Mouse
- **Pinch:** Left Click
- **Two Fingers:** Scroll Mode

### Voice:
- **"Hey SaaSum, open Chrome"**
- **"Hey SaaSum, volume down"**
