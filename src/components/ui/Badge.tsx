type BadgeProps = {
  label: string;
  color: string;
  className?: string;
};

export function Badge({ label, color, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center h-7 px-3 rounded-full text-xs font-medium ${className}`}
      style={{
        backgroundColor: `${color}1A`,
        color,
      }}
    >
      {label}
    </span>
  );
}

type StatusBadgeVariant = 'active' | 'pending' | 'success' | 'error';

const statusConfig: Record<StatusBadgeVariant, { bg: string; text: string }> = {
  active: { bg: 'bg-success/10', text: 'text-success' },
  pending: { bg: 'bg-warning/10', text: 'text-warning' },
  success: { bg: 'bg-success/10', text: 'text-success' },
  error: { bg: 'bg-error/10', text: 'text-error' },
};

export function StatusBadge({ status, className = '' }: { status: StatusBadgeVariant; className?: string }) {
  const config = statusConfig[status];
  return (
    <span
      className={`inline-flex items-center h-7 px-3 rounded-full text-xs font-medium capitalize ${config.bg} ${config.text} ${className}`}
    >
      {status}
    </span>
  );
}
