"""
BIRTHDAYFORHIM
========================================
TYPOGRAPHIC ASCII ART ENGINE

Made with love by Nada, for Sam.

This engine generates artwork using words
and phrases as the actual drawing material.

Examples:
    i love you
    you heal me
    sam
    nada
    love

The generated artwork can be exported
as JSON for the JavaScript frontend.

No external Python libraries required.
========================================
"""

from __future__ import annotations

import json
import math
from dataclasses import dataclass
from pathlib import Path
from typing import Callable, Iterable


# ========================================
# 01. COLOR PALETTE
# ========================================

COLORS = {
    "rose": "#c98f9f",
    "blush": "#f0b9c7",
    "cream": "#f4e6d5",
    "lavender": "#a99abf",
    "gold": "#d8ba85",
    "dim": "#895e70",
}


# ========================================
# 02. ARTWORK CELL
# ========================================

@dataclass
class ArtCell:
    """
    Represents one character in an artwork.

    Every character has:
        - A visible symbol
        - A color name
        - A layer priority
    """

    char: str = " "
    color: str = "rose"
    layer: int = 0


# ========================================
# 03. MAIN ART ENGINE
# ========================================

class ASCIIArtEngine:
    """
    Reusable typography-based artwork engine.

    The artwork is stored as a two-dimensional
    grid of individual character cells.

    Each cell can have a different color.

    Example:

        art = ASCIIArtEngine(80, 40)

        art.fill_shape(
            mask=heart_mask,
            words=["i love you"],
            color="rose"
        )
    """

    def __init__(
        self,
        width: int,
        height: int,
        name: str = "untitled"
    ):

        if not isinstance(width, int):
            raise TypeError("Width must be an integer.")

        if not isinstance(height, int):
            raise TypeError("Height must be an integer.")

        if width < 1 or height < 1:
            raise ValueError(
                "Artwork dimensions must be positive."
            )

        if width > 500 or height > 300:
            raise ValueError(
                "Artwork dimensions are too large."
            )

        self.width = width
        self.height = height
        self.name = name

        self.grid = [
            [ArtCell() for _ in range(width)]
            for _ in range(height)
        ]

    # ====================================
    # 04. CLEAR ARTWORK
    # ====================================

    def clear(self):
        """Remove all characters from the artwork."""

        self.grid = [
            [ArtCell() for _ in range(self.width)]
            for _ in range(self.height)
        ]

    # ====================================
    # 05. SET ONE CHARACTER
    # ====================================

    def set_char(
        self,
        x: int,
        y: int,
        char: str,
        color: str = "rose",
        layer: int = 1
    ):
        """
        Place one character on the grid.

        Higher layers overwrite lower layers.
        """

        if not isinstance(char, str) or len(char) != 1:
            raise ValueError(
                "Each cell must contain one character."
            )

        if color not in COLORS:
            raise ValueError(
                f"Unknown color: {color}"
            )

        if not (0 <= x < self.width):
            return

        if not (0 <= y < self.height):
            return

        current = self.grid[y][x]

        if layer >= current.layer:
            self.grid[y][x] = ArtCell(
                char=char,
                color=color,
                layer=layer
            )

    # ====================================
    # 06. DRAW TEXT
    # ====================================

    def draw_text(
        self,
        x: int,
        y: int,
        text: str,
        color: str = "rose",
        layer: int = 1
    ):
        """
        Draw text horizontally.

        Supports line breaks.
        """

        if not isinstance(text, str):
            raise TypeError("Text must be a string.")

        for row_offset, line in enumerate(
            text.split("\n")
        ):

            for column_offset, char in enumerate(line):

                if char == " ":
                    continue

                self.set_char(
                    x + column_offset,
                    y + row_offset,
                    char,
                    color,
                    layer
                )

    # ====================================
    # 07. FILL A CUSTOM SHAPE WITH WORDS
    # ====================================

    def fill_shape(
        self,
        mask: Callable[[float, float], bool],
        words: Iterable[str],
        color: str = "rose",
        layer: int = 1,
        density: float = 1.0,
        offset: int = 0
    ):
        """
        Fill a shape using repeated typography.

        mask:
            Function receiving normalized x and y
            coordinates between -1 and 1.

        words:
            Words or phrases used to create the shape.

        density:
            1.0 = solid typography
            0.5 = approximately half the cells

        offset:
            Changes the starting position of the
            repeating phrase.

        Important:
            The mask determines the silhouette.
            The words become the drawing material.
        """

        if not callable(mask):
            raise TypeError("Mask must be callable.")

        if not 0 <= density <= 1:
            raise ValueError(
                "Density must be between 0 and 1."
            )

        phrases = [
            str(word).strip()
            for word in words
            if str(word).strip()
        ]

        if not phrases:
            raise ValueError(
                "At least one nonempty phrase is required."
            )

        pattern = " ".join(phrases) + " "

        pattern_length = len(pattern)

        for y in range(self.height):

            # Normalize vertical position.
            ny = (
                (y / max(1, self.height - 1)) * 2
            ) - 1

            for x in range(self.width):

                # Normalize horizontal position.
                nx = (
                    (x / max(1, self.width - 1)) * 2
                ) - 1

                if not mask(nx, ny):
                    continue

                # Deterministic density pattern.
                # No random flickering between frames.
                sample = (
                    (x * 37 + y * 73 + x * y * 11)
                    % 1009
                ) / 1009

                if sample >= density:
                    continue

                index = (
                    x
                    + y * self.width
                    + offset
                ) % pattern_length

                char = pattern[index]

                if char == " ":
                    continue

                self.set_char(
                    x,
                    y,
                    char,
                    color,
                    layer
                )

    # ====================================
    # 08. DRAW A TYPOGRAPHIC CURVE
    # ====================================

    def draw_curve(
        self,
        points: Iterable[tuple[float, float]],
        words: Iterable[str],
        color: str = "lavender",
        layer: int = 2
    ):
        """
        Place repeated typography along a curve.

        Points use artwork grid coordinates.

        This is useful for:
            - Sakura swirls
            - Flower stems
            - Decorative ribbons
            - Tree branches
        """

        phrases = [
            str(word).strip()
            for word in words
            if str(word).strip()
        ]

        if not phrases:
            raise ValueError(
                "Curve requires at least one phrase."
            )

        pattern = " ".join(phrases) + " "

        if not pattern.strip():
            return

        previous = None
        distance = 0.0
        visited = set()

        for px, py in points:

            if previous is not None:
                distance += math.dist(
                    previous,
                    (px, py)
                )

            previous = (px, py)

            x = round(px)
            y = round(py)

            if (x, y) in visited:
                continue

            visited.add((x, y))

            char = pattern[
                int(distance) % len(pattern)
            ]

            if char != " ":
                self.set_char(
                    x,
                    y,
                    char,
                    color,
                    layer
                )

    # ====================================
    # 09. CREATE A REVEAL FRAME
    # ====================================

    def reveal_frame(
        self,
        progress: float,
        direction: str = "top"
    ) -> "ASCIIArtEngine":
        """
        Create one frame of a gradual reveal.

        progress:
            0.0 = completely hidden
            1.0 = completely visible

        direction:
            top, bottom, left, right
        """

        progress = max(
            0.0,
            min(1.0, float(progress))
        )

        if direction not in (
            "top",
            "bottom",
            "left",
            "right"
        ):
            raise ValueError(
                "Invalid reveal direction."
            )

        frame = ASCIIArtEngine(
            self.width,
            self.height,
            f"{self.name}_frame"
        )

        for y in range(self.height):
            for x in range(self.width):

                if direction == "top":
                    visible = y < self.height * progress

                elif direction == "bottom":
                    visible = (
                        y >= self.height * (1 - progress)
                    )

                elif direction == "left":
                    visible = x < self.width * progress

                else:
                    visible = (
                        x >= self.width * (1 - progress)
                    )

                if visible:
                    cell = self.grid[y][x]

                    frame.grid[y][x] = ArtCell(
                        char=cell.char,
                        color=cell.color,
                        layer=cell.layer
                    )

        return frame

    # ====================================
    # 10. GENERATE ANIMATION FRAMES
    # ====================================

    def generate_reveal_frames(
        self,
        frame_count: int = 20,
        direction: str = "top"
    ) -> list["ASCIIArtEngine"]:
        """
        Generate a complete progressive reveal.

        JavaScript can display these frames
        in sequence.
        """

        if frame_count < 2:
            raise ValueError(
                "Frame count must be at least 2."
            )

        return [
            self.reveal_frame(
                i / (frame_count - 1),
                direction
            )
            for i in range(frame_count)
        ]

    # ====================================
    # 11. EXPORT PLAIN TEXT
    # ====================================

    def to_text(self) -> str:
        """
        Convert artwork to multiline ASCII text.
        """

        lines = []

        for row in self.grid:
            line = "".join(
                cell.char
                for cell in row
            )

            lines.append(line.rstrip())

        return "\n".join(lines)

    # ====================================
    # 12. EXPORT COLORED ROWS
    # ====================================

    def to_colored_rows(self) -> list[list[dict]]:
        """
        Group adjacent characters of the same
        color into segments.

        This keeps JSON exports smaller than
        exporting every character separately.

        Example segment:

        {
            "text": "i love you",
            "color": "rose"
        }
        """

        result = []

        for row in self.grid:

            segments = []

            current_color = None
            current_text = ""

            for cell in row:

                if cell.color != current_color:

                    if current_text:
                        segments.append({
                            "text": current_text,
                            "color": current_color
                        })

                    current_color = cell.color
                    current_text = cell.char

                else:
                    current_text += cell.char

            if current_text:
                segments.append({
                    "text": current_text,
                    "color": current_color
                })

            result.append(segments)

        return result

    # ====================================
    # 13. CONVERT TO JSON DATA
    # ====================================

    def to_dict(self) -> dict:
        """
        Return artwork data for JavaScript.

        The frontend can reconstruct the
        original character grid using rows.
        """

        return {
            "name": self.name,
            "width": self.width,
            "height": self.height,
            "palette": COLORS,
            "rows": self.to_colored_rows()
        }

    # ====================================
    # 14. SAVE JSON ARTWORK
    # ====================================

    def save_json(self, filename: str | Path):
        """
        Export artwork as JSON.

        Example:
            assets/art/envelope.json
        """

        path = Path(filename)

        path.parent.mkdir(
            parents=True,
            exist_ok=True
        )

        with path.open(
            "w",
            encoding="utf-8"
        ) as file:

            json.dump(
                self.to_dict(),
                file,
                ensure_ascii=False,
                indent=2
            )

        return path

    # ====================================
    # 15. SAVE TEXT PREVIEW
    # ====================================

    def save_text(self, filename: str | Path):
        """
        Save a plain text preview.

        Useful for inspecting artwork
        before integrating it into HTML.
        """

        path = Path(filename)

        path.parent.mkdir(
            parents=True,
            exist_ok=True
        )

        path.write_text(
            self.to_text(),
            encoding="utf-8"
        )

        return path


