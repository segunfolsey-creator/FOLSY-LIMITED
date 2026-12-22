import { cn } from '@/lib/format';

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-sm border border-line bg-paper', className)} {...props} />;
}
