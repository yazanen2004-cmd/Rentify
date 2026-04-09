"""
Celery application — broker is Redis.

Start worker:
    celery -A app.workers.celery_app worker --loglevel=info --pool=solo

Start beat (optional, for periodic tasks):
    celery -A app.workers.celery_app beat --loglevel=info
"""

from celery import Celery

from app.core.config import settings

celery = Celery(
    "rentify_workers",
    broker=settings.redis_url,
    backend=settings.redis_url,
)

celery.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_acks_late=True,
    worker_prefetch_multiplier=1,
)

# Auto-discover tasks in app.workers.tasks.*
celery.autodiscover_tasks(["app.workers.tasks"])
