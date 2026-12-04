"""Shared identity for the public site and the editorial generators."""
import json
from pathlib import Path

_identity = json.loads((Path(__file__).resolve().parents[1] / "newsroom-runtime/brand.json").read_text(encoding="utf-8"))
NAME = _identity["name"]
SUBTITLE = _identity["subtitle"]
POSITIONING = _identity["positioning"]
PUBLIC_BASE = _identity["publicBase"]
