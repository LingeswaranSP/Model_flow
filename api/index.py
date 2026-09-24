import os
import sys

# Ensure repository root and current working directory are in python path
root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)

cwd = os.getcwd()
if cwd not in sys.path:
    sys.path.insert(0, cwd)

from backend.app.main import app
from backend.app.api.v1.router import api_v1_router

# Ensure routes match whether Vercel preserves /api prefix or strips it
try:
    app.include_router(api_v1_router, prefix="/v1")
except Exception:
    pass
