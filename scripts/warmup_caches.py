"""
Warm up PhoWhisper-small and MediaPipe Holistic caches — run ONCE with wifi ON
before defense day so the app can start fully offline.
"""

import sys


def main():
    print("============================================================")
    print("warmup_caches.py — Run ONCE with wifi ON before defense day")
    print("This script downloads ~1GB for PhoWhisper-small and caches")
    print("MediaPipe Holistic model files.")
    print("============================================================")

    try:
        from transformers import pipeline
        print("\n[1/2] Loading vinai/PhoWhisper-small (downloads ~1GB on first run)...")
        pipe = pipeline("automatic-speech-recognition", model="vinai/PhoWhisper-small")
        del pipe
        print("OK: vinai/PhoWhisper-small cached in ~/.cache/huggingface/hub/")

        import mediapipe as mp
        print("\n[2/2] Instantiating MediaPipe Holistic (downloads model files on first run)...")
        holistic = mp.solutions.holistic.Holistic(static_image_mode=False, model_complexity=1)
        holistic.close()
        print("OK: MediaPipe Holistic model files cached locally")
    except Exception as e:
        print(f"\n[ERROR] warmup failed: {e}")
        sys.exit(1)

    print("\n=== warmup complete ===")
    print("Both model caches are warm. The app will start offline without downloading.")
    print("Verify with: HF_HUB_OFFLINE=1 uvicorn main:app --reload (from backend/)")
    sys.exit(0)


if __name__ == "__main__":
    main()
