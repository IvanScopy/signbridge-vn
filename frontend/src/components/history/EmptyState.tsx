import { Clock } from '@/lib/icons';
import { EmptyState as BaseEmptyState } from '@/components/states/EmptyState';

/** History-specific empty state — delegates to the shared states/EmptyState. */
export function EmptyState() {
  return (
    <BaseEmptyState
      icon={Clock}
      title="Chưa có bản dịch nào"
      description="Khi bạn bắt đầu dịch, mỗi cuộc nói chuyện sẽ được lưu ở đây trên máy của bạn."
      action={{ label: 'Bắt đầu dịch', to: '/translate' }}
    />
  );
}

export default EmptyState;
