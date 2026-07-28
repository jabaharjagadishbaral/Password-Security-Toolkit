from dataclasses import asdict

from fastapi import APIRouter, HTTPException

from app.schemas.models import (
    AnalyzeRequest, GenerateRequest, PolicyValidateRequest,
    BulkAuditRequest, HibpPrefixRequest,
)
from app.services.analyzer import analyze_password
from app.services.generator import generate_random, generate_pronounceable, generate_passphrase
from app.services.policy import validate_policy
from app.services.health import audit_passwords
from app.services.hibp import check_prefix, HibpError

router = APIRouter(prefix="/api")


@router.post("/analyze")
async def analyze(req: AnalyzeRequest):
    result = analyze_password(req.password)
    return asdict(result)


@router.post("/generate")
async def generate(req: GenerateRequest):
    if req.mode == "random":
        value = generate_random(
            length=req.length,
            use_upper=req.use_upper,
            use_lower=req.use_lower,
            use_numbers=req.use_numbers,
            use_symbols=req.use_symbols,
            avoid_ambiguous=req.avoid_ambiguous,
            custom_symbols=req.custom_symbols,
        )
    elif req.mode == "pronounceable":
        value = generate_pronounceable(
            length=req.length, use_numbers=req.use_numbers, use_symbols=req.use_symbols
        )
    else:
        value = generate_passphrase(
            word_count=req.word_count,
            separator=req.separator,
            capitalize=req.capitalize,
            include_number=req.include_number,
        )
    analysis = analyze_password(value)
    return {"password": value, "analysis": asdict(analysis)}


@router.post("/policy/validate")
async def policy_validate(req: PolicyValidateRequest):
    context = {"username": req.username or "", "email": req.email or ""}
    return validate_policy(req.password, req.policy, context)


@router.post("/audit/bulk")
async def bulk_audit(req: BulkAuditRequest):
    if len(req.passwords) == 0:
        raise HTTPException(status_code=400, detail="No passwords provided.")
    return audit_passwords(req.passwords)


@router.post("/hibp/check")
async def hibp_check(req: HibpPrefixRequest):
    try:
        suffixes = await check_prefix(req.prefix)
    except HibpError as e:
        raise HTTPException(status_code=502, detail=str(e))
    return {"prefix": req.prefix.upper(), "suffixes": suffixes}


@router.get("/health")
async def health():
    return {"status": "ok"}
