import { useEffect, useRef } from 'react';

// Фунция для мониторинга рендера изменяющийся пропсов
// использование: useWhyDidYouUpdate('Component 1', props);
export function useWhyDidYouUpdate<T extends Record<string, unknown>>(name: string, props: T) {
  const prevProps = useRef<T | null>(null);

  useEffect(() => {
    if (!prevProps.current) {
      prevProps.current = props;
      return;
    }

    const allKeys = Object.keys({
      ...prevProps.current,
      ...props,
    });

    const changes: Record<string, { from: unknown; to: unknown }> = {};

    for (const key of allKeys) {
      if (prevProps.current![key] !== props[key]) {
        changes[key] = {
          from: prevProps.current![key],
          to: props[key],
        };
      }
    }

    if (Object.keys(changes).length > 0) {
      console.groupCollapsed(`%c[why-did-you-update] ${name}`, 'color:#d97706;font-weight:bold;');
      console.table(changes);
      console.groupEnd();
    }

    prevProps.current = props;
  });
}
