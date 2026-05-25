# Vocarix Voice AI Agent Dashboard

A web application for uploading voice call recordings and analyzing them using AI.

## Features

- 🎙️ Upload voice recordings (MP3, WAV, M4A, OGG)
- 📝 Automatic transcription using OpenAI Whisper API
- ✨ AI-generated summaries using OpenAI GPT
- 💨 Real-time processing and results display
- 🎨 Modern, responsive UI

## Tech Stack

- **Frontend**: React 18
- **Backend**: Express.js
- **Audio Processing**: OpenAI Whisper API
- **LLM**: OpenAI GPT-3.5-turbo
- **File Upload**: Multer

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- OpenAI API Key

## Installation

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
OPENAI_API_KEY=your_openai_api_key_here
PORT=5000
NODE_ENV=development
```

### 2. Frontend Setup

```bash
cd ../frontend
npm install
```

## Running the Application

### Start Backend Server

```bash
cd backend
npm start
# or for development with auto-reload:
npm run dev
```

The backend will run on `http://localhost:5000`

### Start Frontend Server

In another terminal:

```bash
cd frontend
npm start
```

The frontend will open at `http://localhost:3000`

## API Endpoints

### POST `/api/upload`

Upload an audio file for analysis.

**Request:**

- Form data with `file` field (audio file)

**Response:**

```json
{
  "success": true,
  "data": {
    "fileName": "call.mp3",
    "transcript": "Full conversation transcript...",
    "summary": "Summary of the call..."
  }
}
```

## How It Works

1. User uploads a voice recording through the web interface
2. File is sent to the backend server
3. Backend transcribes audio using Whisper API
4. Backend generates a summary using GPT
5. Results are displayed in the frontend
6. Temporary file is cleaned up

## Environment Variables

- `OPENAI_API_KEY`: Your OpenAI API key (required)
- `PORT`: Server port (default: 5000)
- `NODE_ENV`: Environment (development/production)

## Project Structure

```
vocarix_e2e/
├── backend/
│   ├── routes/
│   │   └── analysis.js
│   ├── uploads/
│   ├── package.json
│   ├── server.js
│   └── .env.example
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── UploadForm.js
    │   │   ├── UploadForm.css
    │   │   ├── ResultsDisplay.js
    │   │   └── ResultsDisplay.css
    │   ├── App.js
    │   ├── App.css
    │   ├── index.js
    │   └── package.json
```

## Troubleshooting

### Port Already in Use

If port 5000 is already in use, change it in the `.env` file.

### API Key Issues

- Verify your OpenAI API key is valid
- Check that your account has sufficient credits

### CORS Errors

Make sure the backend server is running on port 5000 before starting the frontend.

## Future Enhancements

- User authentication and multi-user support
- Call history and search
- Export transcripts (PDF, DOCX)
- Call metadata tracking (duration, participants)
- Transcript editing and annotation
- Async processing with progress tracking

## License

MIT
