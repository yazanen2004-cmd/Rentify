"""
Rentify — main FastAPI application.

All API routes are prefixed with /v1/.
Legacy page-serving routes remain at root for backwards compat.
"""

from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.routes.auth import router as auth_router
from app.api.routes.bookings import router as bookings_router
from app.api.routes.listings import router as listings_router
from app.api.routes.pages import router as pages_router
from app.api.routes.uploads import router as uploads_router
from app.api.routes.users import router as users_router
from app.api.routes.verification import router as verification_router
from app.api.routes.contact import router as contact_router
from app.core.config import settings
from app.db.database import Base, engine

# Import all models so metadata.create_all picks them up
import app.models  # noqa: F401

app = FastAPI(
    title="Rentify API",
    description="Next-gen real estate Trust Layer platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.cors_origins.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Static files ─────────────────────────────────────────────────────────────
BASE_DIR = Path(__file__).resolve().parent.parent
STATIC_DIR = BASE_DIR / "static"
STATIC_DIR.mkdir(exist_ok=True)
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

# ── Create extensions + tables (dev only — use Alembic in prod) ──────────────
import logging as _logging
from sqlalchemy import text as _text

_logger = _logging.getLogger(__name__)

try:
    with engine.connect() as _conn:
        _conn.execute(_text("CREATE EXTENSION IF NOT EXISTS postgis"))
        _conn.execute(_text("CREATE EXTENSION IF NOT EXISTS btree_gist"))
        _conn.commit()
except Exception as _ext_err:
    _logger.warning("Could not create PostGIS/btree_gist extensions: %s", _ext_err)
    _logger.warning("Listings/Bookings tables require PostGIS Docker — run: docker-compose up -d")

try:
    Base.metadata.create_all(bind=engine)
except Exception as _tbl_err:
    _logger.warning("Some tables could not be created: %s", _tbl_err)
    _logger.warning("App will start, but PostGIS-dependent routes will fail until extensions are installed.")

# ── V1 API routes ────────────────────────────────────────────────────────────
app.include_router(auth_router, prefix="/v1")
app.include_router(users_router, prefix="/v1")
app.include_router(listings_router, prefix="/v1")
app.include_router(bookings_router, prefix="/v1")
app.include_router(uploads_router, prefix="/v1")
app.include_router(verification_router, prefix="/v1")
app.include_router(contact_router, prefix="/v1")

# ── Legacy HTML page routes (no prefix) ──────────────────────────────────────
app.include_router(pages_router)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "Rentify API"}
