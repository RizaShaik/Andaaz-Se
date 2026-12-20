from datetime import datetime
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.auth import get_current_user, get_optional_user
from app.database import get_db
from app.models import Recipe, RecipeTranslation, Recording, User
from app.recipe_extractor import translate_recipe_with_gemini

router = APIRouter(tags=["kitchen"])

RecipeStatus = Literal["draft", "private", "published"]


class SaveRecordingRequest(BaseModel):
    s3_object_key: str = Field(default="", max_length=512)
    original_filename: str = Field(..., min_length=1, max_length=255)
    original_language: str = Field(default="en-IN", max_length=20)
    transcription_job_id: str = Field(..., min_length=1, max_length=128)
    transcription_status: str = Field(default="COMPLETED", max_length=32)
    original_transcript: str = Field(default="")
    corrected_transcript: str | None = Field(default=None)


class RecordingOut(BaseModel):
    id: int
    user_id: int
    s3_object_key: str
    original_filename: str
    original_language: str
    transcription_job_id: str
    transcription_status: str
    original_transcript: str
    corrected_transcript: str | None = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class HeritageStorySchema(BaseModel):
    taught_by: str | None = Field(default=None, max_length=200)
    origin: str | None = Field(default=None, max_length=200)
    occasions: str | None = Field(default=None, max_length=300)
    memory: str | None = Field(default=None, max_length=2000)


class SaveRecipeRequest(BaseModel):
    recording_id: int | None = None
    title: str = Field(..., min_length=1, max_length=255)
    description: str = Field(default="")
    servings: str | None = None
    preparation_time: str | None = None
    cooking_time: str | None = None
    ingredients: list[dict] = Field(default_factory=list)
    steps: list[dict] = Field(default_factory=list)
    traditional_tips: list[str] = Field(default_factory=list)
    uncertain_details: list[str] = Field(default_factory=list)
    original_language: str = Field(default="en-IN", max_length=20)
    display_language: str = Field(default="en", max_length=20)
    heritage_story: HeritageStorySchema | None = None
    status: RecipeStatus = "draft"


