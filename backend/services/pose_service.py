import numpy as np
import torch
import imageio.v3 as iio
import mediapipe as mp

# 12 body indices from MediaPipe pose_landmarks (33 total).
# Verified in Phase 0 smoke test (SOFT-PASS with these indices).
BODY_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]


def extract_pose(video_path: str) -> torch.Tensor:
    """
    Extract 54-keypoint pose sequence from a video file.
    Returns tensor of shape (1, T, 54, 2) ready for SPOTER input.
    Raises RuntimeError if pose extraction produces fewer than 2 frames.
    """
    frames = list(iio.imiter(video_path, plugin="pyav"))
    if len(frames) == 0:
        raise RuntimeError(f"Could not decode any frames from {video_path}")

    holistic = mp.solutions.holistic.Holistic(
        static_image_mode=False,
        model_complexity=1,
        min_detection_confidence=0.5,
        min_tracking_confidence=0.5,
    )

    pose_seq = []
    try:
        for frame_rgb in frames:
            result = holistic.process(frame_rgb)
            kp = np.zeros((54, 2), dtype=np.float32)
            if result.pose_landmarks:
                for slot_i, lm_i in enumerate(BODY_INDICES):
                    lm = result.pose_landmarks.landmark[lm_i]
                    kp[slot_i] = [lm.x, lm.y]
            if result.left_hand_landmarks:
                for j, lm in enumerate(result.left_hand_landmarks.landmark):
                    kp[12 + j] = [lm.x, lm.y]
            if result.right_hand_landmarks:
                for j, lm in enumerate(result.right_hand_landmarks.landmark):
                    kp[33 + j] = [lm.x, lm.y]
            pose_seq.append(kp)
    finally:
        holistic.close()

    if len(pose_seq) < 2:
        raise RuntimeError("Pose extraction produced fewer than 2 frames — video too short or pose not detected")

    pose_arr = np.stack(pose_seq, axis=0)  # (T, 54, 2)

    # Body bbox normalize (PROJECT_SPEC §4.4 step 3)
    body_kp = pose_arr[:, :12, :]
    body_min = body_kp.min(axis=(0, 1))
    body_max = body_kp.max(axis=(0, 1))
    body_range = body_max - body_min
    body_range[body_range == 0] = 1.0
    pose_arr[:, :12, :] = (pose_arr[:, :12, :] - body_min) / body_range

    # Per-hand wrist-anchor normalize (step 4)
    lh_wrist = pose_arr[:, 12:13, :].copy()
    pose_arr[:, 12:33, :] -= lh_wrist
    rh_wrist = pose_arr[:, 33:34, :].copy()
    pose_arr[:, 33:54, :] -= rh_wrist

    # Shift -0.5 (step 5)
    pose_arr -= 0.5

    return torch.from_numpy(pose_arr).unsqueeze(0)
