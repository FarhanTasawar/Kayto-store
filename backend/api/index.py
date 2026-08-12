import sys
import os

sys.path.append(os.path.join(os.path.dirname(__file__), ".."))

from app.main import app  # noqa: E402

# Vercel's Python runtime auto-detects a WSGI `app` object from this module.
