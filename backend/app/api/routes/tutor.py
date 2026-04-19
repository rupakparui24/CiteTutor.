from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.tutor import FlashcardResponse, QuizResponse, TutorRequest, TutorResponse
from app.services.tutor_service import tutor_service

router = APIRouter(prefix="/tutor", tags=["tutor"])


@router.post("/explain", response_model=TutorResponse)
def explain(
    payload: TutorRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TutorResponse:
    return tutor_service.explain(db, current_user, payload.prompt, payload.document_ids, depth=payload.depth)


@router.post("/summarize", response_model=TutorResponse)
def summarize(
    payload: TutorRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TutorResponse:
    return tutor_service.summarize(db, current_user, payload.prompt, payload.document_ids)


@router.post("/quiz", response_model=QuizResponse)
def quiz(
    payload: TutorRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> QuizResponse:
    return tutor_service.quiz(db, current_user, payload.prompt, payload.document_ids)


@router.post("/flashcards", response_model=FlashcardResponse)
def flashcards(
    payload: TutorRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> FlashcardResponse:
    return tutor_service.flashcards(db, current_user, payload.prompt, payload.document_ids)
