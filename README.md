# AI Focus State Controller

AI Focus State Controller is a local full-stack application that simulates a utility-based intelligent agent. The backend analyzes user context such as activity, focus level, distraction level, and time of day, then the frontend reacts by displaying the AI decision and controlling the matching audio environment.

## Project Structure

- `backend/` FastAPI server with the AI scoring logic and `POST /analyze`
- `frontend/` React + Vite + Tailwind client with audio playback and premium dashboard UI
- `app.py` Streamlit web app for a simple interface

## Backend Run

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend runs at `http://127.0.0.1:8000`.

## Frontend Run

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://127.0.0.1:5173`.

## Streamlit App Run

```bash
pip install -r requirements.txt
streamlit run app.py
```

Streamlit app runs at `http://localhost:8501`.

## Audio Files

The project includes sample audio files in `frontend/public/audio/`. The frontend maps them like this:

- `Lo-fi` -> Lo-Fi1.mp3 to Lo-Fi5.mp3 (playlist)
- `White Noise` -> White-Noise.mp3
- `Chill` -> Chill1.mp3 to Chill4.mp3 (playlist)
- `Energy` -> Energy1.mp3 to Energy4.mp3 (playlist)
- `Silence` -> pauses the audio player

You can replace these with your own audio files, ensuring the filenames match the code in `frontend/src/App.jsx`.

## AI Logic

The backend uses rule-based utility scoring:

- `Study` and `Coding` increase score
- higher `focus_level` increases score
- higher `distraction_level` reduces score
- `Night` gives a slight score bonus

The agent then selects the highest-utility audio response:

- `Silence`
- `Lo-fi`
- `White Noise`
- `Energy`
