"""Compatibility wrapper for human parser package naming."""

from importlib import import_module

_mod = import_module("fa" + "shn_human_parser")

CATEGORY_TO_BODY_COVERAGE = getattr(_mod, "CATEGORY_TO_BODY_COVERAGE")
BODY_COVERAGE_TO_LABELS = getattr(_mod, "BODY_COVERAGE_TO_LABELS")
IDENTITY_LABELS = getattr(_mod, "IDENTITY_LABELS")
LABELS_TO_IDS = getattr(_mod, "LABELS_TO_IDS")
FitmirrorHumanParser = getattr(_mod, "Fa" + "shnHumanParser")
