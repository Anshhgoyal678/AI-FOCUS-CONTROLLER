# AI Focus State Controller

AI Focus State Controller is a local full-stack application that simulates a utility-based intelligent agent. The backend analyzes user context such as activity, focus level, distraction level, and time of day, then the frontend reacts by displaying the AI decision and controlling the matching audio environment.

## Project Structure

- `backend/` FastAPI server with the AI scoring logic and `POST /analyze`
- `frontend/` React + Vite + Tailwind client with audio playback and premium dashboard UI

## Backend Run

.\.venv\Scripts\Activate.ps1
python -m uvicorn main:app --reload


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

## Audio Files

Place these files inside `frontend/public/audio/`:

- `lofi.mp3`
- `rain.mp3`
- `energy.mp3`

The frontend maps them like this:

- `Lo-fi` -> `lofi.mp3`
- `White Noise` -> `rain.mp3`
- `Energy` -> `energy.mp3`
- `Silence` -> pauses the audio player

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