# ========================================
# 16. REUSABLE SHAPE MASKS
# ========================================

def ellipse_mask(
    x: float,
    y: float
) -> bool:
    """Create an elliptical silhouette."""

    return x * x + y * y <= 1


def heart_mask(
    x: float,
    y: float
) -> bool:
    """
    Create a mathematical heart silhouette.

    The heart is upright in the artwork grid.
    """

    y = -y

    value = (
        (x * x + y * y - 1) ** 3
        - x * x * y ** 3
    )

    return value <= 0


def rectangle_mask(
    x: float,
    y: float
) -> bool:
    """Fill the entire normalized grid."""

    return abs(x) <= 1 and abs(y) <= 1


# ========================================
# 17. REUSABLE CURVE GENERATORS
# ========================================

def bezier_curve(
    start: tuple[float, float],
    control1: tuple[float, float],
    control2: tuple[float, float],
    end: tuple[float, float],
    steps: int = 300
) -> list[tuple[float, float]]:
    """
    Generate a cubic Bezier curve.

    Useful for:
        - Sakura stems
        - Flowing love typography
        - Tree branches
        - Decorative swirls
    """

    if steps < 2:
        raise ValueError(
            "Bezier curve requires at least 2 steps."
        )

    points = []

    for i in range(steps):

        t = i / (steps - 1)
        u = 1 - t

        x = (
            u ** 3 * start[0]
            + 3 * u ** 2 * t * control1[0]
            + 3 * u * t ** 2 * control2[0]
            + t ** 3 * end[0]
        )

        y = (
            u ** 3 * start[1]
            + 3 * u ** 2 * t * control1[1]
            + 3 * u * t ** 2 * control2[1]
            + t ** 3 * end[1]
        )

        points.append((x, y))

    return points


