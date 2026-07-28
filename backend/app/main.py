from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router

app = FastAPI(
    title="Password Security Testing Toolkit API",
    description="Educational, defensive password security analysis API. "
                 "No password is ever persisted, logged, or sent to a third "
                 "party except the opt-in HIBP k-anonymity check, which only "
                 "ever transmits a 5-character hash prefix.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["Cache-Control"] = "no-store"
    return response


app.include_router(router)


@app.get("/")
async def root():
    return {"service": "password-security-toolkit", "status": "running"}
