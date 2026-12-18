#!/usr/bin/env python3
"""Local-first Nine Petals generator. Python 3.10+, standard library only."""
from __future__ import annotations

import argparse
import html
import json
import re
from pathlib import Path
import sys

from terminal import Terminal

ROOT = Path(__file__).resolve().parents[2]
DIST = ROOT / "dist"
MAX_CONFIG = 5_000_000
IMAGE = re.compile(r"data:image/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}\Z")


def templates() -> dict:
    entries = json.loads((ROOT / "examples" / "catalog.json").read_text(encoding="utf-8"))
    return {entry["experience"]: entry for entry in entries}


def clean(value, default="", limit=4000):
    return value.replace("\x00", "")[:limit] if isinstance(value, str) else default


def normalize(value: dict) -> dict:
    if not isinstance(value, dict) or not isinstance(value.get("experience"), str):
        raise ValueError("Choose a valid experience configuration.")
    catalog = templates()
    experience = value["experience"]
    if experience not in catalog:
        raise ValueError("Unknown experience.")
    default = catalog[experience]
    items = value.get("items")
    items = items if isinstance(items, list) else []
    flower = value.get("flower")
    image = value.get("image")
    valid_image = (
        experience == "memory" and isinstance(image, str)
        and len(image) <= 4_200_000 and IMAGE.fullmatch(image)
    )
    return {
        "experience": experience,
        "recipient": clean(value.get("recipient"), limit=100),
        "sender": clean(value.get("sender"), limit=100),
        "title": clean(value.get("title"), default["title"], 160),
        "message": clean(value.get("message"), default["message"], 4000),
        "detail": clean(value.get("detail"), default["detail"], 400),
        "items": [
            clean(items[i] if i < len(items) else None, item, 240)
            for i, item in enumerate(default["items"])
        ],
        "flower": flower if flower in ("sunflower", "rose", "tulip") else "sunflower",
        "image": image if valid_image else "",
    }


def script_json(value) -> str:
    return (
        json.dumps(value, ensure_ascii=True, separators=(",", ":"))
        .replace("<", "\\u003c")
        .replace(">", "\\u003e")
        .replace("&", "\\u0026")
    )


def render(config) -> str:
    data = normalize(config)
    runtime = (DIST / "runtime.js").read_text(encoding="utf-8")
    runtime = re.sub(r"</script", lambda _: r"<\/script", runtime, flags=re.I)
    css = (DIST / "experience.css").read_text(encoding="utf-8")
    title = html.escape(data["title"] or "Nine Petals", quote=True)
    policy = (
        "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; "
        "img-src data:; font-src 'none'; base-uri 'none'; form-action 'none'"
    )
    return (
        '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        '<meta name="color-scheme" content="dark"><meta name="referrer" content="no-referrer">'
        f'<meta http-equiv="Content-Security-Policy" content="{policy}">'
        f'<title>{title}</title><style>{css}</style></head>'
        '<body class="recipient-page"><main id="petal-root"></main>'
        f'<script type="application/json" id="petal-config">{script_json(data)}</script>'
        f'<script>{runtime}\n'
        'NP.mount(document.getElementById("petal-root"),'
        'JSON.parse(document.getElementById("petal-config").textContent));'
        '</script></body></html>\n'
    )


def read_config(path: Path) -> dict:
    if path.stat().st_size > MAX_CONFIG:
        raise ValueError("Configuration is too large.")
    return json.loads(path.read_text(encoding="utf-8"))


def write_file(path: Path, data: str, force: bool):
    # Exclusive open by default avoids clobbering an existing personal file.
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w" if force else "x", encoding="utf-8", newline="\n") as stream:
        stream.write(data)


