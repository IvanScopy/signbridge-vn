export function AboutContent() {
  return (
    <div className="space-y-6 text-sm">

      <div>
        <h2 className="text-lg font-bold mb-2">SignBridge VN</h2>
        <p className="text-muted-foreground mb-3">Thống kê mô hình / Model Statistics</p>
        <ul className="space-y-1">
          <li><span className="font-medium">Độ chính xác Top-1:</span> 89.96%</li>
          <li><span className="font-medium">Độ chính xác Top-5:</span> 97.43%</li>
          <li><span className="font-medium">Số ký hiệu:</span> 400</li>
        </ul>
      </div>

      <div>
        <p className="text-muted-foreground mb-1">Dữ liệu / Dataset</p>
        <p>VSL400 — Nguyen et al., 2024</p>
        <blockquote className="mt-2 pl-3 border-l-2 border-border text-muted-foreground italic text-xs">
          Nguyen, T.-N., et al. (2024). VSL400: A Vietnamese Sign Language Recognition Dataset Using Pose-Based Transformer.
        </blockquote>
      </div>

      <div>
        <p className="text-muted-foreground mb-1">Giới hạn / Limitations</p>
        <p className="text-yellow-700 dark:text-yellow-400">
          Vocabulary giới hạn 400 từ — không bao gồm từ giao tiếp như &apos;xin chào&apos;, đại từ nhân xưng, hoặc từ để hỏi
        </p>
      </div>

    </div>
  )
}
