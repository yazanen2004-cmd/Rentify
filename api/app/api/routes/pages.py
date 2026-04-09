from pathlib import Path

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

router = APIRouter(tags=["Pages"])

TEMPLATES_DIR = Path(__file__).resolve().parent.parent.parent.parent / "templates"


def template(name: str) -> FileResponse:
    path = TEMPLATES_DIR / name
    if not path.is_file():
        raise HTTPException(
            status_code=404,
            detail=f"Page not found",
        )
    return FileResponse(str(path))


# ── Public pages ──────────────────────────────────────────────────────────────

@router.get("/", include_in_schema=False)
def homepage():
    return template("index.html")


@router.get("/login", include_in_schema=False)
def login():
    return template("login.html")


@router.get("/contact", include_in_schema=False)
def contact():
    return template("contact.html")


# ── Guest / search pages ──────────────────────────────────────────────────────

@router.get("/search", include_in_schema=False)
def search():
    return template("search.html")


@router.get("/search/map", include_in_schema=False)
def search_map():
    return template("search_map.html")


@router.get("/property", include_in_schema=False)
def property_listing():
    return template("property.html")


@router.get("/checkout", include_in_schema=False)
def checkout():
    return template("checkout.html")


@router.get("/favourites", include_in_schema=False)
def favourites():
    return template("favourites.html")


# ── Authenticated user pages ───────────────────────────────────────────────────

@router.get("/profile", include_in_schema=False)
def profile():
    return template("profile.html")


# ── Host / listing management pages ───────────────────────────────────────────

@router.get("/hosting", include_in_schema=False)
def hosting_overview():
    return template("hosting_overview.html")


@router.get("/hosting/dashboard", include_in_schema=False)
def dashboard():
    return template("dashboard.html")


@router.get("/hosting/dashboard/active", include_in_schema=False)
def active_dashboard():
    return template("active_dashboard.html")


@router.get("/hosting/add", include_in_schema=False)
def add_property():
    return template("add_property.html")


@router.get("/hosting/add/step1", include_in_schema=False)
def add_property_step1():
    return template("add_property_step1.html")


@router.get("/hosting/pricing", include_in_schema=False)
def pricing():
    return template("pricing.html")


@router.get("/hosting/pricing/manage", include_in_schema=False)
def pricing_management():
    return template("pricing_management.html")
