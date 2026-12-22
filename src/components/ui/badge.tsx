import { cn } from '@/lib/format';

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: 'default' | 'secondary' | 'outline';
};

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
        variant === 'default' && 'bg-adire text-white',
        variant === 'secondary' && 'bg-mist text-ink',
        variant === 'outline' && 'border border-line bg-paper text-ink',
        className,
      )}
      {...props}
    />
  );
}
