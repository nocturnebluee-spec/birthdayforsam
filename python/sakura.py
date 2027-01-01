"""
BIRTHDAYFORHIM
========================================
THE TYPOGRAPHIC SAKURA BOUQUET

Made by Nada, for Sam.

Five sakura blossoms created using
repeated romantic typography.

The artwork uses:
    i love you
    love

Multilingual love phrases form
decorative curves around the bouquet.

Exports:
    sakura.json
    sakura.txt
    sakura_animation.json

Requires:
    art_engine.py

No external libraries required.
========================================
"""

from __future__ import annotations

import json
import math

from pathlib import Path

from art_engine import (
    ASCIIArtEngine,
    COLORS,
    bezier_curve
)


# ========================================
# 01. PROJECT PATHS
# ========================================

PYTHON_DIR = Path(__file__).resolve().parent

PROJECT_ROOT = PYTHON_DIR.parent

ART_DIR = PROJECT_ROOT / "assets" / "art"


# ========================================
# 02. CONFIGURATION
# ========================================

ART_NAME = "sakura_bouquet"

WIDTH = 120
HEIGHT = 62

FLOWER_PHRASE = "i love you"
STEM_PHRASE = "love"

FRAME_COUNT = 24


# ========================================
# 03. MULTILINGUAL LOVE PHRASES
# ========================================

LOVE_TRANSLATIONS = [
    "i love you",
    "je t'aime",
    "te amo",
    "ti amo",
    "ich liebe dich",
    "aku cinta kamu",
    "eu te amo",
    "saranghae",
    "aishiteru",
    "wo ai ni",
    "mahal kita"
]


# ========================================
# 04. FLOWER POSITIONS
# ========================================

# Each flower has:
# x, y, radius, and color.

FLOWERS = [
    (33, 20, 11, "blush"),
    (59, 12, 12, "rose"),
    (86, 19, 11, "blush"),
    (45, 34, 10, "rose"),
    (75, 33, 10, "blush")
]

# All stems meet near the bottom.

BOUQUET_BASE = (60, 57)


# ========================================
# 05. TYPOGRAPHY HELPER
# ========================================

def phrase_character(phrase, x, y, offset=0):
    """
    Return one character from a
    continuously repeating phrase.
    """

    pattern = phrase + " "

    index = (
        x + y * 3 + offset
    ) % len(pattern)

    return pattern[index]


# ========================================
# 06. FLOWER PETAL GEOMETRY
# ========================================

def inside_petal(x, y, center_x, center_y,
                 radius, angle):
    """
    Create one elliptical petal.

    Petals are rotated around
    the flower center.
    """

    dx = x - center_x
    dy = y - center_y

    cos_a = math.cos(angle)
    sin_a = math.sin(angle)

    rotated_x = (
        dx * cos_a + dy * sin_a
    )

    rotated_y = (
        -dx * sin_a + dy * cos_a
    )

    # Elliptical petal proportions.
    petal_width = radius * 0.42
    petal_length = radius * 0.75

    # Move the petal outward.
    shifted_y = rotated_y + radius * 0.45

    value = (
        (rotated_x / petal_width) ** 2
        + (shifted_y / petal_length) ** 2
    )

    return value <= 1


# ========================================
# 07. DRAW ONE SAKURA FLOWER
# ========================================

def draw_flower(
    art,
    center_x,
    center_y,
    radius,
    color,
    flower_index=0
):
    """
    Construct a five-petal sakura flower.

    Each petal is filled with characters
    from the phrase 'i love you'.
    """

    for petal_index in range(5):

        angle = (
            2 * math.pi * petal_index / 5
        )

        for y in range(
            max(0, center_y - radius - 2),
            min(art.height, center_y + radius + 3)
        ):

            for x in range(
                max(0, center_x - radius - 2),
                min(art.width, center_x + radius + 3)
            ):

                if not inside_petal(
                    x,
                    y,
                    center_x,
                    center_y,
                    radius,
                    angle
                ):
                    continue

                character = phrase_character(
                    FLOWER_PHRASE,
                    x,
                    y,
                    flower_index * 7 + petal_index
                )

                if character == " ":
                    continue

                # Alternate subtle petal colors.
                petal_color = color

                if petal_index % 3 == 0:
                    petal_color = "blush"

                art.set_char(
                    x,
                    y,
                    character,
                    petal_color,
                    layer=3
                )

    # Golden center made from typography.
    center_text = "love"

    art.draw_text(
        center_x - 2,
        center_y,
        center_text,
        color="gold",
        layer=5
    )


