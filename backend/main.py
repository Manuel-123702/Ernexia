"""
ERNEXIA - Specialized AI & Analytics Intelligence Service
Built with FastAPI & Python for Next.js App Router orchestration.
Provides:
  - Smart business duplicate risk scoring & fuzzy match analysis
  - Smart ranking & search recommendations
  - Automated content moderation & quality scoring
  - Cameroon geographical normalization & locality resolution
"""

import re
import difflib
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="ERNEXIA Intelligence Engine",
    description="Specialized backend service for Cameroon-wide discovery, duplicate prevention, and ranking",
    version="2.2.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- Models ---------------- #

class DuplicateCheckRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    city: str = Field(..., min_length=2, max_length=80)
    whatsapp: Optional[str] = None
    existing_businesses: List[Dict[str, Any]] = Field(default_factory=list)

class DuplicateCheckResponse(BaseModel):
    is_duplicate: bool
    confidence_score: float  # 0.0 to 1.0
    risk_level: str  # "LOW", "MEDIUM", "HIGH"
    signals: List[str]
    matched_business: Optional[Dict[str, Any]] = None
    recommendation: str

class ContentModerationRequest(BaseModel):
    title: str
    description: str
    category: Optional[str] = None

class ContentModerationResponse(BaseModel):
    passed: bool
    quality_score: float  # 0 to 100
    flagged_terms: List[str]
    improvements: List[str]

class RankingRequest(BaseModel):
    query: Optional[str] = None
    city: Optional[str] = None
    category: Optional[str] = None
    businesses: List[Dict[str, Any]]

# ---------------- Algorithms ---------------- #

def normalize_text(text: str) -> str:
    cleaned = re.sub(r"[^\w\s]", " ", text.lower())
    return " ".join(cleaned.split())

def string_similarity(a: str, b: str) -> float:
    return difflib.SequenceMatcher(None, normalize_text(a), normalize_text(b)).ratio()

# ---------------- Endpoints ---------------- #

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "ernexia-python-ai-intelligence",
        "region_scope": "Cameroon-wide (All 10 Regions)",
        "version": "2.2.0"
    }

@app.post("/api/v1/duplicate-detector", response_model=DuplicateCheckResponse)
def evaluate_duplicate_risk(payload: DuplicateCheckRequest):
    """
    Evaluates multi-signal duplicate risks:
    - Name fuzzy similarity (Levenshtein ratio)
    - Locality & City co-occurrence
    - Contact phone/whatsapp matching
    """
    signals: List[str] = []
    norm_new_name = normalize_text(payload.name)
    norm_new_city = normalize_text(payload.city)
    
    highest_score = 0.0
    best_match: Optional[Dict[str, Any]] = None

    for item in payload.existing_businesses:
        existing_name = item.get("name", "")
        existing_city = item.get("city", "")
        existing_whatsapp = item.get("whatsappNumber") or item.get("whatsapp_number") or ""

        # Similarity calculation
        name_sim = string_similarity(norm_new_name, existing_name)
        same_city = (norm_new_city == normalize_text(existing_city))
        
        # Phone check
        phone_match = False
        if payload.whatsapp and existing_whatsapp:
            clean_new_phone = re.sub(r"\D", "", payload.whatsapp)
            clean_existing_phone = re.sub(r"\D", "", existing_whatsapp)
            if len(clean_new_phone) >= 8 and clean_new_phone[-8:] == clean_existing_phone[-8:]:
                phone_match = True

        current_score = name_sim * 0.65
        if same_city:
            current_score += 0.25
        if phone_match:
            current_score += 0.35

        current_score = min(1.0, current_score)

        if current_score > highest_score:
            highest_score = current_score
            best_match = item

    if highest_score >= 0.85:
        risk_level = "HIGH"
        signals.append("High name and city correlation with registered business.")
        is_dup = True
        recommendation = "Reject or hold for manual admin review queue."
    elif highest_score >= 0.65:
        risk_level = "MEDIUM"
        signals.append("Moderate similarity to existing business. Potential franchise or branch.")
        is_dup = False
        recommendation = "Flag for review without blocking legitimate branches."
    else:
        risk_level = "LOW"
        is_dup = False
        recommendation = "Clear to proceed without restriction."

    return DuplicateCheckResponse(
        is_duplicate=is_dup,
        confidence_score=round(highest_score, 2),
        risk_level=risk_level,
        signals=signals,
        matched_business=best_match if highest_score >= 0.65 else None,
        recommendation=recommendation
    )

@app.post("/api/v1/content-moderator", response_model=ContentModerationResponse)
def moderate_listing_content(payload: ContentModerationRequest):
    """
    Checks listing descriptions for quality, completeness, and scam patterns.
    """
    prohibited_keywords = [
        "100% free money", "guaranteed lottery", "pyramid", "ponzi",
        "hacked credit card", "counterfeit bills"
    ]
    
    text = (payload.title + " " + payload.description).lower()
    flagged = [kw for kw in prohibited_keywords if kw in text]
    
    score = 100.0
    improvements: List[str] = []

    if len(payload.description.strip()) < 30:
        score -= 25.0
        improvements.append("Add more details to your business description to boost search discoverability.")

    if len(payload.title.strip()) < 3:
        score -= 30.0
        improvements.append("Title is too brief.")

    if flagged:
        score -= 60.0

    score = max(0.0, score)

    return ContentModerationResponse(
        passed=len(flagged) == 0 and score >= 40.0,
        quality_score=round(score, 1),
        flagged_terms=flagged,
        improvements=improvements
    )

@app.post("/api/v1/recommendations")
def rank_search_recommendations(payload: RankingRequest):
    """
    Ranks businesses dynamically based on keyword match, location match, verified status, and featured tiers.
    """
    results = []
    q_norm = normalize_text(payload.query or "")
    c_norm = normalize_text(payload.city or "")

    for b in payload.businesses:
        score = 10.0
        b_name = normalize_text(b.get("name", ""))
        b_desc = normalize_text(b.get("description", ""))
        b_city = normalize_text(b.get("city", ""))

        if q_norm:
            if q_norm in b_name:
                score += 50.0
            elif string_similarity(q_norm, b_name) > 0.6:
                score += 30.0
            if q_norm in b_desc:
                score += 15.0

        if c_norm and (c_norm == b_city or c_norm in b_city):
            score += 25.0

        if b.get("isFeatured") or b.get("is_featured"):
            score += 30.0

        if b.get("verifiedBadge") or b.get("verified_badge"):
            score += 10.0

        b_copy = dict(b)
        b_copy["_relevance_score"] = round(score, 1)
        results.append(b_copy)

    results.sort(key=lambda x: x["_relevance_score"], reverse=True)
    return {"results": results, "total": len(results)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

