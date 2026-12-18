"""Nine Petals terminal studio. Safe, local, standard-library-first ASCII experiences."""
from __future__ import annotations

import io
import os
import sys
import time
from dataclasses import dataclass
from typing import TextIO

LABELS = {
    "greeting": "Lucky to Know You",
    "letter": "Unwritten Letter",
    "flowers": "A Flower for You",
    "terminal": "Hello, Beautiful",
    "stars": "Somewhere Among the Stars",
    "coffee": "Coffee With You",
    "memory": "A Moment to Keep",
    "light": "A Little Light",
    "reasons": "Nine Reasons",
}

# ASCII only so these also work in legacy terminals and redirected output.
ART = {
    "greeting": r"""
           .     |     .
            \    |    /
           ---  ( )  ---
            /    |    \
           '     |     '
""",
    "letter": r"""
          ______________________
         /                      \
        +------------------------+
        | \                  /  |
        |  \       *        /   |
        |   \______________/    |
        +------------------------+
""",
    "letter-open": r"""
              _________________
             /                /|
            /  Dear someone  / |
           /_______________ /  |
          +--------------------+
          | \                / |
          |  \______________/  |
          +--------------------+
""",
    "flowers-seed": r"""
                 .
                 |
               --+--
""",
    "flowers": r"""
             @          @
          .-(@)-.    .-(@)-.
         (  ( )  )  (  ( )  )
          '-(@)-'    '-(@)-'
              \        /
               \  @   /
                \(@) /
              \  \|/  /
               \  |  /
                   |
               ____|____
""",
    "rose": r"""
                   .-.
                .-(   )-.
               (  ( @ )  )
                '-(   )-'
                   '-'
                    |
                 \  |  /
                  \ | /
                    |
              ______|______
""",
    "tulip": r"""
                  _   _
                 / \_/ \
                |       |
                 \     /
                  '---'
                    |
                 \  |  /
                  \ | /
                    |
              ______|______
""",
    "terminal": r"""
         +--------------------------+
         | > nine-petals greet      |
         | . . .                    |
         +--------------------------+
""",
    "stars": r"""
          [2] *            * [4]
                \        /
       [1] *-----* [3]  /
                    \  /
                     * [5]----* [6]
""",
    "coffee": r"""
                (  (  (
                 )  )  )
             .----------.
             |          |--.
             |          |  |
             |          |--'
             '----------'
            ______________
""",
    "memory": r"""
             +----------------+
             |   .       *    |
             |  /\    /\      |
             | /  \__/  \     |
             |________________|
             |  a little day  |
             +----------------+
""",
    "light": r"""
                   |
                  / \
                 /   \
                 \   /
                  \ /
                   |
                +-----+
                |     |
                |     |
                |     |
                +-----+
""",
    "reasons": r"""
                   1
                9     2
             8           3

                  -+-
                   |
             7           4
                6     5
""",
}

def safe(text: str) -> str:
    """Remove terminal control characters (including ESC/C1 sequences)."""
    return "".join(ch for ch in str(text) if ch in "\n\t" or not (ord(ch) < 32 or 127 <= ord(ch) <= 159))


