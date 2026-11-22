"""Brief 56: joint-pain = base joint of icons/body_pain.py with its own pain marking."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import body_pain  # noqa: E402

body_pain.main("joint-pain")