# ========================================
# 08. DRAW CURVED FLOWER STEMS
# ========================================

def draw_stem(
    art,
    start_x,
    start_y,
    end_x,
    end_y,
    index
):
    """
    Draw a curved stem using
    repeated letters from 'love'.
    """

    control_x = (
        start_x + end_x
    ) / 2

    control_y = (
        start_y + end_y
    ) / 2

    curve = bezier_curve(
        start=(start_x, start_y),
        control1=(
            control_x - 8 + index * 2,
            control_y
        ),
        control2=(
            control_x + 5 - index * 2,
            end_y - 8
        ),
        end=(end_x, end_y),
        steps=350
    )

    # Use repeated typography along the stem.
    art.draw_curve(
        points=curve,
        words=[STEM_PHRASE],
        color="dim",
        layer=2
    )


# ========================================
# 09. DRAW SMALL LEAVES
# ========================================

def draw_leaf(art, center_x, center_y, direction):
    """
    Create a tiny leaf from
    repeated 'love' typography.
    """

    for y in range(-3, 4):

        for x in range(-6, 7):

            nx = x / 6
            ny = y / 3

            # Slight diagonal lean.
            nx -= direction * ny * 0.45

            if nx * nx + ny * ny > 1:
                continue

            character = phrase_character(
                "love",
                x + center_x,
                y + center_y
            )

            if character == " ":
                continue

            art.set_char(
                center_x + x,
                center_y + y,
                character,
                color="lavender",
                layer=3
            )


# ========================================
# 10. MULTILINGUAL TYPOGRAPHY SWIRLS
# ========================================

def create_love_swirl(art, side="left"):
    """
    Create a flowing decorative curve
    around the sakura bouquet.

    The curve is made from multilingual
    love phrases.
    """

    if side == "left":

        curve = bezier_curve(
            start=(5, 52),
            control1=(0, 20),
            control2=(23, 5),
            end=(40, 8),
            steps=500
        )

    else:

        curve = bezier_curve(
            start=(115, 51),
            control1=(120, 22),
            control2=(99, 4),
            end=(80, 8),
            steps=500
        )

    art.draw_curve(
        points=curve,
        words=LOVE_TRANSLATIONS,
        color="lavender",
        layer=1
    )


# ========================================
# 11. CREATE THE BOUQUET
# ========================================

def create_sakura():
    """
    Build the complete sakura bouquet.

    Drawing order:
    1. Multilingual typography swirls
    2. Curved stems
    3. Leaves
    4. Sakura blossoms
    """

    art = ASCIIArtEngine(
        width=WIDTH,
        height=HEIGHT,
        name=ART_NAME
    )

    # Background typography swirls.
    create_love_swirl(art, "left")
    create_love_swirl(art, "right")

    # Draw stems behind flowers.
    for index, flower in enumerate(FLOWERS):

        x, y, radius, color = flower

        draw_stem(
            art,
            start_x=x,
            start_y=y + radius // 2,
            end_x=BOUQUET_BASE[0],
            end_y=BOUQUET_BASE[1],
            index=index
        )

    # Small leaves.
    draw_leaf(art, 43, 43, -1)
    draw_leaf(art, 77, 45, 1)
    draw_leaf(art, 53, 49, -1)
    draw_leaf(art, 68, 51, 1)

    # Draw flowers over stems.
    for index, flower in enumerate(FLOWERS):

        x, y, radius, color = flower

        draw_flower(
            art,
            center_x=x,
            center_y=y,
            radius=radius,
            color=color,
            flower_index=index
        )

    return art


