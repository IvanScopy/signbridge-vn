import sys
import os
import urllib.request
import http.client
import json

VIDEO_URL = "https://pub-d05ed2185b0a468ab8feb99ef33ab58d.r2.dev/W00366.mp4"
API_URL = "http://localhost:8000/api/sign-to-text"
CACHE_PATH = "/tmp/phase1_smoke_video.mp4"


def download_video():
    if not os.path.exists(CACHE_PATH):
        print("Downloading test video from R2 ...")
        # R2's Cloudflare edge blocks Python's default urllib User-Agent (403).
        req = urllib.request.Request(VIDEO_URL, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=30) as resp, open(CACHE_PATH, "wb") as f:
            import shutil
            shutil.copyfileobj(resp, f)
        print(f"Saved to {CACHE_PATH}")
    else:
        print(f"Using cached video at {CACHE_PATH}")


def post_video_multipart(video_path: str):
    boundary = "----PythonMultipartBoundary7MA4YWxkTrZu0gW"
    with open(video_path, "rb") as f:
        video_bytes = f.read()
    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="video"; filename="test.webm"\r\n'
        f"Content-Type: video/webm\r\n"
        f"\r\n"
    ).encode() + video_bytes + f"\r\n--{boundary}--\r\n".encode()
    headers = {
        "Content-Type": f"multipart/form-data; boundary={boundary}",
        "Content-Length": str(len(body)),
    }
    conn = http.client.HTTPConnection("localhost", 8000, timeout=120)
    conn.request("POST", "/api/sign-to-text", body=body, headers=headers)
    resp = conn.getresponse()
    status = resp.status
    data = json.loads(resp.read())
    conn.close()
    return status, data


def main():
    print("=== Phase 1 Smoke Test ===")
    print("Requires: uvicorn running on http://localhost:8000")
    print()

    download_video()

    print(f"POSTing {CACHE_PATH} to {API_URL} ...")
    try:
        status, data = post_video_multipart(CACHE_PATH)
    except ConnectionRefusedError:
        print("[FAIL] Could not connect to http://localhost:8000 — is uvicorn running?")
        sys.exit(1)

    print(f"Response status: {status}")
    print(f"Response body: {json.dumps(data, ensure_ascii=False, indent=2)}")

    if status != 200:
        print(f"[FAIL] Expected HTTP 200, got {status}")
        sys.exit(1)

    assert "gloss" in data, "[FAIL] Missing 'gloss' in response"
    assert "top_k" in data, "[FAIL] Missing 'top_k' in response"
    assert "latency_ms" in data, "[FAIL] Missing 'latency_ms' in response"
    assert isinstance(data["gloss"], str), "[FAIL] 'gloss' must be a string"
    assert isinstance(data["top_k"], list), "[FAIL] 'top_k' must be a list"
    assert len(data["top_k"]) > 0, "[FAIL] 'top_k' is empty"
    assert isinstance(data["latency_ms"], int), "[FAIL] 'latency_ms' must be an int"

    assert data["gloss"].endswith("."), f"[FAIL] gloss does not end with period: {data['gloss']}"

    top_confs = [pair[1] for pair in data["top_k"]]
    max_conf = max(top_confs)
    assert max_conf > 0.05, f"[FAIL] Max confidence {max_conf:.4f} <= 0.05 — model not active (expected >> 1/400=0.0025)"

    top_glosses = [pair[0] for pair in data["top_k"]]
    target = "Buổi chiều"
    if target in top_glosses:
        print(f"\n[STRONG PASS] '{target}' found in top_k with confidence {top_confs[top_glosses.index(target)]:.4f}")
    else:
        print(f"\n[SOFT PASS] '{target}' not in top_k but max confidence {max_conf:.4f} >> 0.0025")
        print(f"Top-1 prediction: {data['top_k'][0]}")

    print(f"Latency: {data['latency_ms']} ms")
    print("\nALL PHASE 1 ASSERTIONS PASSED — /api/sign-to-text is working.")
    sys.exit(0)


if __name__ == "__main__":
    main()
