from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Recipe, User

router = APIRouter(tags=["community"])


class ContributorOut(BaseModel):
    id: int
    username: str
    display_name: str

    model_config = {"from_attributes": True}


class CommunityRecipeOut(BaseModel):
    id: int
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
    created_at: datetime
    contributor: ContributorOut


class CommunityFeedOut(BaseModel):
    items: list[CommunityRecipeOut]
    total: int
    page: int
    page_size: int


class PublicProfileOut(BaseModel):
    username: str
    display_name: str
    bio: str | None = None
    created_at: datetime
    recipes: list[CommunityRecipeOut]


def _to_community_recipe(recipe: Recipe, user: User) -> CommunityRecipeOut:
    return CommunityRecipeOut(
        id=recipe.id,
        title=recipe.title,
        description=recipe.description,
        servings=recipe.servings,
        preparation_time=recipe.preparation_time,
        cooking_time=recipe.cooking_time,
        ingredients=recipe.ingredients,
        steps=recipe.steps,
        traditional_tips=recipe.traditional_tips,
        uncertain_details=recipe.uncertain_details,
        original_language=recipe.original_language,
        display_language=recipe.display_language,
        heritage_story=recipe.heritage_story,
        created_at=recipe.created_at,
        contributor=ContributorOut.model_validate(user),
    )


@router.get("/api/community/recipes", response_model=CommunityFeedOut)
def list_community_recipes(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=12, ge=1, le=50),
    search: str | None = Query(default=None, max_length=100),
    language: str | None = Query(default=None, max_length=20),
    db: Session = Depends(get_db),
):
    query = (
        db.query(Recipe, User)
        .join(User, Recipe.user_id == User.id)
        .filter(Recipe.status == "published")
    )

    if search and search.strip():
        query = query.filter(Recipe.title.ilike(f"%{search.strip()}%"))

    if language and language.strip():
        query = query.filter(Recipe.original_language == language.strip())

    total = query.count()
    rows = (
        query.order_by(Recipe.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return CommunityFeedOut(
        items=[_to_community_recipe(recipe, user) for recipe, user in rows],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/api/community/recipes/{recipe_id}", response_model=CommunityRecipeOut)
def get_community_recipe(recipe_id: int, db: Session = Depends(get_db)):
    row = (
        db.query(Recipe, User)
        .join(User, Recipe.user_id == User.id)
        .filter(Recipe.id == recipe_id, Recipe.status == "published")
        .first()
    )
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Published recipe not found.")
    recipe, user = row
    return _to_community_recipe(recipe, user)


@router.get("/api/users/{username}", response_model=PublicProfileOut)
def get_public_profile(username: str, db: Session = Depends(get_db)):
    normalized = username.strip().lower()
    user = db.query(User).filter(User.username == normalized).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    published = (
        db.query(Recipe)
        .filter(Recipe.user_id == user.id, Recipe.status == "published")
        .order_by(Recipe.created_at.desc())
        .all()
    )

    return PublicProfileOut(
        username=user.username,
        display_name=user.display_name,
        bio=user.bio,
        created_at=user.created_at,
        recipes=[_to_community_recipe(r, user) for r in published],
    )
