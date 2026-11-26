import AnimateSpinnerLogo from '@/public/reactSVG/animate-spinner-logo';
import { cn } from '@/shared/lib/utils';

export function SpinnerLogo({
  className,
  logoClassName,
}: {
  className?: string;
  logoClassName?: string;
}) {
  return (
    <div className={cn('size-12 flex justify-center items-center', className)}>
      <AnimateSpinnerLogo className={cn('size-full', logoClassName)} />
    </div>
  );
}
