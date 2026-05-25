// Phase 5 will replace the placeholder text with:
//   - Top-1 accuracy: 89.96%, Top-5 accuracy: 97.43%
//   - 400 supported signs from VSL400 dataset (Nguyen et al., 2024)
//   - Explicit limitation: "Vocabulary goi han 400 tu..."
// For now, render a stub with a TODO note so the Dialog works.

export function AboutContent() {
  return (
    <div className="space-y-4 text-sm">
      <h3 className="text-lg font-semibold">Về SignBridge VN</h3>
      <p className="text-muted-foreground">
        {/* TODO Phase 5: replace with real accuracy stats, dataset attribution, and limitation note */}
        Ứng dụng hỗ trợ giao tiếp giữa người khiếm thính và người nghe bình thường.
      </p>
      <p className="text-muted-foreground text-xs">
        (Nội dung chi tiết sẽ được bổ sung ở Phase 5)
      </p>
    </div>
  )
}
