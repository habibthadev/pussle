import type { ReactNode } from 'react';

type BadgeVariant = 'default' | 'orange' | 'blue';

interface BadgeProps {
  readonly children: ReactNode;
  readonly variant?: BadgeVariant;
  readonly className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: '',
  orange: 'badge-orange',
  blue: 'badge-blue',
};

export const Badge = ({ children, variant = 'default', className = '' }: BadgeProps) => (
  <span className={['badge', variantClasses[variant], className].filter(Boolean).join(' ')}>
    {children}
  </span>
);
