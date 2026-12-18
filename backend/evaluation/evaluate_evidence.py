"""Score the rule engine against the versioned, human-labelled Round 3 sample."""
from __future__ import annotations

import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.rule_engine import analyze_with_rules, find_quote_span

DATA = Path(__file__).with_name("labelled_requests.json")


def evaluate() -> dict[str, object]:
    samples = json.loads(DATA.read_text(encoding="utf-8"))
    quote_claims = 0
    supported_claims = 0
    unsupported_confirmations = 0
    missed_critical: list[str] = []
    project_type_matches = 0

    for sample in samples:
        result = analyze_with_rules(sample["request"])
        project_type_matches += result["project_type"] == sample["expected_project_type"]
        requirements = result["items"]
        for requirement in requirements:
            quote = requirement.get("quote", "")
            if quote:
                quote_claims += 1
                if find_quote_span(sample["request"], quote)[0] is not None:
                    supported_claims += 1
                else:
                    unsupported_confirmations += requirement.get("status") == "confirmed"
            elif requirement.get("status") == "confirmed":
                unsupported_confirmations += 1

        for expected in sample["expected_critical"]:
            matched = any(
                item.get("field_key") == expected["field_key"]
                and item.get("status") == expected.get("expected_status", "confirmed")
                and expected["quote"].lower() in item.get("quote", "").lower()
                for item in requirements
            )
            if not matched:
                missed_critical.append(sample["id"] + ":" + expected["field_key"])

    return {
        "sample_count": len(samples),
        "unsupported_confirmations": unsupported_confirmations,
        "source_quote_accuracy": round(supported_claims / quote_claims, 4) if quote_claims else 1.0,
        "missed_critical_details": missed_critical,
        "project_type_accuracy": round(project_type_matches / len(samples), 4) if samples else 1.0,
    }


if __name__ == "__main__":
    print(json.dumps(evaluate(), indent=2))
