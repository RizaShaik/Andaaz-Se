import json
import logging
import urllib.request
import uuid
from contextlib import asynccontextmanager
from pathlib import Path

import boto3
from botocore.exceptions import BotoCoreError, ClientError
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.config import settings
from app.database import init_db
from app.recipe_extractor import extract_recipe_from_transcript
from app.routers.auth import router as auth_router
from app.routers.community import router as community_router
from app.routers.recipes import router as recipes_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("andaaz-se")

MAX_AUDIO_SIZE_BYTES = 50 * 1024 * 1024  # 50 MB
SUPPORTED_LANGUAGES = {
    "en-IN",
    "hi-IN",
    "en-US",
    "en-GB",
    "ta-IN",
    "te-IN",
    "mr-IN",
    "es-ES",
    "fr-FR",
}

# Map file extensions to Amazon Transcribe MediaFormat values
EXTENSION_TO_MEDIA_FORMAT = {
    ".mp3": "mp3",
    ".wav": "wav",
    ".m4a": "mp4",
    ".mp4": "mp4",
    ".webm": "webm",
    ".ogg": "ogg",
    ".flac": "flac",
}

@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="Andaaz Se API",
    description="Backend API for preserving traditional family recipes from spoken cooking commentary.",
    version="0.1.0",
    lifespan=lifespan,
)

origins = [origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(recipes_router)
app.include_router(community_router)


class GenerateRecipeRequest(BaseModel):
    transcript: str
    dish_name: str | None = None
    language: str | None = None


def _get_s3_client():
    return boto3.client("s3", region_name=settings.aws_region)


def _get_transcribe_client():
    return boto3.client("transcribe", region_name=settings.aws_region)


def _resolve_media_format(filename: str | None, content_type: str | None) -> tuple[str, str]:
    """Return (extension, transcribe_media_format) or raise HTTPException(400)."""
    ext = Path(filename or "").suffix.lower()
    if ext in EXTENSION_TO_MEDIA_FORMAT:
        return ext.lstrip("."), EXTENSION_TO_MEDIA_FORMAT[ext]

    if content_type:
        ct = content_type.lower().split(";")[0].strip()
        ct_map = {
            "audio/mpeg": ("mp3", "mp3"),
            "audio/mp3": ("mp3", "mp3"),
            "audio/wav": ("wav", "wav"),
            "audio/x-wav": ("wav", "wav"),
            "audio/mp4": ("m4a", "mp4"),
            "audio/m4a": ("m4a", "mp4"),
            "audio/x-m4a": ("m4a", "mp4"),
            "audio/webm": ("webm", "webm"),
            "audio/ogg": ("ogg", "ogg"),
            "audio/flac": ("flac", "flac"),
        }
        if ct in ct_map:
            return ct_map[ct]

    raise HTTPException(
        status_code=400,
        detail="Unsupported audio format. Please upload MP3, WAV, M4A, MP4, WebM, OGG, or FLAC.",
    )


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "andaaz-se-backend",
        "environment": settings.app_env,
    }


@app.post("/api/audio/upload")
async def upload_audio(
    file: UploadFile = File(...),
    language: str = Form("en-IN"),
):
    """Upload audio to S3 and start an Amazon Transcribe batch job."""
    if language not in SUPPORTED_LANGUAGES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported language '{language}'. Supported: {', '.join(sorted(SUPPORTED_LANGUAGES))}.",
        )

    if not settings.s3_bucket_name:
        raise HTTPException(
            status_code=500,
            detail="S3_BUCKET_NAME is not configured on the backend.",
        )

    ext, media_format = _resolve_media_format(file.filename, file.content_type)

    contents = await file.read()
    if not contents:
        raise HTTPException(status_code=400, detail="Uploaded audio file is empty.")
    if len(contents) > MAX_AUDIO_SIZE_BYTES:
        raise HTTPException(
            status_code=413,
            detail="Audio file exceeds the 50 MB size limit.",
        )

    object_key = f"uploads/{uuid.uuid4().hex}.{ext}"
    job_name = f"andaaz-se-{uuid.uuid4().hex[:16]}"

    try:
        s3 = _get_s3_client()
        s3.put_object(
            Bucket=settings.s3_bucket_name,
            Key=object_key,
            Body=contents,
            ContentType=file.content_type or "application/octet-stream",
        )
        logger.info("Uploaded audio to S3 key=%s (%d bytes)", object_key, len(contents))

        transcribe = _get_transcribe_client()
        transcribe.start_transcription_job(
            TranscriptionJobName=job_name,
            LanguageCode=language,
            MediaFormat=media_format,
            Media={"MediaFileUri": f"s3://{settings.s3_bucket_name}/{object_key}"},
        )
        logger.info("Started Transcribe job=%s language=%s format=%s", job_name, language, media_format)
    except (ClientError, BotoCoreError) as exc:
        logger.exception("AWS error during audio upload or transcription start")
        raise HTTPException(status_code=502, detail=f"AWS service error: {exc}") from exc

    return {
        "status": "uploaded",
        "job_id": job_name,
        "language": language,
        "transcription_status": "QUEUED",
    }