def main(argv=None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(description="Nine Petals — create a personal digital gift offline.")
    sub = parser.add_subparsers(dest="command")
    def terminal_flags(command):
        command.add_argument("--no-color", action="store_true")
        command.add_argument("--no-animation", action="store_true")
        command.add_argument("--non-interactive", action="store_true")
        command.add_argument("--speed", type=int, default=12, choices=range(101), metavar="0..100")
    play = sub.add_parser("play", help="Run an experience in the terminal")
    play.add_argument("config", type=Path, nargs="?")
    play.add_argument("--experience", choices=list(templates()), default="terminal")
    terminal_flags(play)
    studio = sub.add_parser("studio", help="Choose and customize one of the nine terminal experiences")
    terminal_flags(studio)
    sub.add_parser("list", help="List the nine experiences")
    new = sub.add_parser("new", help="Create a JSON configuration")
    new.add_argument("experience")
    new.add_argument("--output", "-o", type=Path, required=True)
    new.add_argument("--force", action="store_true")
    output = sub.add_parser("render", help="Export a self-contained HTML gift")
    output.add_argument("config", type=Path)
    output.add_argument("--output", "-o", type=Path, required=True)
    output.add_argument("--force", action="store_true")
    args = parser.parse_args(argv)
    try:
        if args.command in (None, "studio", "play"):
            terminal = Terminal(
                color=not getattr(args, "no_color", False),
                animate=not getattr(args, "no_animation", False),
                interactive=not getattr(args, "non_interactive", False),
                speed_ms=getattr(args, "speed", 12),
            )
            if args.command == "play":
                config = normalize(read_config(args.config) if args.config else {"experience": args.experience})
                terminal.play(config)
            elif not terminal.interactive:
                terminal.write("Run 'play --experience greeting' for a non-interactive demo, or use 'studio' in an interactive terminal.")
            else:
                while terminal.interactive:
                    choice = terminal.menu()
                    if not choice:
                        break
                    config = normalize({"experience": choice})
                    terminal.write("\nPersonalize the experience. Press Enter to keep the defaults.\n", "gold")
                    config["recipient"] = terminal.prompt("To (optional):")
                    config["title"] = terminal.prompt("Title:", config["title"])
                    config["message"] = terminal.prompt("Message:", config["message"])
                    if choice in ("coffee", "memory", "light"):
                        config["detail"] = terminal.prompt("Extra note (optional):", config["detail"])
                    if choice == "flowers":
                        config["flower"] = terminal.prompt("Flower (sunflower / rose / tulip):", config["flower"])
                    for i, item in enumerate(config["items"]):
                        config["items"][i] = terminal.prompt(f"Message {i+1}:", item)
                    config["sender"] = terminal.prompt("From (optional):")
                    config = normalize(config)
                    terminal.play(config)
                    if terminal.prompt("Save configuration to a local JSON file? [y/N]", "n").lower() == "y":
                        path = terminal.prompt("File path (e.g. private/gift.local.json):")
                        if path:
                            write_file(Path(path), json.dumps(config, ensure_ascii=False, indent=2) + "\n", False)
                            terminal.write("Saved locally. Do not commit private dedications.")
                    if terminal.prompt("Return to the menu? [Y/n]", "y").lower() == "n":
                        break
        elif args.command == "list":
            for key, config in templates().items():
                print(f'{key:10} {config["title"]}')
        elif args.command == "new":
            data = normalize({"experience": args.experience})
            write_file(args.output, json.dumps(data, indent=2, ensure_ascii=False) + "\n", args.force)
            print(f"Created {args.output}. Edit it locally before rendering.")
        else:
            write_file(args.output, render(read_config(args.config)), args.force)
            print(f"Created {args.output}. It contains your message and works offline.")
        return 0
    except KeyboardInterrupt:
        print("\nCancelled.", file=sys.stderr)
        return 130
    except (OSError, ValueError, TypeError, json.JSONDecodeError) as exc:
        print(f"Nine Petals: {exc}", file=sys.stderr)
        if isinstance(exc, FileNotFoundError) and not (DIST / "runtime.js").exists():
            print("Run npm run build from the repository root first.", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
