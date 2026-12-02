"""Characterization test: the engine's full output must stay exactly equal to a recorded output (proof for refactors).

Excerpt: `CASES` (named scenarios that run the whole engine), `normalize` and the recorded fixtures live elsewhere in the
project. A recording is only replaced when behaviour is changed on purpose, and the reason goes into the commit message.
An accidental difference is never "fixed" by re-recording; the cause is investigated instead.
"""

import gzip
import json
from pathlib import Path

import pytest

from tests.characterization.cases import CASES, normalize, normalize_case

FIXTURES = Path(__file__).parent / "fixtures" / "characterization"


@pytest.mark.parametrize("name", sorted(CASES))
def test_engine_output_is_unchanged(name):
    expected = json.loads(gzip.decompress((FIXTURES / f"{name}.json.gz").read_bytes()))
    got = normalize(CASES[name]())
    assert normalize_case(name, got) == normalize_case(name, expected)