@dataclass
class Terminal:
    output: TextIO = sys.stdout
    input_stream: TextIO = sys.stdin
    color: bool = True
    animate: bool = True
    interactive: bool = True
    speed_ms: int = 12

    def __post_init__(self):
        tty = self.output.isatty()
        input_tty = self.input_stream.isatty()
        self.color = (
            self.color and tty and "NO_COLOR" not in os.environ
            and (os.name != "nt" or bool(os.getenv("WT_SESSION") or os.getenv("TERM")))
        )
        self.animate = self.animate and tty and "NO_ANIMATION" not in os.environ
        self.interactive = self.interactive and input_tty and tty
        self.speed_ms = max(0, min(self.speed_ms, 100))

    def write(self, value="", tone=""):
        tones = {"gold": "\x1b[38;5;179m", "blue": "\x1b[38;5;110m", "soft": "\x1b[38;5;252m"}
        value = safe(value)
        if self.color and tone in tones:
            self.output.write(tones[tone] + value + "\x1b[0m\n")
        else:
            self.output.write(value + "\n")
        self.output.flush()

    def art(self, kind):
        self.write(ART[kind].strip("\n"), "blue")

    def type(self, value):
        value = safe(value)
        if not self.animate or not self.speed_ms:
            self.write(value, "soft")
            return
        # Avoid blocking for minutes for long letters: type in batches when needed.
        chunk = max(1, (len(value) + 299) // 300)
        for i in range(0, len(value), chunk):
            self.output.write(value[i:i + chunk])
            self.output.flush()
            time.sleep(self.speed_ms / 1000)
        self.output.write("\n")
        self.output.flush()

    def prompt(self, label, default=""):
        if not self.interactive:
            return default
        self.output.write(safe(label) + " ")
        self.output.flush()
        value = self.input_stream.readline()
        if not value:  # End-of-input returns to the shell without an infinite loop.
            self.interactive = False
            return default
        return safe(value.rstrip("\r\n")) or default

    def pause(self, label="[ Enter to continue ]"):
        if self.interactive:
            self.prompt(label)

    def header(self):
        self.write("\n  N I N E   P E T A L S", "gold")
        self.write("  inspired by grace. written in code.", "blue")
        self.write("  -----------------------------------", "blue")

    def menu(self):
        self.header()
        self.write("  Choose a petal. Nothing leaves this terminal.\n")
        for num, (key, label) in enumerate(LABELS.items(), start=1):
            self.write(f"  [{num:02}] {label}", "soft")
        self.write("  [00] Exit\n", "blue")
        while self.interactive:
            choice = self.prompt("nine-petals >")
            if choice in ("0", "00", "q", "quit", "exit", ""):
                return None
            try:
                num = int(choice)
                if 1 <= num <= len(LABELS):
                    return list(LABELS)[num - 1]
            except ValueError:
                pass
            self.write("  Choose a number from 01 to 09, or 00 to exit.")
        return None

    def reveal(self, items, label):
        if not self.interactive:
            for i, item in enumerate(items, start=1):
                self.write(f"  [{i}] {label}", "gold")
                self.type(safe(item))
            return
        remaining = set(range(1, len(items) + 1))
        while remaining and self.interactive:
            options = ", ".join(str(i) for i in sorted(remaining))
            choice = self.prompt(f"  Reveal {label} ({options}; 0 to show all):")
            if choice == "0":
                break
            try:
                i = int(choice)
                if i in remaining:
                    remaining.remove(i)
                    self.type(items[i - 1])
                else:
                    self.write("  Choose an unrevealed number.")
            except ValueError:
                self.write("  Choose a number.")
        for i in sorted(remaining):
            self.write(f"  [{i}] {label}", "gold")
            self.type(items[i - 1])

    def play(self, config: dict):
        kind = config["experience"]
        self.header()
        self.write(f"  [ ready ] {LABELS[kind]}", "blue")
        if config.get("recipient"):
            self.write(f"  For {config['recipient']}", "gold")
        self.write("\n" + config["title"] + "\n", "gold")
        flower_art = config.get("flower") if config.get("flower") in ("rose", "tulip") else "flowers"
        self.art("flowers-seed" if kind == "flowers" and self.animate else flower_art if kind == "flowers" else kind)
        if kind == "letter":
            self.pause("[ Enter to open the envelope ]")
            self.art("letter-open")
        elif kind == "flowers":
            if self.animate:
                time.sleep(0.5)
                self.art(flower_art)
        elif kind == "terminal":
            self.write("  > initializing a little message...", "blue")
            self.pause("[ Enter to run ]")
        elif kind == "stars":
            self.reveal(config["items"], "star")
        elif kind == "reasons":
            self.reveal(config["items"], "petal")
        elif kind == "light":
            self.pause("[ Enter to light a candle ]")
            self.write("  * a little light for today *", "gold")
        elif kind == "memory" and config.get("image"):
            self.write("  [ A photo is attached. Export HTML to see the image. ]", "blue")
        self.write()
        self.type(config["message"])
        if config.get("detail"):
            self.write("\n" + config["detail"], "gold")
        if config.get("sender"):
            self.write("\nWith care, " + config["sender"], "gold")
        self.write("\n  [ complete ]  made with care.\n", "blue")
