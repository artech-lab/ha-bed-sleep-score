"""Guards that keep the package easy to maintain."""

import json
from pathlib import Path
import re

ROOT = Path(__file__).parents[1] / "custom_components" / "bed_sleep_score"


def _keys(node, prefix=""):
    if isinstance(node, dict):
        for key, value in node.items():
            yield from _keys(value, f"{prefix}.{key}")
    else:
        yield prefix


def _card_languages() -> dict[str, str]:
    """The blocks of the card's ``STRINGS`` table, by language."""
    card = (ROOT / "frontend" / "bed-sleep-score-card.js").read_text(encoding="utf-8")
    table = re.search(r"const STRINGS = \{\n(.*?)\n\};", card, re.S).group(1)
    return dict(re.findall(r"^  (\w+): \{\n(.*?)\n  \}", table, re.S | re.M))


def _placeholders(text: str) -> list[str]:
    return sorted(re.findall(r"\{\w+\}", text))


def test_integration_translations_have_same_keys() -> None:
    files = {path.stem: json.loads(path.read_text(encoding="utf-8")) for path in (ROOT / "translations").glob("*.json")}
    assert {"en", "it", "de"} <= set(files)
    for language, content in files.items():
        assert set(_keys(content)) == set(_keys(files["en"])), language
        assert _placeholders(json.dumps(content)) == _placeholders(json.dumps(files["en"])), language


def test_card_translations_have_same_keys() -> None:
    keys = {
        language: {key: _placeholders(text) for key, text in re.findall(r"^    (\w+):\s*(\".*?\"),?$", block, re.M)}
        for language, block in _card_languages().items()
    }
    assert set(keys) == {path.stem for path in (ROOT / "translations").glob("*.json")}
    assert len(keys["en"]) > 50
    for language, entries in keys.items():
        assert entries == keys["en"], language


def test_version_lives_only_in_the_manifest() -> None:
    version = json.loads((ROOT / "manifest.json").read_text())["version"]
    assert re.fullmatch(r"\d+\.\d+\.\d+", version)
    for path in [*ROOT.glob("*.py"), ROOT / "frontend" / "bed-sleep-score-card.js"]:
        assert version not in path.read_text(), f"hard-coded version in {path.name}"
