'use client';

import * as React from 'react';

import { cn } from '@/shared/lib/utils';

interface AvatarProps {
  /**
   * URL изображения
   */
  src?: string;
  /**
   * Альтернативный текст для изображения
   */
  alt: string;
  /**
   * Размер аватара (для квадратных аватаров)
   */
  size?: number;
  /**
   * CSS классы для контейнера
   */
  className?: string;
  /**
   * Ширина изображения
   */
  width?: number;
  /**
   * Высота изображения
   */
  height?: number;
}

const PLACEHOLDER_AVATAR_PATH = '/placeholder-avatar.svg';

/**
 * Проверяет, является ли URL валидным для загрузки изображения
 */
const isValidImageUrl = (url?: string): boolean => {
  if (!url || url.trim() === '') return false;
  // Если URL содержит undefined или null, это невалидный URL
  if (url.includes('undefined') || url.includes('null')) return false;
  // Если это путь к заглушке, это не валидное изображение
  if (url === PLACEHOLDER_AVATAR_PATH || url.includes(PLACEHOLDER_AVATAR_PATH)) return false;
  return true;
};

/**
 * Компонент аватара с поддержкой заглушки при ошибке загрузки.
 * Используется только нативный <img>, чтобы не было обёрток next/image и постороннего фона (в т.ч. зелёного).
 */
export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  ({ alt, className, height, size, src, width, ...props }, ref) => {
    const isValidSrc = isValidImageUrl(src);
    const [imageSrc, setImageSrc] = React.useState<string>(
      isValidSrc ? src! : PLACEHOLDER_AVATAR_PATH,
    );
    const [hasError, setHasError] = React.useState(!isValidSrc);

    React.useEffect(() => {
      const isValid = isValidImageUrl(src);
      if (isValid) {
        setImageSrc(src!);
        setHasError(false);
      } else {
        setImageSrc(PLACEHOLDER_AVATAR_PATH);
        setHasError(true);
      }
    }, [src]);

    const handleError = (): void => {
      if (!hasError) {
        setHasError(true);
        setImageSrc(PLACEHOLDER_AVATAR_PATH);
      }
    };

    const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>): void => {
      const img = e.currentTarget;
      // Нулевой размер или 1x1 (прозрачный пиксель от API при отсутствии фото) — показываем заглушку
      if (
        img.naturalWidth === 0 ||
        img.naturalHeight === 0 ||
        (img.naturalWidth <= 1 && img.naturalHeight <= 1)
      ) {
        handleError();
      }
    };

    const finalWidth = width ?? size ?? 75;
    const finalHeight = height ?? size ?? 75;
    const isPlaceholder = hasError || !isValidImageUrl(src);
    const placeholderPadding = 5;

    return (
      <div
        className={cn(
          'ui-avatar-container shrink-0 rounded-[15px] overflow-hidden relative',
          className,
        )}
        ref={ref}
        style={{
          backgroundColor: '#EFEFEF',
          flexShrink: 0,
          height: `${finalHeight}px`,
          maxHeight: `${finalHeight}px`,
          maxWidth: `${finalWidth}px`,
          minHeight: `${finalHeight}px`,
          minWidth: `${finalWidth}px`,
          width: `${finalWidth}px`,
        }}
      >
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            backgroundColor: '#EFEFEF',
            boxSizing: 'border-box',
            padding: isPlaceholder ? `${placeholderPadding}px` : 0,
          }}
        >
          <img
            alt={alt}
            className="block"
            onError={handleError}
            onLoad={handleLoad}
            src={imageSrc || PLACEHOLDER_AVATAR_PATH}
            style={{
              backgroundColor: '#EFEFEF',
              display: 'block',
              height: '100%',
              objectFit: isPlaceholder ? 'contain' : 'cover',
              width: '100%',
            }}
            {...(props as React.ImgHTMLAttributes<HTMLImageElement>)}
          />
        </div>
      </div>
    );
  },
);

Avatar.displayName = 'Avatar';
