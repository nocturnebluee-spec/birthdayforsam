"""
BIRTHDAYFORHIM | THE TYPOGRAPHIC LOVE BOX
Made by Nada, for Sam.

Creates a heart-shaped gift box using
repeated "you heal me" typography.

Exports:
- love_box.json
- love_box.txt
- love_box_animation.json

Requires art_engine.py.
No external dependencies.
"""

from __future__ import annotations

import json
import math
from pathlib import Path

from art_engine import ASCIIArtEngine, COLORS


# ========================================
# 01. CONFIGURATION
# ========================================

PYTHON_DIR = Path(__file__).resolve().parent
ART_DIR = PYTHON_DIR.parent / "assets" / "art"

NAME = "love_box"

WIDTH = 120
HEIGHT = 54

PHRASE = "you heal me "

FRAME_COUNT = 20


# ========================================
# 02. HEART SILHOUETTE
# ========================================

def inside_heart(x: int, y: int) -> bool:
    """
    Create a heart silhouette adjusted
    for a monospace character grid.
    """

    nx = (x - (WIDTH - 1) / 2) / (WIDTH * 0.42)

    ny = (
        ((HEIGHT - 1) / 2 - y)
        / (HEIGHT * 0.43)
    )

    return (
        (nx * nx + ny * ny - 1) ** 3
        - nx * nx * ny ** 3
    ) <= 0


# ========================================
# 03. DIMENSIONAL COLOR LAYERS
# ========================================

def color_at(x: int, y: int) -> str:
    """
    Use colored typography to suggest
    ribbons, folds and dimensional shading.
    """

    cx = (WIDTH - 1) / 2

    dx = abs(x - cx)

    # Central ribbon highlights.
    if dx < 1.7:
        return "cream"

    if dx < 4.0:
        return "gold"

    # Curved gift-box lid seam.
    seam_y = 23 + 0.065 * dx

    if abs(y - seam_y) < 1.2:
        return "cream"

    if abs(y - seam_y) < 2.5:
        return "blush"

    # Lower dimensional shading.
    if y > 38:
        if x > cx:
            return "dim"

        return "rose"

    # Upper-left highlights.
    if x < cx - 25 and y < 22:
        return "blush"

    # Right-side shadows.
    if x > cx + 30:
        return "dim"

    return "rose"


# ========================================
# 04. GENERATE TYPOGRAPHIC HEART
# ========================================

def create_love_box() -> ASCIIArtEngine:
    """
    Fill the heart silhouette with letters
    from the repeated phrase "you heal me".

    The letters themselves form the shape.
    """

    art = ASCIIArtEngine(
        WIDTH,
        HEIGHT,
        NAME
    )

    for y in range(HEIGHT):

        for x in range(WIDTH):

            if not inside_heart(x, y):
                continue

            # Stagger the repeated typography.
            index = (x + y * 3) % len(PHRASE)

            char = PHRASE[index]

            if char == " ":
                continue

            art.set_char(
                x,
                y,
                char,
                color_at(x, y),
                layer=1
            )

    return art


# ========================================
# 05. PROGRESSIVE REVEAL FRAMES
# ========================================

def make_reveal_frames(
    art: ASCIIArtEngine
) -> list[ASCIIArtEngine]:
    """
    Reveal the heart from its center outward.

    Each frame preserves the original
    character positions and color layers.
    """

    frames = []

    cx = (WIDTH - 1) / 2
    cy = (HEIGHT - 1) / 2

    max_distance = math.hypot(cx, cy)

    for index in range(FRAME_COUNT):

        progress = index / (FRAME_COUNT - 1)

        frame = ASCIIArtEngine(
            WIDTH,
            HEIGHT,
            f"{NAME}_frame_{index:02d}"
        )

        for y, row in enumerate(art.grid):

            for x, cell in enumerate(row):

                distance = math.hypot(
                    x - cx,
                    y - cy
                )

                visible = (
                    distance
                    <= progress * max_distance
                )

                if visible and cell.char != " ":

                    frame.set_char(
                        x,
                        y,
                        cell.char,
                        cell.color,
                        cell.layer
                    )

        frames.append(frame)

    return frames


# ========================================
# 06. VALIDATION
# ========================================

def validate(
    art: ASCIIArtEngine,
    frames: list[ASCIIArtEngine]
) -> int:
    """
    Validate artwork dimensions,
    character count and reveal frames.
    """

    assert len(art.grid) == HEIGHT

    assert all(
        len(row) == WIDTH
        for row in art.grid
    )

    visible = sum(
        cell.char != " "
        for row in art.grid
        for cell in row
    )

    assert visible > 2000, (
        "Not enough typography in the love box."
    )

    assert len(frames) == FRAME_COUNT

    assert frames[-1].to_text() == art.to_text()

    assert all(
        cell.char == " "
        for row in frames[0].grid
        for cell in row
    )

    return visible


# ========================================
# 07. EXPORT ARTWORK
# ========================================

def export_love_box() -> dict[str, Path]:
    """
    Export final artwork and animation data
    for JavaScript integration.
    """

    ART_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    art = create_love_box()

    frames = make_reveal_frames(art)

    visible = validate(art, frames)

    # Output locations.
    json_path = ART_DIR / "love_box.json"

    text_path = ART_DIR / "love_box.txt"

    animation_path = (
        ART_DIR / "love_box_animation.json"
    )

    # Export final artwork.
    art.save_json(json_path)

    # Export readable preview.
    art.save_text(text_path)

    # Export colored animation frames.
    animation = {
        "name": NAME,
        "type": "center_out_reveal",
        "phrase": PHRASE.strip(),
        "width": WIDTH,
        "height": HEIGHT,
        "frame_count": FRAME_COUNT,
        "palette": COLORS,
        "frames": [
            frame.to_dict()
            for frame in frames
        ]
    }

    animation_path.write_text(
        json.dumps(
            animation,
            ensure_ascii=False,
            separators=(",", ":")
        ),
        encoding="utf-8"
    )

    print("BIRTHDAYFORHIM | THE LOVE BOX")

    print(
        f"Validation passed: "
        f"{visible} visible typography characters"
    )

    print(f"Reveal frames: {len(frames)}")

    print(art.to_text())

    print("\nExported:")

    for path in (
        json_path,
        text_path,
        animation_path
    ):
        print(path)

    return {
        "json": json_path,
        "text": text_path,
        "animation": animation_path
    }


# ========================================
# 08. MAIN PROGRAM
# ========================================

if __name__ == "__main__":
    export_love_box()