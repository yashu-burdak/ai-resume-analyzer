import json
import anthropic
from app.core.config import get_settings
from app.core.logging import get_logger

logger = get_logger(__name__)

SYSTEM_PROMPT = """You are an expert technical recruiter and resume coach with 15 years of experience in the software engineering industry.
Analyze the provided resume against the job description and return a structured JSON evaluation.

Your analysis must be honest, specific, and actionable. Focus on:
- Actual skill and experience alignment (not just keyword presence)
- Concrete, specific improvement suggestions
- Real gaps the candidate must address

Return ONLY valid JSON — no markdown fences, no preamble."""

ANALYSIS_TEMPLATE = """
RESUME:
{resume_text}

---

JOB DESCRIPTION:
{job_description}

---

Return a JSON object with exactly these fields:
{{
  "match_score": <number 0-100, be precise and honest>,
  "overall_verdict": <one of: "Strong Match" | "Good Match" | "Partial Match" | "Weak Match">,
  "strengths": [<3-5 specific strengths from the resume that match the JD>],
  "gaps": [<3-5 specific gaps or missing requirements>],
  "suggestions": [<4-6 specific, actionable improvement suggestions>],
  "keywords_matched": [<technical keywords/skills present in both resume and JD>],
  "keywords_missing": [<important technical keywords in JD missing from resume>]
}}
"""


async def analyze_resume(resume_text: str, job_description: str) -> dict:
    """Send resume + JD to Claude and return structured analysis."""
    settings = get_settings()
    if not settings.anthropic_api_key or not settings.anthropic_api_key.strip() or settings.anthropic_api_key == "your_anthropic_api_key_here":
        raise ValueError("Anthropic API key is not configured. Please set ANTHROPIC_API_KEY in the backend/.env file.")

    client = anthropic.AsyncAnthropic(api_key=settings.anthropic_api_key)

    prompt = ANALYSIS_TEMPLATE.format(
        resume_text=resume_text[:6000],  # cap to avoid token overflow
        job_description=job_description[:3000],
    )

    logger.info("Sending analysis request to Claude API")

    message = await client.messages.create(
        model="claude-3-5-sonnet-20241022",
        max_tokens=1500,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": prompt}],
    )

    raw = message.content[0].text.strip()

    try:
        result = json.loads(raw)
    except json.JSONDecodeError:
        # Attempt to extract JSON from response if there's extra text
        import re
        match = re.search(r"\{.*\}", raw, re.DOTALL)
        if match:
            result = json.loads(match.group())
        else:
            logger.error(f"Claude returned non-JSON: {raw[:300]}")
            raise ValueError("AI returned an unparseable response. Please retry.")

    _validate_analysis(result)
    logger.info(f"Analysis complete — match score: {result['match_score']}")
    return result


def _validate_analysis(data: dict) -> None:
    required = ["match_score", "overall_verdict", "strengths", "gaps", "suggestions",
                 "keywords_matched", "keywords_missing"]
    for field in required:
        if field not in data:
            raise ValueError(f"AI response missing required field: {field}")

    if not (0 <= float(data["match_score"]) <= 100):
        raise ValueError("match_score must be between 0 and 100")