@app.get("/api/transcription/{job_id}")
def get_transcription_status(job_id: str):
    """Retrieve Amazon Transcribe job status and transcript when completed."""
    try:
        transcribe = _get_transcribe_client()
        response = transcribe.get_transcription_job(TranscriptionJobName=job_id)
    except ClientError as exc:
        error_code = exc.response.get("Error", {}).get("Code", "")
        if error_code == "BadRequestException":
            raise HTTPException(status_code=404, detail=f"Transcription job '{job_id}' not found.") from exc
        logger.exception("AWS ClientError fetching transcription job=%s", job_id)
        raise HTTPException(status_code=502, detail=f"AWS Transcribe error: {exc}") from exc
    except BotoCoreError as exc:
        logger.exception("AWS BotoCoreError fetching transcription job=%s", job_id)
        raise HTTPException(status_code=502, detail=f"AWS connection error: {exc}") from exc

    job = response["TranscriptionJob"]
    status = job["TranscriptionJobStatus"]

    result = {
        "job_id": job_id,
        "transcription_status": status,
        "language": job.get("LanguageCode"),
    }

    if status == "FAILED":
        result["failure_reason"] = job.get("FailureReason", "Transcription job failed.")
        return result

    if status == "COMPLETED":
        transcript_uri = job.get("Transcript", {}).get("TranscriptFileUri")
        if not transcript_uri:
            raise HTTPException(status_code=502, detail="Transcript URI missing from completed job.")

        try:
            with urllib.request.urlopen(transcript_uri, timeout=15) as resp:
                transcript_data = json.loads(resp.read().decode("utf-8"))
        except Exception as exc:
            logger.exception("Failed to download or parse transcript for job=%s", job_id)
            raise HTTPException(status_code=502, detail=f"Failed to retrieve transcript: {exc}") from exc

        results_obj = transcript_data.get("results", {})
        transcripts = results_obj.get("transcripts", [])
        transcript_text = transcripts[0].get("transcript", "") if transcripts else ""

        # Extract word/phrase timestamps from items
        timestamps = []
        for item in results_obj.get("items", []):
            if item.get("type") == "pronunciation" and item.get("alternatives"):
                timestamps.append(
                    {
                        "word": item["alternatives"][0].get("content", ""),
                        "start_time": item.get("start_time"),
                        "end_time": item.get("end_time"),
                    }
                )

        result["transcript"] = transcript_text
        result["timestamps"] = timestamps

    return result


@app.post("/api/recipes/generate")
def generate_recipe(payload: GenerateRecipeRequest):
    """Extract a structured family recipe from a transcript using Google Gemini."""
    if not payload.transcript or not payload.transcript.strip():
        raise HTTPException(status_code=400, detail="Transcript cannot be empty.")

    try:
        recipe = extract_recipe_from_transcript(
            transcript=payload.transcript,
            dish_name=payload.dish_name,
            language=payload.language,
        )
        return recipe.model_dump()
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except Exception as exc:
        logger.exception("Unexpected error during recipe generation")
        raise HTTPException(status_code=502, detail=f"Recipe generation failed: {exc}") from exc
