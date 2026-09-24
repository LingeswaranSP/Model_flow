import sys
import os
import tempfile

# Ensure project root is in python path
root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)

# Ensure SQLite writes to temp directory in serverless environment if not configured
if os.environ.get("VERCEL") or os.environ.get("AWS_LAMBDA_FUNCTION_NAME"):
    tmp_db = os.path.join(tempfile.gettempdir(), "modelflow.db").replace("\\", "/")
    os.environ["DATABASE_URL"] = f"sqlite+aiosqlite:///{tmp_db}"

from backend.app.main import app
from backend.app.api.v1.router import api_v1_router

# Ensure routes are matched whether /api prefix is stripped or preserved
app.include_router(api_v1_router, prefix="/v1")
