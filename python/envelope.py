"""
BIRTHDAYFORHIM
========================================
THE TYPOGRAPHIC ENVELOPE

Made by Nada, for Sam.

An envelope constructed from repeated
"i love you" typography.

Features:
- Envelope-shaped silhouette
- Triangular closing flap
- Diagonal envelope folds
- Colored typography
- Layered highlights
- Progressive reveal frames
- JSON export for JavaScript
- Plain-text preview

Requires:
    python/art_engine.py

No external libraries required.
========================================
"""

from __future__ import annotations

import json
import math

from pathlib import Path

from art_engine import ASCIIArtEngine, COLORS


# ========================================
# 01. PROJECT PATHS
# ========================================

PYTHON_DIR = Path(__file__).resolve().parent

PROJECT_ROOT = PYTHON_DIR.parent

ART_DIR = PROJECT_ROOT / "assets" / "art"


# ========================================
# 02. ARTWORK CONFIGURATION
# ========================================

ART_NAME = "love_envelope"

WIDTH = 108
HEIGHT = 42

PHRASE = "i love you"

FRAME_COUNT = 18


# ========================================
# 03. ENVELOPE GEOMETRY
# ========================================

# Envelope body boundaries

BODY_LEFT = 9
BODY_RIGHT = WIDTH - 10

BODY_TOP = 15
BODY_BOTTOM = 37

# Envelope flap

FLAP_PEAK_X = WIDTH // 2
FLAP_PEAK_Y = 4

# Fold intersection

FOLD_CENTER_X = WIDTH // 2
FOLD_CENTER_Y = 27


# ========================================
# 04. HELPER FUNCTIONS
# ========================================

def clamp(value, minimum, maximum):
    """Keep a number inside a given range."""

    return max(minimum, min(maximum, value))


def interpolate(start, end, amount):
    """Linear interpolation."""

    return start + (end - start) * amount


def distance_to_segment(
    px,
    py,
    x1,
    y1,
    x2,
    y2
):
    """
    Calculate the distance between a point
    and a line segment.

    Used to create typographic fold highlights.
    """

    dx = x2 - x1
    dy = y2 - y1

    length_squared = dx * dx + dy * dy

    if length_squared == 0:
        return math.hypot(px - x1, py - y1)

    t = (
        (px - x1) * dx
        + (py - y1) * dy
    ) / length_squared

    t = clamp(t, 0.0, 1.0)

    closest_x = x1 + t * dx
    closest_y = y1 + t * dy

    return math.hypot(
        px - closest_x,
        py - closest_y
    )


# ========================================
# 05. ENVELOPE SILHOUETTE
# ========================================

def inside_envelope(x, y):
    """
    Determine whether a character belongs
    to the envelope silhouette.

    The silhouette consists of:

    1. A rectangular envelope body.
    2. A triangular flap rising above it.

    No conventional outline characters
    are used to draw the envelope.
    """

    # Rectangular lower body

    inside_body = (
        BODY_LEFT <= x <= BODY_RIGHT
        and BODY_TOP <= y <= BODY_BOTTOM
    )

    if inside_body:
        return True

    # Triangular upper flap

    if not (
        FLAP_PEAK_Y <= y < BODY_TOP
    ):
        return False

    progress = (
        (y - FLAP_PEAK_Y)
        / (BODY_TOP - FLAP_PEAK_Y)
    )

    half_width = (
        (BODY_RIGHT - BODY_LEFT)
        / 2
    ) * progress

    left_edge = FLAP_PEAK_X - half_width
    right_edge = FLAP_PEAK_X + half_width

    return left_edge <= x <= right_edge


# ========================================
# 06. ENVELOPE COLOR LAYERS
# ========================================

def envelope_color(x, y):
    """
    Assign colors to different parts
    of the typographic envelope.

    The words remain the drawing material.

    Color creates the appearance of folds,
    highlights, and dimensionality.
    """

    # Upper triangular flap

    if y < BODY_TOP:
        if y < 9:
            return "gold"

        return "blush"

    # Left diagonal fold

    left_fold_distance = distance_to_segment(
        x,
        y,
        BODY_LEFT,
        BODY_TOP,
        FOLD_CENTER_X,
        FOLD_CENTER_Y
    )

    # Right diagonal fold

    right_fold_distance = distance_to_segment(
        x,
        y,
        BODY_RIGHT,
        BODY_TOP,
        FOLD_CENTER_X,
        FOLD_CENTER_Y
    )

    # Lower-left fold

    lower_left_distance = distance_to_segment(
        x,
        y,
        BODY_LEFT,
        BODY_BOTTOM,
        FOLD_CENTER_X,
        FOLD_CENTER_Y
    )

    # Lower-right fold

    lower_right_distance = distance_to_segment(
        x,
        y,
        BODY_RIGHT,
        BODY_BOTTOM,
        FOLD_CENTER_X,
        FOLD_CENTER_Y
    )

    # Bright fold highlights

    if min(
        left_fold_distance,
        right_fold_distance
    ) < 1.25:
        return "cream"

    # Lower fold highlights

    if min(
        lower_left_distance,
        lower_right_distance
    ) < 1.1:
        return "blush"

    # Side highlights

    if (
        x <= BODY_LEFT + 2
        or x >= BODY_RIGHT - 2
    ):
        return "gold"

    # Bottom edge

    if y >= BODY_BOTTOM - 1:
        return "gold"

    # Soft dimensional shading

    if y > FOLD_CENTER_Y + 3:
        return "dim"

    # Main envelope body

    return "rose"


