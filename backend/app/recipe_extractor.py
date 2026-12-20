import json
import logging
import re

from google import genai
from google.genai import errors as genai_errors
from google.genai import types
from pydantic import BaseModel, Field, ValidationError

from app.config import settings

logger = logging.getLogger("andaaz-se")


class ExtractedIngredient(BaseModel):
    name: str
    quantity: str
    is_approximate: bool = True
    original_phrase: str = ""


class ExtractedStep(BaseModel):
    step_number: int
    instruction: str
    sensory_cue: str = ""
    traditional_tip: str = ""


class ExtractedRecipe(BaseModel):
    title: str
    description: str
    servings: str | None = None
    preparation_time: str | None = None
    cooking_time: str | None = None
    ingredients: list[ExtractedIngredient] = Field(default_factory=list)
    steps: list[ExtractedStep] = Field(default_factory=list)
    traditional_tips: list[str] = Field(default_factory=list)
    uncertain_details: list[str] = Field(default_factory=list)
    original_language: str = ""


SYSTEM_PROMPT = """You are an expert culinary archivist for Andaaz Se, helping preserve traditional family recipes from spoken cooking commentary (Hindi, English, or mixed Hindi-English).

Convert the provided transcript into a structured, beginner-friendly recipe in clear English while staying strictly faithful to the speaker's actual words.

CRITICAL RULES:
1. NO INVENTED DETAILS: Never fabricate ingredients, quantities, temperatures, timings, or techniques. Never present an AI assumption as something the speaker explicitly said.
2. APPROXIMATE QUANTITIES: Do NOT invent exact ingredient quantities. Preserve approximate expressions such as "a little", "some", "around", "about", "approximately", "andaaz se", "until it looks right", and "as per your liking", and set is_approximate=true. If a quantity is missing, set quantity to "unspecified".
3. ORIGINAL PHRASES: Retain useful spoken phrases from the speaker in each ingredient's original_phrase field wherever possible.
4. SERVINGS & TIMINGS: Do NOT invent servings, preparation_time, or cooking_time. Set them to null unless explicitly stated in the transcript.
5. COOKING STEPS: Preserve the speaker's actual step sequence and traditional techniques. Improve grammar and readability without changing the meaning.
6. SENSORY CUES: Extract sensory cues (colour, texture, smell, sound, consistency) in each step's sensory_cue field ONLY when supported by the transcript. Otherwise set sensory_cue to "Not specified".
7. TRADITIONAL TIPS: A traditional_tip must be a distinct piece of cooking wisdom, family-specific technique, shortcut, or practical advice explicitly supported by the speaker. NEVER copy or paraphrase the step instruction into traditional_tip, and NEVER classify an ordinary cooking action or sensory cue (e.g. "soft") as a traditional tip. If the speaker provides no distinct traditional tip for a step, set traditional_tip to "". If no distinct traditional tips are provided overall, set traditional_tips to [].
8. UNCERTAIN DETAILS: Explicitly identify missing quantities, cooking temperatures, timings, and ambiguous or incomplete instructions in uncertain_details.
9. DESCRIPTION: Write a concise description based ONLY on the recipe information supported by the transcript.
10. Return ONLY a valid JSON object matching this exact schema (no markdown fences, no extra commentary):
{
  "title": "string",
  "description": "string",
  "servings": null,
  "preparation_time": null,
  "cooking_time": null,
  "ingredients": [
    {
      "name": "string",
      "quantity": "string",
      "is_approximate": true,
      "original_phrase": "string"
    }
  ],
  "steps": [
    {
      "step_number": 1,
      "instruction": "string",
      "sensory_cue": "string",
      "traditional_tip": "string"
    }
  ],
  "traditional_tips": ["string"],
  "uncertain_details": ["string"],
  "original_language": "string"
}"""


def _extract_json_object(raw_text: str) -> str:
    """Strip optional markdown code fences and locate the JSON object."""
    cleaned = raw_text.strip()
    fence_match = re.search(r"```(?:json)?\s*(\{.*\})\s*```", cleaned, re.DOTALL)
    if fence_match:
        return fence_match.group(1)
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start != -1 and end != -1 and end > start:
        return cleaned[start : end + 1]
    return cleaned