class UpdateRecipeRequest(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = None
    servings: str | None = None
    preparation_time: str | None = None
    cooking_time: str | None = None
    ingredients: list[dict] | None = None
    steps: list[dict] | None = None
    traditional_tips: list[str] | None = None
    uncertain_details: list[str] | None = None
    display_language: str | None = Field(default=None, max_length=20)
    heritage_story: HeritageStorySchema | None = None
    status: RecipeStatus | None = None


class RecipeOut(BaseModel):
    id: int
    user_id: int
    recording_id: int | None = None
    title: str
    description: str
    servings: str | None = None
    preparation_time: str | None = None
    cooking_time: str | None = None
    ingredients: list[dict]
    steps: list[dict]
    traditional_tips: list[str]
    uncertain_details: list[str]
    original_language: str
    display_language: str
    heritage_story: dict | None = None
    status: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class MyKitchenOut(BaseModel):
    recordings: list[RecordingOut]
    recipes: list[RecipeOut]


def _get_owned_recording(recording_id: int, user: User, db: Session) -> Recording:
    rec = db.get(Recording, recording_id)
    if not rec:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recording not found.")
    if rec.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")
    return rec


def _get_owned_recipe(recipe_id: int, user: User, db: Session) -> Recipe:
    recipe = db.get(Recipe, recipe_id)
    if not recipe:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found.")
    if recipe.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")
    return recipe


@router.post("/api/recordings", response_model=RecordingOut, status_code=status.HTTP_201_CREATED)
def save_recording(
    payload: SaveRecordingRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = Recording(
        user_id=current_user.id,
        s3_object_key=payload.s3_object_key,
        original_filename=payload.original_filename,
        original_language=payload.original_language,
        transcription_job_id=payload.transcription_job_id,
        transcription_status=payload.transcription_status,
        original_transcript=payload.original_transcript,
        corrected_transcript=payload.corrected_transcript,
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return RecordingOut.model_validate(rec)


@router.get("/api/recordings", response_model=list[RecordingOut])
def list_recordings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(Recording)
        .filter(Recording.user_id == current_user.id)
        .order_by(Recording.created_at.desc())
        .all()
    )
    return [RecordingOut.model_validate(r) for r in rows]


@router.get("/api/recordings/{recording_id}", response_model=RecordingOut)
def get_recording(
    recording_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = _get_owned_recording(recording_id, current_user, db)
    return RecordingOut.model_validate(rec)


@router.post("/api/recipes", response_model=RecipeOut, status_code=status.HTTP_201_CREATED)
def save_recipe(
    payload: SaveRecipeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.recording_id is not None:
        _get_owned_recording(payload.recording_id, current_user, db)

    recipe = Recipe(
        user_id=current_user.id,
        recording_id=payload.recording_id,
        title=payload.title.strip(),
        description=payload.description.strip(),
        servings=payload.servings,
        preparation_time=payload.preparation_time,
        cooking_time=payload.cooking_time,
        ingredients=payload.ingredients,
        steps=payload.steps,
        traditional_tips=payload.traditional_tips,
        uncertain_details=payload.uncertain_details,
        original_language=payload.original_language,
        display_language=payload.display_language,
        heritage_story=payload.heritage_story.model_dump() if payload.heritage_story else None,
        status=payload.status,
    )
    db.add(recipe)
    db.commit()
    db.refresh(recipe)
    return RecipeOut.model_validate(recipe)


@router.get("/api/recipes", response_model=list[RecipeOut])
def list_recipes(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(Recipe)
        .filter(Recipe.user_id == current_user.id)
        .order_by(Recipe.created_at.desc())
        .all()
    )
    return [RecipeOut.model_validate(r) for r in rows]


@router.get("/api/recipes/{recipe_id}", response_model=RecipeOut)
def get_recipe(
    recipe_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    recipe = _get_owned_recipe(recipe_id, current_user, db)
    return RecipeOut.model_validate(recipe)


@router.put("/api/recipes/{recipe_id}", response_model=RecipeOut)
def update_recipe(
    recipe_id: int,
    payload: UpdateRecipeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    recipe = _get_owned_recipe(recipe_id, current_user, db)
    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        if isinstance(value, str):
            value = value.strip()
        setattr(recipe, field, value)

    db.commit()
    db.refresh(recipe)
    return RecipeOut.model_validate(recipe)


@router.delete("/api/recipes/{recipe_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_recipe(
    recipe_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    recipe = _get_owned_recipe(recipe_id, current_user, db)
    db.delete(recipe)
    db.commit()


@router.get("/api/my-kitchen", response_model=MyKitchenOut)
def get_my_kitchen(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    recordings = (
        db.query(Recording)
        .filter(Recording.user_id == current_user.id)
        .order_by(Recording.created_at.desc())
        .all()
    )
    recipes = (
        db.query(Recipe)
        .filter(Recipe.user_id == current_user.id)
        .order_by(Recipe.created_at.desc())
        .all()
    )
    return MyKitchenOut(
        recordings=[RecordingOut.model_validate(r) for r in recordings],
        recipes=[RecipeOut.model_validate(r) for r in recipes],
    )


SUPPORTED_TRANSLATION_LANGUAGES = {"en", "hi", "es", "fr"}


class TranslateRecipeRequest(BaseModel):
    target_language: str = Field(..., min_length=2, max_length=20)


class RecipeTranslationOut(BaseModel):
    id: int
    recipe_id: int
    target_language: str
    title: str
    description: str
    ingredients: list[dict]
    steps: list[dict]
    traditional_tips: list[str]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


def _get_accessible_recipe(recipe_id: int, user: User | None, db: Session) -> Recipe:
    recipe = db.get(Recipe, recipe_id)
    if not recipe:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recipe not found.")
    if recipe.status != "published":
        if not user or recipe.user_id != user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")
    return recipe


@router.get("/api/recipes/{recipe_id}/translations", response_model=list[RecipeTranslationOut])
def list_recipe_translations(
    recipe_id: int,
    current_user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    _get_accessible_recipe(recipe_id, current_user, db)
    rows = (
        db.query(RecipeTranslation)
        .filter(RecipeTranslation.recipe_id == recipe_id)
        .order_by(RecipeTranslation.created_at.asc())
        .all()
    )
    return [RecipeTranslationOut.model_validate(r) for r in rows]


@router.post("/api/recipes/{recipe_id}/translate", response_model=RecipeTranslationOut)
def translate_recipe(
    recipe_id: int,
    payload: TranslateRecipeRequest,
    current_user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    target_lang = payload.target_language.strip().lower()
    if target_lang not in SUPPORTED_TRANSLATION_LANGUAGES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported target language '{target_lang}'. Supported: {', '.join(sorted(SUPPORTED_TRANSLATION_LANGUAGES))}.",
        )

    recipe = _get_accessible_recipe(recipe_id, current_user, db)

    cached = (
        db.query(RecipeTranslation)
        .filter(
            RecipeTranslation.recipe_id == recipe.id,
            RecipeTranslation.target_language == target_lang,
        )
        .first()
    )
    if cached:
        return RecipeTranslationOut.model_validate(cached)

    try:
        translated = translate_recipe_with_gemini(
            recipe_data={
                "title": recipe.title,
                "description": recipe.description,
                "ingredients": recipe.ingredients,
                "steps": recipe.steps,
                "traditional_tips": recipe.traditional_tips,
            },
            target_language=target_lang,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    record = RecipeTranslation(
        recipe_id=recipe.id,
        target_language=target_lang,
        title=translated.title,
        description=translated.description,
        ingredients=[i.model_dump() for i in translated.ingredients],
        steps=[s.model_dump() for s in translated.steps],
        traditional_tips=translated.traditional_tips,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return RecipeTranslationOut.model_validate(record)
