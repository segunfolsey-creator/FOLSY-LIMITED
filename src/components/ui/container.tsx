import { cn } from '@/lib/format';

export function Container({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('container-x', className)} {...props} />;
}
