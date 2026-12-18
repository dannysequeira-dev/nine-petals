#!/usr/bin/env python3
"""Convenient entry point for the Nine Petals terminal studio."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent / "cli" / "python"))
from nine_petals import main  # resolves the CLI module on the inserted directory

if __name__ == "__main__":
    raise SystemExit(main())
