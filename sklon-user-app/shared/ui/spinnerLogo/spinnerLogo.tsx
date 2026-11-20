import AnimateSpinnerLogo from '@/public/reactSVG/AnimateSpinnerLogo';
import { cn } from '@/shared/lib/utils';

export function SpinnerLogo({
  className,
  logoClassName,
}: {
  className?: string;
  logoClassName?: string;
}) {
  return (
    <div
      className={cn(
        'size-20 p-3 bg-primary rounded-2xl flex justify-center items-center',
        className,
      )}
    >
      <AnimateSpinnerLogo className={cn('size-full', logoClassName)} />
    </div>
  );
}
