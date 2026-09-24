import os
import sys

# Ensure repository root is in python path so backend package can be imported
root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)

from backend.app.main import app
from backend.app.api.v1.router import api_v1_router

# Ensure routes match whether Vercel preserves /api prefix or strips it
try:
    app.include_router(api_v1_router, prefix="/v1")
except Exception:
    pass

# Export app for Vercel Serverless Function runtime
