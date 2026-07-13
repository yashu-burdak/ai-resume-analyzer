import io
from fastapi import UploadFile, HTTPException
from app.core.logging import get_logger

logger = get_logger(__name__)

ALLOWED_TYPES = {
    "application/pdf": "pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
    "text/plain": "txt",
}

MAX_FILE_SIZE_MB = 5


async def extract_text(file: UploadFile) -> str:
    """Extract plain text from uploaded resume (PDF, DOCX, or TXT)."""
    content_type = file.content_type or ""
    file_ext = ALLOWED_TYPES.get(content_type)

    if not file_ext:
        # fallback: check filename extension (case-insensitive)
        name = (file.filename or "").lower()
        if name.endswith(".pdf"):
            file_ext = "pdf"
        elif name.endswith(".docx"):
            file_ext = "docx"
        elif name.endswith(".txt"):
            file_ext = "txt"
        else:
            raise HTTPException(
                status_code=415,
                detail="Unsupported file type. Please upload PDF, DOCX, or TXT.",
            )

    raw = await file.read()
    if len(raw) > MAX_FILE_SIZE_MB * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Maximum allowed size is {MAX_FILE_SIZE_MB}MB.",
        )

    try:
        if file_ext == "pdf":
            return _extract_pdf(raw)
        elif file_ext == "docx":
            return _extract_docx(raw)
        else:
            return raw.decode("utf-8", errors="replace")
    except Exception as e:
        logger.error(f"File extraction failed: {e}")
        raise HTTPException(status_code=422, detail=f"Could not parse file: {str(e)}")


def _extract_pdf(raw: bytes) -> str:
    import PyPDF2

    reader = PyPDF2.PdfReader(io.BytesIO(raw))
    pages = [page.extract_text() or "" for page in reader.pages]
    text = "\n".join(pages).strip()
    if not text:
        raise ValueError("PDF appears to be scanned or image-based — no text extracted.")
    return text


def _extract_docx(raw: bytes) -> str:
    from docx import Document

    doc = Document(io.BytesIO(raw))
    paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
    return "\n".join(paragraphs)