# ========================================
# 18. ENGINE TEST
# ========================================

def test_engine():
    """
    Generate a small typography heart.

    This test verifies:
        - Grid generation
        - Shape masking
        - Word repetition
        - Color assignment
        - JSON serialization
        - Reveal frames
    """

    art = ASCIIArtEngine(
        width=80,
        height=35,
        name="engine_test"
    )

    art.fill_shape(
        mask=heart_mask,
        words=["you heal me"],
        color="rose",
        density=1.0
    )

    frames = art.generate_reveal_frames(
        frame_count=5,
        direction="bottom"
    )

    assert len(frames) == 5
    assert frames[-1].to_text() == art.to_text()

    data = art.to_dict()

    assert data["width"] == 80
    assert data["height"] == 35
    assert len(data["rows"]) == 35

    # Verify the JSON can be serialized.
    json.dumps(data, ensure_ascii=False)

    print("\nBIRTHDAYFORHIM")
    print("ASCII ART ENGINE TEST")
    print("=" * 45)

    print(art.to_text())

    print("\n" + "=" * 45)
    print("Engine test passed!")
    print("Artwork dimensions: 80 x 35")
    print("Reveal frames generated: 5")
    print("JSON serialization: OK")


# ========================================
# 19. MAIN ENTRY POINT
# ========================================

if __name__ == "__main__":
    test_engine()