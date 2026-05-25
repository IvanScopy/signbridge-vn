"""
Pre-generate TTS audio for all 400 gloss names — runs from repo root:
    python scripts/pregenerate_tts.py

Reads models/spoter/demo_final/data/gloss.csv (format: class_id,gloss_name)
and writes backend/static/tts_cache/{class_id}.mp3 for each row using
edge-tts with the project-hardcoded voice vi-VN-HoaiMyNeural.

Skips entries whose mp3 already exists and is non-empty. Exits 1 if any
generation failed (with the failed class_ids printed for manual retry).
"""

import asyncio
import csv
import os
import sys
import time

import edge_tts

VOICE = "vi-VN-HoaiMyNeural"
GLOSS_CSV = "models/spoter/demo_final/data/gloss.csv"
OUTPUT_DIR = "backend/static/tts_cache"


def main():
    # Run-from-repo-root guard
    if not os.path.exists("backend"):
        print("Run from repo root (signbridge-vn/)")
        sys.exit(1)
    if not os.path.exists(GLOSS_CSV):
        print(f"[ERROR] {GLOSS_CSV} not found")
        sys.exit(1)

    os.makedirs(OUTPUT_DIR, exist_ok=True)

    # Parse CSV (no header, but skip first row if non-numeric just in case)
    rows = []
    with open(GLOSS_CSV, encoding="utf-8") as f:
        reader = csv.reader(f)
        for i, parts in enumerate(reader):
            if len(parts) < 2:
                continue
            class_id_str = parts[0].strip()
            gloss_name = parts[1].strip()
            if i == 0 and not class_id_str.isdigit():
                # header row
                continue
            rows.append((class_id_str, gloss_name))

    ok_count = 0
    skip_count = 0
    failed = []

    for class_id, gloss_name in rows:
        output_path = f"{OUTPUT_DIR}/{class_id}.mp3"

        if os.path.exists(output_path) and os.path.getsize(output_path) > 0:
            print(f"[skip] {class_id}: {gloss_name}")
            skip_count += 1
        else:
            try:
                asyncio.run(
                    edge_tts.Communicate(gloss_name, VOICE).save(output_path)
                )
                ok_count += 1
                time.sleep(0.2)
            except Exception as e:
                print(f"[FAIL] {class_id}: {gloss_name} — {e}")
                failed.append(class_id)

        processed = ok_count + skip_count
        if processed > 0 and processed % 50 == 0:
            print(f"Progress: {processed}/400 done ({ok_count} generated, {skip_count} skipped)")

    print("\n=== pregenerate_tts complete ===")
    print(f"Generated: {ok_count}")
    print(f"Skipped (exists): {skip_count}")
    print(f"Failed: {len(failed)}")
    if failed:
        print(f"Failed IDs (retry manually): {failed}")

    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
