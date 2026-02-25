from fastapi import FastAPI, APIRouter
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Create the main app
app = FastAPI(title="EliteMotors API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Health check endpoint
@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "message": "EliteMotors API is running"}

# Include the router
app.include_router(api_router)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Serve static files from /public directory
PUBLIC_DIR = ROOT_DIR.parent / "public"

# Mount static directories
if PUBLIC_DIR.exists():
    app.mount("/css", StaticFiles(directory=PUBLIC_DIR / "css"), name="css")
    app.mount("/js", StaticFiles(directory=PUBLIC_DIR / "js"), name="js")
    app.mount("/admin", StaticFiles(directory=PUBLIC_DIR / "admin", html=True), name="admin")

# Serve HTML pages
@app.get("/")
async def serve_home():
    return FileResponse(PUBLIC_DIR / "index.html")

@app.get("/inventory.html")
async def serve_inventory():
    return FileResponse(PUBLIC_DIR / "inventory.html")

@app.get("/bike-detail.html")
async def serve_bike_detail():
    return FileResponse(PUBLIC_DIR / "bike-detail.html")

@app.get("/contact.html")
async def serve_contact():
    return FileResponse(PUBLIC_DIR / "contact.html")

# Catch-all for SPA-like routing (fallback to index.html)
@app.get("/{full_path:path}")
async def serve_spa(full_path: str):
    # Check if it's a file request
    file_path = PUBLIC_DIR / full_path
    if file_path.exists() and file_path.is_file():
        return FileResponse(file_path)
    
    # Check for .html extension
    html_path = PUBLIC_DIR / f"{full_path}.html"
    if html_path.exists():
        return FileResponse(html_path)
    
    # Default to index.html
    return FileResponse(PUBLIC_DIR / "index.html")
