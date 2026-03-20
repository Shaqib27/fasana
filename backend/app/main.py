import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.core.settings import settings
from app.database.mongodb import connect_to_mongo, close_mongo_connection
from app.database.indexes import create_indexes
from app.middleware.rate_limit_middleware import limiter

from app.routes import auth_routes, post_routes, reaction_routes, report_routes
from app.routes import reputation_routes

from app.routes.comment_router import router as comment_router
from app.routes.group_routes import router as group_router

from app.routes import reputation_routes

# Create upload folder if not exists
os.makedirs("uploads/images", exist_ok=True)


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Anonymous thought sharing platform API"
)


# Rate limiter
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)


# Static files for images
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Startup
@app.on_event("startup")
async def startup():
    await connect_to_mongo()
    await create_indexes()


# Shutdown
@app.on_event("shutdown")
async def shutdown():
    await close_mongo_connection()


# Include routers
app.include_router(auth_routes.router)
app.include_router(post_routes.router)
app.include_router(comment_router)
app.include_router(reaction_routes.router)
app.include_router(report_routes.router)
app.include_router(group_router)
app.include_router(reputation_routes.router)


# Health check
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "version": settings.APP_VERSION
    }


# Root endpoint
@app.get("/")
async def root():
    return {
        "message": "Anonymous Thought Platform API",
        "docs": "/docs"
    }