# ========================================
# 12. PROGRESSIVE BLOOM FRAMES
# ========================================

def create_bloom_frames():
    """
    Generate progressive bouquet frames.

    Flowers appear one after another.

    The final frame contains
    the complete bouquet.
    """

    frames = []

    for step in range(FRAME_COUNT):

        progress = (
            step / (FRAME_COUNT - 1)
        )

        frame = ASCIIArtEngine(
            WIDTH,
            HEIGHT,
            name=f"sakura_frame_{step}"
        )

        # Draw stems progressively.
        for index, flower in enumerate(FLOWERS):

            x, y, radius, color = flower

            if progress >= 0.1:

                draw_stem(
                    frame,
                    x,
                    y + radius // 2,
                    BOUQUET_BASE[0],
                    BOUQUET_BASE[1],
                    index
                )

        # Reveal individual blossoms.
        for index, flower in enumerate(FLOWERS):

            flower_start = (
                0.2 + index * 0.14
            )

            if progress < flower_start:
                continue

            x, y, radius, color = flower

            draw_flower(
                frame,
                x,
                y,
                radius,
                color,
                index
            )

        # Leaves appear later.
        if progress >= 0.65:
            draw_leaf(frame, 43, 43, -1)
            draw_leaf(frame, 77, 45, 1)
            draw_leaf(frame, 53, 49, -1)
            draw_leaf(frame, 68, 51, 1)

        # Decorative swirls appear last.
        if progress >= 0.8:
            create_love_swirl(frame, "left")
            create_love_swirl(frame, "right")

        frames.append(frame)

    return frames


# ========================================
# 13. EXPORT SAKURA ARTWORK
# ========================================

def export_sakura():
    """
    Export:
    - Final colored artwork
    - Plain-text preview
    - Bloom animation frames
    """

    ART_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    art = create_sakura()

    # Final artwork.
    json_path = ART_DIR / "sakura.json"

    art.save_json(json_path)

    # Text preview.
    text_path = ART_DIR / "sakura.txt"

    art.save_text(text_path)

    # Animation frames.
    frames = create_bloom_frames()

    animation_data = {
        "name": ART_NAME,
        "type": "progressive_bloom",
        "width": WIDTH,
        "height": HEIGHT,
        "frame_count": len(frames),
        "palette": COLORS,
        "frames": [
            frame.to_dict()
            for frame in frames
        ]
    }

    animation_path = (
        ART_DIR / "sakura_animation.json"
    )

    with animation_path.open(
        "w",
        encoding="utf-8"
    ) as file:

        json.dump(
            animation_data,
            file,
            ensure_ascii=False,
            separators=(",", ":")
        )

    return {
        "art": art,
        "json": json_path,
        "text": text_path,
        "animation": animation_path,
        "frames": frames
    }


# ========================================
# 14. VALIDATION
# ========================================

def validate_sakura(art):
    """
    Verify that the bouquet contains
    visible typography and correct
    grid dimensions.
    """

    assert art.width == WIDTH
    assert art.height == HEIGHT

    assert len(art.grid) == HEIGHT

    assert all(
        len(row) == WIDTH
        for row in art.grid
    )

    visible_characters = sum(
        1
        for row in art.grid
        for cell in row
        if not cell.char.isspace()
    )

    assert visible_characters > 200, (
        "Sakura artwork contains too little typography."
    )

    print("Sakura validation passed!")

    print(
        f"Visible typography characters: "
        f"{visible_characters}"
    )


# ========================================
# 15. MAIN PROGRAM
# ========================================

def main():

    print()
    print("=" * 55)
    print("BIRTHDAYFORHIM")
    print("THE TYPOGRAPHIC SAKURA BOUQUET")
    print("=" * 55)

    result = export_sakura()

    art = result["art"]

    validate_sakura(art)

    print()
    print(art.to_text())

    print()
    print("=" * 55)
    print("SAKURA ARTWORK EXPORTED")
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
        f"Bloom frames: "
        f"{len(result['frames'])}"
    )

    print()
    print("A little garden of love, for Sam.")
    print()


if __name__ == "__main__":
    main()