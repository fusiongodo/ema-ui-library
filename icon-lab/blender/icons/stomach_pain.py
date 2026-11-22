"""Brief 56: stomach-pain = base stomach of icons/body_pain.py with its own pain marking."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import body_pain  # noqa: E402

body_pain.main("stomach-pain")
