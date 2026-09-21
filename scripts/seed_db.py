import asyncio
import sys
from pathlib import Path

# Add workspace root to python path
root_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root_dir))

from backend.app.core.database import AsyncSessionLocal, engine, Base
from backend.app.core.seed import seed_initial_models


async def main():
    print("Connecting to database...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        await seed_initial_models(session)
    print("Database models successfully verified and seeded.")


if __name__ == "__main__":
    asyncio.run(main())
