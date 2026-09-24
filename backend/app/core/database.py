import logging
from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import declarative_base
from backend.app.core.config import settings

import ssl
from urllib.parse import urlparse, parse_qs, urlencode, urlunparse

logger = logging.getLogger(__name__)

from sqlalchemy.pool import NullPool

# Normalize database URL
db_url = settings.DATABASE_URL
connect_args = {}

if db_url.startswith("sqlite://"):
    db_url = db_url.replace("sqlite://", "sqlite+aiosqlite://")
    connect_args["check_same_thread"] = False
elif "sqlite" in db_url:
    connect_args["check_same_thread"] = False
elif db_url.startswith("postgresql://") or db_url.startswith("postgres://"):
    if not db_url.startswith("postgresql+asyncpg://"):
        db_url = db_url.replace("postgresql://", "postgresql+asyncpg://", 1)
        db_url = db_url.replace("postgres://", "postgresql+asyncpg://", 1)

    # Clean query parameters incompatible with asyncpg (like channel_binding, sslmode)
    parsed = urlparse(db_url)
    q = parse_qs(parsed.query)
    q.pop("channel_binding", None)
    q.pop("sslmode", None)
    new_query = urlencode(q, doseq=True)
    db_url = urlunparse((parsed.scheme, parsed.netloc, parsed.path, parsed.params, new_query, parsed.fragment))

    ssl_ctx = ssl.create_default_context()
    ssl_ctx.check_hostname = False
    ssl_ctx.verify_mode = ssl.CERT_NONE
    connect_args["ssl"] = ssl_ctx
    # Critical for PgBouncer / Neon connection pooling: disable server-side prepared statement cache
    connect_args["statement_cache_size"] = 0
    connect_args["prepared_statement_cache_size"] = 0

engine_kwargs = {
    "echo": False,
    "connect_args": connect_args,
    "future": True,
}

if "postgresql" in db_url:
    # NullPool prevents stale cached connections when Neon suspends or PgBouncer rebalances
    engine_kwargs["poolclass"] = NullPool
else:
    engine_kwargs["pool_pre_ping"] = True

engine = create_async_engine(db_url, **engine_kwargs)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)

Base = declarative_base()


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
