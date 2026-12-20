# Andaaz Se

**Every family has a recipe worth remembering.**

Andaaz Se is a multilingual recipe preservation and community-sharing platform that transforms spoken cooking instructions into structured recipes while helping preserve the techniques, tips, and traditions behind them.

Rather than requiring users to manually write down every ingredient and instruction, Andaaz Se lets them record or upload a cooking narration, review its transcription, and use AI to organize it into a recipe.

## The Problem

Family recipes are often passed down orally. Measurements may be approximate, instructions may rely on experience, and important cooking tips are rarely written down.

As generations pass, these recipes and the knowledge behind them risk being lost.

Most recipe platforms focus on standardized recipes. Andaaz Se focuses on preserving the original cooking narration and making that knowledge easier to store and share.

## The Solution

Andaaz Se combines speech recognition, generative AI, and community sharing to help people preserve their family recipes.

Users can:
- Record or upload an audio recipe.
- Convert spoken instructions into text.
- Review and correct the transcript.
- Generate a structured recipe using AI.
- Save recipes and recordings in a personal library.
- Keep recipes private or publish them to a community.
- Discover recipes shared by other contributors.
- Translate recipes into supported languages.

## Features

### Voice-based recipe capture
Record or upload an audio narration describing how a dish is prepared.

### Speech-to-text transcription
Amazon Transcribe converts the audio into text, which users can review and correct before recipe generation.

### AI-powered recipe generation
Google Gemini organizes the reviewed narration into:
- Ingredients and quantities.
- Step-by-step cooking instructions.
- Preparation and cooking details.
- Sensory cues and traditional tips when supported by the narration.

The system aims to preserve the speaker's original information instead of inventing missing quantities or techniques.

### My Kitchen
An authenticated personal space for managing saved recordings, transcripts, and recipes.

### Community Explore
Discover publicly published recipes shared by contributors.

### Public profiles
Each contributor can showcase their published recipes through a public profile.

### Multilingual experience
- English and Hindi interface options.
- Configured speech transcription language options.
- AI-powered recipe translation into supported languages.
- Original recipe content remains separate from translated content.

### Privacy and ownership
Recipes support private, draft, and published visibility. Backend ownership checks protect users' private content.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| Audio storage | Amazon S3 |
| Speech recognition | Amazon Transcribe |
| Generative AI | Google Gemini |
| Authentication | JWT, Argon2 |
| Routing | React Router |

## Application Architecture

```text
                    User
                     |
                     v
             React + TypeScript
                     |
                     v
                FastAPI
               /   |    \
              /    |     \
             v     v      v
        Amazon   Gemini  SQLite
          S3      API   Database
           |
           v
        Amazon
       Transcribe
           |
           v
       Transcript
           |
           v
      Recipe Review
           |
           v
      AI Generation
           |
           v
      Saved Recipe
           |
       +---+---+
       |       |
    Private  Published
       |       |
    My Kitchen Explore
```

## Project Structure

```text
andaaz-se/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── models.py
│   │   ├── database.py
│   │   ├── auth.py
│   │   └── recipe_extractor.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── i18n/
│   │   └── App.tsx
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

## Running Locally

### Prerequisites

- Python 3.12 or another Python version supported by the project's dependencies.
- Node.js and npm.
- AWS account with the required S3 and Amazon Transcribe access.
- Google Gemini API key.

### 1. Clone the repository

```bash
git clone YOUR_PUBLIC_GITHUB_REPOSITORY_URL
cd andaaz-se
```

### 2. Set up the backend

```powershell
cd backend

py -3.12 -m venv .venv

.\.venv\Scripts\Activate.ps1

pip install -r requirements.txt
```

Create a `.env` file in the `backend` directory using `.env.example` as a reference.

Configure the required AWS, Gemini, database, CORS, and JWT settings. Never commit the `.env` file or share its secrets.

Start the backend:

```powershell
uvicorn app.main:app --reload --port 8000
```

### 3. Set up the frontend

Open another terminal:

```powershell
cd frontend

npm install

npm run dev
```

Open the local frontend URL printed by Vite, usually:

```text
http://localhost:5173
```

### 4. Production build

From the frontend directory:

```powershell
npm run build
```

## Environment Configuration

The backend uses environment variables for configuration. Refer to `backend/.env.example` for the exact variable names required by the application.

The configuration includes:
- AWS region and S3 bucket name.
- Google Gemini API key and model ID.
- Database connection URL.
- JWT signing secret and algorithm.
- CORS allowed origins.

Use your own credentials and configuration. Do not commit real API keys, AWS credentials, or JWT secrets.

## Security and Privacy

- Passwords are hashed using Argon2.
- Authenticated routes require valid access tokens.
- Recipe ownership is checked on private operations.
- Public community endpoints expose published recipes only.
- Private and draft recipes are not exposed through public profiles.
- API credentials and environment secrets are kept outside source control.

## Current Scope and Future Improvements

The current application focuses on recipe capture, transcription, recipe generation, personal recipe management, publishing, public profiles, and multilingual access.

Potential future improvements include:
- Richer family heritage stories.
- Cuisine and regional discovery filters.
- Community interactions such as likes and comments.
- Additional interface and translation languages.
- More extensive multilingual transcription testing.

## Vision

Andaaz Se is built around the belief that food carries more than flavour. It carries memories, techniques, family traditions, and cultural identity.

By making recipe preservation as simple as speaking, the platform aims to help these stories travel across generations and communities.

**Andaaz Se — Every family has a recipe worth remembering.**