# ========================================
# 07. TYPOGRAPHY PATTERN
# ========================================

def typography_character(x, y):
    """
    Select one character from the phrase
    'i love you'.

    The phrase repeats continuously across
    each artwork row.

    Every row begins at a slightly different
    position to create a woven appearance.
    """

    pattern = PHRASE + " "

    # Subtle stagger between rows

    row_offset = (y % 4) * 3

    index = (
        x + row_offset
    ) % len(pattern)

    return pattern[index]


# ========================================
# 08. GENERATE THE ENVELOPE
# ========================================

def create_envelope():
    """
    Build the complete typographic envelope.

    The artwork is created using actual
    characters from the phrase 'i love you'.

    Color layers create the envelope folds.
    """

    art = ASCIIArtEngine(
        width=WIDTH,
        height=HEIGHT,
        name=ART_NAME
    )

    for y in range(HEIGHT):

        for x in range(WIDTH):

            if not inside_envelope(x, y):
                continue

            character = typography_character(x, y)

            # Preserve the natural spaces
            # between repeated phrases.

            if character == " ":
                continue

            color = envelope_color(x, y)

            art.set_char(
                x=x,
                y=y,
                char=character,
                color=color,
                layer=1
            )

    return art


# ========================================
# 09. CREATE REVEAL ANIMATION FRAMES
# ========================================

def create_reveal_frames(art):
    """
    Generate progressive reveal frames.

    The envelope appears from top to bottom.

    JavaScript can later play these frames
    as a typing-style animation.
    """

    return art.generate_reveal_frames(
        frame_count=FRAME_COUNT,
        direction="top"
    )


# ========================================
# 10. EXPORT ANIMATION JSON
# ========================================

def export_animation(frames):
    """
    Save all reveal frames into one JSON file.

    Each frame contains colored typography
    using the same format as art_engine.py.
    """

    animation_data = {
        "name": ART_NAME,
        "type": "typographic_reveal",
        "phrase": PHRASE,
        "width": WIDTH,
        "height": HEIGHT,
        "frame_count": len(frames),
        "palette": COLORS,
        "frames": [
            frame.to_dict()
            for frame in frames
        ]
    }

    output_path = (
        ART_DIR / "envelope_animation.json"
    )

    with output_path.open(
        "w",
        encoding="utf-8"
    ) as file:

        json.dump(
            animation_data,
            file,
            ensure_ascii=False,
            separators=(",", ":")
        )

    return output_path


# ========================================
# 11. EXPORT ARTWORK
# ========================================

def export_envelope():
    """
    Generate and export:

    1. Final colored artwork JSON
    2. Plain-text artwork preview
    3. Progressive animation JSON
    """

    ART_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    art = create_envelope()

    # Final colored artwork

    json_path = ART_DIR / "envelope.json"

    art.save_json(json_path)

    # Plain-text preview

    text_path = ART_DIR / "envelope.txt"

    art.save_text(text_path)

    # Progressive reveal frames

    frames = create_reveal_frames(art)

    animation_path = export_animation(frames)

    return {
        "art": art,
        "json": json_path,
        "text": text_path,
        "animation": animation_path,
        "frames": frames
    }


# ========================================
# 12. ARTWORK VALIDATION
# ========================================

def validate_envelope(art):
    """Validate the generated envelope artwork."""

    assert art.width == WIDTH
    assert art.height == HEIGHT

    # Verify the actual grid dimensions.
    assert len(art.grid) == HEIGHT
    assert all(len(row) == WIDTH for row in art.grid)

    # Count visible typography characters.
    visible_characters = sum(
        1
        for row in art.grid
        for cell in row
        if not cell.char.isspace()
    )

    assert visible_characters > 1000, (
        "Envelope contains too little typography."
    )

    # Check the triangular flap.
    def row_width(y):
        return sum(
            inside_envelope(x, y)
            for x in range(WIDTH)
        )

    assert row_width(5) < row_width(10)
    assert row_width(10) < row_width(15)

    # Check the lower envelope body.
    assert inside_envelope(
        FOLD_CENTER_X,
        BODY_BOTTOM
    )

    print("Envelope validation passed!")
    print(f"Visible typography characters: {visible_characters}")

# ========================================
# 13. MAIN PROGRAM
# ========================================

def main():
    """
    Generate the envelope and display
    a terminal preview.
    """

    print()
    print("=" * 55)
    print("BIRTHDAYFORHIM")
    print("THE TYPOGRAPHIC ENVELOPE")
    print("=" * 55)

    result = export_envelope()

    art = result["art"]

    validate_envelope(art)

    print()
    print(art.to_text())

    print()
    print("=" * 55)
    print("ARTWORK EXPORTED SUCCESSFULLY")
    print("=" * 55)

    print()
    print("Artwork JSON:")
    print(result["json"])

    print()
    print("Text preview:")
    print(result["text"])

    print()
    print("Animation JSON:")
    print(result["animation"])

    print()
    print(
        f"Reveal frames: "
        f"{len(result['frames'])}"
    )

    print()
    print("The first little letter is ready.")
    print("Made with love, for Sam.")
    print()


if __name__ == "__main__":
    main()