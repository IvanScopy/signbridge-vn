#!/usr/bin/env python3
"""Phase 3 smoke test — exercises /api/speech-to-text and /api/text-to-signs end-to-end."""
import struct
import sys
import wave

import requests

SERVER = "http://localhost:8000"


def gen_silent_wav(path: str):
    with wave.open(path, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(16000)
        wf.writeframes(struct.pack("<" + "h" * 16000, *([0] * 16000)))


def test_a_speech_to_text():
    gen_silent_wav("/tmp/phase3_test.wav")
    with open("/tmp/phase3_test.wav", "rb") as f:
        resp = requests.post(
            f"{SERVER}/api/speech-to-text",
            files={"audio": ("test.wav", f, "audio/wav")},
            timeout=120,  # first call loads PhoWhisper
        )
    assert resp.status_code == 200, f"Expected 200, got {resp.status_code}: {resp.text}"
    data = resp.json()
    assert "text" in data, "Missing 'text' key"
    assert "latency_ms" in data, "Missing 'latency_ms' key"
    assert isinstance(data["latency_ms"], int), "'latency_ms' must be int"
    print(f"[PASS] Test A: speech-to-text returned text={data['text']!r}, latency={data['latency_ms']}ms")


def test_b_text_to_signs_buoi_chieu():
    resp = requests.post(f"{SERVER}/api/text-to-signs", json={"text": "Buổi chiều"}, timeout=30)
    assert resp.status_code == 200, f"Expected 200, got {resp.status_code}: {resp.text}"
    data = resp.json()
    assert "tokens" in data, "Missing 'tokens' key"
    assert len(data["tokens"]) == 2, f"Expected 2 tokens, got {len(data['tokens'])}"
    matched = [t for t in data["tokens"] if t["videoUrl"] is not None]
    assert len(matched) >= 1, "Expected at least 1 matched videoUrl for 'Buổi chiều'"
    print(f"[PASS] Test B: text-to-signs 'Buổi chiều' -> {data}")


def test_c_diacritics_dia_chi_toi():
    resp = requests.post(f"{SERVER}/api/text-to-signs", json={"text": "địa chỉ tôi"}, timeout=30)
    assert resp.status_code == 200, f"Expected 200, got {resp.status_code}: {resp.text}"
    data = resp.json()
    assert "tokens" in data, "Missing 'tokens' key"
    assert len(data["tokens"]) > 0, "Expected non-empty tokens"
    assert data["tokens"][0]["word"] == "địa", f"Expected first token 'địa', got {data['tokens'][0]['word']!r}"
    print(f"[PASS] Test C: diacritics 'địa chỉ tôi' -> {data}")


if __name__ == "__main__":
    test_a_speech_to_text()
    test_b_text_to_signs_buoi_chieu()
    test_c_diacritics_dia_chi_toi()
    print("ALL PHASE 3 SMOKE TESTS PASSED")
    sys.exit(0)
