# Demo Final Package — SPOTER trên VSL400

## Cấu trúc thư mục

```
demo_final/
├── REPORT.md                # ★ File báo cáo chính (đọc cái này trước)
├── METRICS.json             # Tất cả số liệu dạng JSON (cho code parse)
├── README.md                # File này
│
├── model/                   # Model checkpoint sẵn sàng inference
│   ├── model.safetensors    # 25MB weights
│   ├── config.json          # Model config
│   ├── configuration.py     # SPOTERConfig class
│   ├── modelling.py         # SPOTERForGraphClassification class
│   ├── preprocessor_config.json
│   ├── training_args.bin
│   └── train.yaml           # Training config đã dùng
│
├── data/
│   ├── gloss.csv            # 400 class → id mapping
│   └── training_history.json # Full epoch-by-epoch metrics
│
├── eval_results/
│   ├── multiview_test.log   # Output eval trên test set
│   ├── multiview_val.log    # Output eval trên val set
│   └── training_log_head.log
│
└── charts/                  # 6 biểu đồ PNG (300 DPI)
    ├── accuracy_curve.png   # Accuracy theo epoch
    ├── loss_curve.png       # Train + Val loss
    ├── lr_schedule.png      # Cosine LR schedule
    ├── grad_norm.png        # Gradient norm stability
    ├── comparison_chart.png # Single vs Fusion vs Paper
    └── fusion_breakdown.png # Breakdown 1-cam vs 3-cam
```

## Quick Summary

| Metric | Value |
|---|---|
| Validation Top-1 | **94.25%** (after fusion) |
| Test Top-1 | **89.96%** (after fusion) |
| Test Top-5 | **97.43%** (gần bằng paper 97.58%) |

## Cho Claude Desktop viết báo cáo

Đưa các file sau cho Claude Desktop:

1. **REPORT.md** — toàn bộ thông tin technical
2. **METRICS.json** — số liệu chi tiết
3. **charts/*.png** — biểu đồ để insert vào báo cáo

Suggested prompt cho Claude Desktop:
> Đọc REPORT.md và METRICS.json. Viết báo cáo đồ án tốt nghiệp về việc reproduce SPOTER trên VSL400 dataset. Bao gồm: tổng quan, dataset, phương pháp, kết quả, thảo luận. Insert các biểu đồ từ thư mục charts/ vào những phần phù hợp.
