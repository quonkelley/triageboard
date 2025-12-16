from fastapi import APIRouter, HTTPException, status
from ..schemas.auth import LoginRequest, LoginResponse
from ..core.security import authenticate_user, create_access_token

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=LoginResponse)
async def login(body: LoginRequest):
    user = authenticate_user(body.email, body.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Bad credentials"
        )
    token = create_access_token(user["email"])
    return LoginResponse(access_token=token)

