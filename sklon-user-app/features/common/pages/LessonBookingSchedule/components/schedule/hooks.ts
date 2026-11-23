import { useCallback, useRef } from 'react';

export const useHorizontalScrollEnd = ({
  disabled = false,
  offset = 200,
  onEndReached,
}: {
  offset?: number;
  onEndReached: () => void;
  disabled?: boolean;
}) => {
  const triggeredRef = useRef(false);

  const onScroll = useCallback(
    (e: React.UIEvent<HTMLElement>) => {
      if (disabled) return;

      const el = e.currentTarget;
      const { clientWidth, scrollLeft, scrollWidth } = el;

      const isNearEnd = scrollLeft + clientWidth >= scrollWidth - offset;

      if (isNearEnd && !triggeredRef.current) {
        triggeredRef.current = true;
        onEndReached();
      }

      if (!isNearEnd) {
        triggeredRef.current = false;
      }
    },
    [offset, onEndReached, disabled],
  );

  return { onScroll };
};
