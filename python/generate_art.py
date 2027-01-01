"""
BIRTHDAYFORHIM
========================================
MASTER ASCII ART GENERATOR

Made with love by Nada, for Sam.

Generates the three main illustrations:

01. Typographic Envelope
02. Sakura Bouquet
03. Heart-Shaped Love Box

Each illustration exports:
- Colored JSON artwork
- Plain-text preview
- Animation frames

Run:
    python python/generate_art.py

No external libraries required.
========================================
"""

from __future__ import annotations

import json
import sys

from pathlib import Path

from envelope import export_envelope
from sakura import export_sakura
from love_box import export_love_box


# ========================================
# 01. PROJECT PATHS
# ========================================

PYTHON_DIR = Path(__file__).resolve().parent

PROJECT_ROOT = PYTHON_DIR.parent

ART_DIR = PROJECT_ROOT / "assets" / "art"


# ========================================
# 02. ARTWORK CONFIGURATION
# ========================================

ARTWORKS = [
    {
        "name": "Typographic Envelope",
        "generator": export_envelope,
        "filename": "envelope.json",
        "animation": "envelope_animation.json"
    },
    {
        "name": "Sakura Bouquet",
        "generator": export_sakura,
        "filename": "sakura.json",
        "animation": "sakura_animation.json"
    },
    {
        "name": "Love Box",
        "generator": export_love_box,
        "filename": "love_box.json",
        "animation": "love_box_animation.json"
    }
]


# ========================================
# 03. VALIDATE JSON ARTWORK
# ========================================

def validate_artwork(path: Path):
    """
    Check that exported artwork contains
    the information needed by JavaScript.
    """

    if not path.exists():
        raise FileNotFoundError(
            f"Missing artwork: {path}"
        )

    with path.open(
        "r",
        encoding="utf-8"
    ) as file:
        data = json.load(file)

    required_fields = [
        "name",
        "width",
        "height",
        "palette",
        "rows"
    ]

    for field in required_fields:
        if field not in data:
            raise ValueError(
                f"{path.name} is missing '{field}'"
            )

    width = data["width"]
    height = data["height"]

    if not isinstance(width, int) or width <= 0:
        raise ValueError("Invalid artwork width.")

    if not isinstance(height, int) or height <= 0:
        raise ValueError("Invalid artwork height.")

    if len(data["rows"]) != height:
        raise ValueError(
            f"Incorrect row count in {path.name}"
        )

    # Check each colored typography row.
    for row in data["rows"]:

        if not isinstance(row, list):
            raise ValueError(
                "Artwork rows must contain segments."
            )

        total_width = 0

        for segment in row:

            if "text" not in segment:
                raise ValueError(
                    "Artwork segment missing text."
                )

            if "color" not in segment:
                raise ValueError(
                    "Artwork segment missing color."
                )

            total_width += len(segment["text"])

        if total_width != width:
            raise ValueError(
                f"Incorrect row width in {path.name}"
            )

    return data


# ========================================
# 04. VALIDATE ANIMATION
# ========================================

def validate_animation(path: Path):
    """
    Check animation dimensions and frames.
    """

    if not path.exists():
        raise FileNotFoundError(
            f"Missing animation: {path}"
        )

    with path.open(
        "r",
        encoding="utf-8"
    ) as file:
        data = json.load(file)

    frames = data.get("frames", [])

    if not frames:
        raise ValueError(
            f"No animation frames in {path.name}"
        )

    expected_width = data["width"]
    expected_height = data["height"]

    for index, frame in enumerate(frames):

        if frame["width"] != expected_width:
            raise ValueError(
                f"Invalid frame width at {index}"
            )

        if frame["height"] != expected_height:
            raise ValueError(
                f"Invalid frame height at {index}"
            )

        if len(frame["rows"]) != expected_height:
            raise ValueError(
                f"Invalid frame rows at {index}"
            )

    return len(frames)


# ========================================
# 05. GENERATE ALL ARTWORK
# ========================================

def generate_all():
    """
    Run every registered artwork generator.

    If one generator fails, report the
    error and continue with the others.
    """

    ART_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    print()
    print("=" * 55)
    print("BIRTHDAYFORHIM")
    print("MASTER ASCII ART GENERATOR")
    print("=" * 55)

    successful = []
    failed = []

    for artwork in ARTWORKS:

        name = artwork["name"]

        print()
        print("-" * 55)
        print(f"GENERATING: {name}")
        print("-" * 55)

        try:

            # Generate the artwork.
            artwork["generator"]()

            # Validate final colored artwork.
            json_path = (
                ART_DIR / artwork["filename"]
            )

            data = validate_artwork(json_path)

            # Validate animation frames.
            animation_path = (
                ART_DIR / artwork["animation"]
            )

            frame_count = validate_animation(
                animation_path
            )

            print()
            print(f"[SUCCESS] {name}")

            print(
                f"Dimensions: "
                f"{data['width']} x {data['height']}"
            )

            print(
                f"Animation frames: {frame_count}"
            )

            successful.append(name)

        except Exception as error:

            print()
            print(f"[FAILED] {name}")
            print(f"Reason: {error}")

            failed.append(name)

    return successful, failed


# ========================================
# 06. FINAL REPORT
# ========================================

def print_report(successful, failed):
    """
    Display a summary of the artwork
    generation process.
    """

    print()
    print("=" * 55)
    print("BIRTHDAYFORHIM")
    print("GENERATION REPORT")
    print("=" * 55)

    print()
    print(f"Successful: {len(successful)}")
    print(f"Failed: {len(failed)}")

    if successful:

        print()
        print("Completed artwork:")

        for name in successful:
            print(f"  [OK] {name}")

    if failed:

        print()
        print("Artwork needing attention:")

        for name in failed:
            print(f"  [ERROR] {name}")

    print()
    print("Artwork directory:")
    print(ART_DIR)

    print()

    if not failed:

        print("All artwork generated successfully!")
        print("Made with love, for Sam.")

    else:

        print(
            "Some artwork could not be generated."
        )

        print(
            "Check the errors above before "
            "integrating the artwork."
        )

    print()


# ========================================
# 07. MAIN PROGRAM
# ========================================

def main():

    successful, failed = generate_all()

    print_report(successful, failed)

    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main()