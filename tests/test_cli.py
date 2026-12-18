import importlib.util
import io
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "cli" / "python"))
import nine_petals as cli
from terminal import Terminal, safe


class Tty(io.StringIO):
    def isatty(self):
        return True


class TerminalTests(unittest.TestCase):
    def test_nine_templates(self):
        self.assertEqual(len(cli.templates()), 9)
        self.assertEqual(cli.templates()["reasons"]["items"].__len__(), 9)

    def test_all_nine_play_without_network_or_ansi(self):
        for key, config in cli.templates().items():
            with self.subTest(key=key):
                out = io.StringIO()
                Terminal(out, io.StringIO(), color=True, animate=True).play(config)
                text = out.getvalue()
                self.assertIn(config["message"], text)
                self.assertIn("[ complete ]", text)
                self.assertNotIn("\x1b", text)
                for item in config["items"]:
                    self.assertIn(item, text)

    def test_interactive_reveals_handle_invalid_and_repeat(self):
        out = Tty()
        terminal = Terminal(out, Tty("hello\n1\n1\n2\n0\n"), color=False, animate=False)
        terminal.play(cli.templates()["stars"])
        result = out.getvalue()
        self.assertIn("Choose an unrevealed number.", result)
        for item in cli.templates()["stars"]["items"]:
            self.assertIn(item, result)

    def test_letter_can_open(self):
        out = Tty()
        Terminal(out, Tty("\n"), color=False, animate=False).play(cli.templates()["letter"])
        self.assertIn("Enter to open", out.getvalue())
        self.assertIn(cli.templates()["letter"]["message"], out.getvalue())

    def test_menu_selects_ninth(self):
        out = Tty()
        terminal = Terminal(out, Tty("99\n09\n"), color=False, animate=False)
        self.assertEqual(terminal.menu(), "reasons")

    def test_control_character_sanitization(self):
        self.assertEqual(safe("\x1b[2JHello\x00\n"), "[2JHello\n")
        self.assertNotIn("\x9b", safe("\x9b2Jhello"))

    def test_configuration_schema_and_injection(self):
        payload = '</script><img src=x onerror="alert(1)">'
        config = cli.normalize({"experience": "letter", "message": payload})
        rendered = cli.render(config)
        self.assertNotIn(payload, rendered)
        self.assertIn("\\u003c/script\\u003e", rendered)
        self.assertEqual(json.loads(cli.script_json(config))["message"], payload)
        with self.assertRaises(ValueError):
            cli.normalize({"experience": "unknown"})

    def test_cross_platform_cli_and_no_overwrite(self):
        with tempfile.TemporaryDirectory() as folder:
            folder = Path(folder)
            config = folder / "gift.json"
            html = folder / "gift.html"
            command = [sys.executable, str(ROOT / "petal.py")]
            def run(*args):
                return subprocess.run(command + list(args), capture_output=True, text=True, encoding="utf-8")
            self.assertEqual(run("new", "letter", "-o", str(config)).returncode, 0)
            self.assertNotEqual(run("new", "letter", "-o", str(config)).returncode, 0)
            self.assertEqual(run("render", str(config), "-o", str(html)).returncode, 0)
            self.assertIn("petal-config", html.read_text(encoding="utf-8"))
            self.assertNotEqual(run("render", str(config), "-o", str(html)).returncode, 0)
            self.assertEqual(run("play", str(config), "--non-interactive", "--no-animation").returncode, 0)


if __name__ == "__main__":
    unittest.main()
