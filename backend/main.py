import sys
import os
import tempfile

# Ensure both parent directory and backend directory are in sys.path
parent_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if parent_dir not in sys.path:
    sys.path.insert(0, parent_dir)

current_dir = os.path.dirname(os.path.abspath(__file__))
if current_dir not in sys.path:
    sys.path.insert(0, current_dir)

# Only override to system temp directory when running in serverless (e.g. Vercel/Lambda)
# where root filesystem is read-only:
if os.environ.get("VERCEL") or os.environ.get("AWS_LAMBDA_FUNCTION_NAME"):
    tmp_db = os.path.join(tempfile.gettempdir(), "modelflow.db").replace("\\", "/")
    os.environ["DATABASE_URL"] = f"sqlite+aiosqlite:///{tmp_db}"

from backend.app.main import app
from backend.app.api.v1.router import api_v1_router

# Ensure routes are also matched if /api prefix is stripped or preserved
app.include_router(api_v1_router, prefix="/v1")