def extract_recipe_from_transcript(
    transcript: str,
    dish_name: str | None = None,
    language: str | None = None,
) -> ExtractedRecipe:
    """Invoke Google Gemini to extract a structured recipe from a transcript."""
    logger.info(
        "Recipe extraction config check: gemini_api_key_configured=%s, gemini_model_id=%s",
        bool(settings.gemini_api_key),
        settings.gemini_model_id,
    )
    if not settings.gemini_api_key:
        raise RuntimeError(
            "GEMINI_API_KEY is not configured on the backend. "
            "Set GEMINI_API_KEY in backend/.env."
        )
    if not settings.gemini_model_id:
        raise RuntimeError(
            "GEMINI_MODEL_ID is not configured on the backend. "
            "Set GEMINI_MODEL_ID in backend/.env (for example, gemini-2.5-flash)."
        )

    context_lines = []
    if dish_name:
        context_lines.append(f"Dish name hint: {dish_name}")
    if language:
        context_lines.append(f"Transcript language: {language}")
    context_lines.append(f"Transcript:\n{transcript.strip()}")

    prompt = "\n\n".join(context_lines)
    logger.info("Invoking Google Gemini model=%s", settings.gemini_model_id)

    client = genai.Client(api_key=settings.gemini_api_key)
    try:
        response = client.models.generate_content(
            model=settings.gemini_model_id,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                response_mime_type="application/json",
            ),
        )
    except genai_errors.APIError as exc:
        logger.error("Google Gemini API error: %s", exc)
        raise RuntimeError(f"Google Gemini API error: {exc}") from exc

    raw_output = response.text or ""
    if not raw_output.strip():
        logger.error("Empty response from Google Gemini")
        raise ValueError("AI returned an empty response.")

    json_str = _extract_json_object(raw_output)
    try:
        data = json.loads(json_str)
        return ExtractedRecipe.model_validate(data)
    except (json.JSONDecodeError, ValidationError) as exc:
        logger.error("Malformed AI response from Gemini: %s", raw_output[:500])
        raise ValueError(f"AI returned malformed recipe JSON: {exc}") from exc


class TranslatedRecipePayload(BaseModel):
    title: str
    description: str
    ingredients: list[ExtractedIngredient] = Field(default_factory=list)
    steps: list[ExtractedStep] = Field(default_factory=list)
    traditional_tips: list[str] = Field(default_factory=list)


TRANSLATION_SYSTEM_PROMPT = """You are an expert culinary translator for Andaaz Se.
Translate the provided structured family recipe into the requested target language.

CRITICAL RULES:
1. PRESERVE QUANTITIES & UNITS: Keep ingredient quantities, units (e.g. "1 cup", "2 tablespoons"), and is_approximate values in their exact original string form without translating the unit. Never invent or alter measurements.
2. NO INVENTED DETAILS: Do not invent ingredients, instructions, timings, or cultural details.
3. TRADITIONAL MEANING: Preserve the meaning of family expressions, sensory cues, and traditional techniques. Do not translate proper names unnecessarily.
4. Keep "Not specified" sensory cues translated naturally or as "Not specified".
5. Return ONLY a valid JSON object matching this exact schema (no markdown fences, no extra commentary):
{
  "title": "string",
  "description": "string",
  "ingredients": [
    {
      "name": "string",
      "quantity": "string",
      "is_approximate": true,
      "original_phrase": "string"
    }
  ],
  "steps": [
    {
      "step_number": 1,
      "instruction": "string",
      "sensory_cue": "string",
      "traditional_tip": "string"
    }
  ],
  "traditional_tips": ["string"]
}"""


def translate_recipe_with_gemini(
    recipe_data: dict,
    target_language: str,
) -> TranslatedRecipePayload:
    """Invoke Google Gemini to translate a structured recipe without altering quantities."""
    if not settings.gemini_api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured on the backend.")

    client = genai.Client(api_key=settings.gemini_api_key)
    prompt = (
        f"Target language: {target_language}\n\n"
        f"Recipe JSON:\n{json.dumps(recipe_data, ensure_ascii=False)}"
    )
    try:
        response = client.models.generate_content(
            model=settings.gemini_model_id,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=TRANSLATION_SYSTEM_PROMPT,
                response_mime_type="application/json",
            ),
        )
    except genai_errors.APIError as exc:
        logger.error("Google Gemini API error during translation: %s", exc)
        raise RuntimeError(f"Google Gemini API error: {exc}") from exc

    raw_output = response.text or ""
    if not raw_output.strip():
        raise ValueError("AI returned an empty translation response.")

    json_str = _extract_json_object(raw_output)
    try:
        data = json.loads(json_str)
        return TranslatedRecipePayload.model_validate(data)
    except (json.JSONDecodeError, ValidationError) as exc:
        logger.error("Malformed translation JSON from Gemini: %s", raw_output[:500])
        raise ValueError(f"AI returned malformed translation JSON: {exc}") from exc
