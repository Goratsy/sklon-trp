'use client';

import Image from 'next/image';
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
 * Проверяет, является ли URL путем к заглушке
 */
const isPlaceholderPath = (url?: string): boolean => {
  if (!url) return true;
  return url === PLACEHOLDER_AVATAR_PATH || url.includes(PLACEHOLDER_AVATAR_PATH);
};

/**
 * Компонент аватара с поддержкой заглушки при ошибке загрузки
 */
export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  ({ alt, className, height, size, src, width, ...props }, ref) => {
    const [imageSrc, setImageSrc] = React.useState<string>(src || PLACEHOLDER_AVATAR_PATH);
    const [hasError, setHasError] = React.useState(!src || isPlaceholderPath(src));

    // Обновляем изображение при изменении src
    React.useEffect(() => {
      if (src && !isPlaceholderPath(src)) {
        setImageSrc(src);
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

    const finalWidth = width ?? size ?? 75;
    const finalHeight = height ?? size ?? 75;

    // Заглушка показывается если: нет src, ошибка загрузки, или src указывает на заглушку
    const isPlaceholder = hasError || !src || isPlaceholderPath(src);

    // Фиксированный отступ для заглушки
    const placeholderPadding = 5;

    return (
      <div
        className={cn(
          'shrink-0 rounded-[15px] overflow-hidden relative',
          isPlaceholder && 'bg-[#EFEFEF]',
          className,
        )}
        ref={ref}
        style={{
          flexShrink: 0,
          height: `${finalHeight}px`,
          maxHeight: `${finalHeight}px`,
          maxWidth: `${finalWidth}px`,
          minHeight: `${finalHeight}px`,
          minWidth: `${finalWidth}px`,
          width: `${finalWidth}px`,
        }}
      >
        {isPlaceholder ? (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              boxSizing: 'border-box',
              padding: `${placeholderPadding}px`,
            }}
          >
            <img
              alt={alt}
              className="block"
              onError={handleError}
              src={imageSrc || PLACEHOLDER_AVATAR_PATH}
              style={{
                display: 'block',
                height: '100%',
                objectFit: 'contain',
                width: '100%',
              }}
              {...(props as React.ImgHTMLAttributes<HTMLImageElement>)}
            />
          </div>
        ) : (
          <Image
            alt={alt}
            className="w-full h-full object-cover"
            height={finalHeight}
            onError={handleError}
            src={imageSrc || PLACEHOLDER_AVATAR_PATH}
            unoptimized
            width={finalWidth}
            {...props}
          />
        )}
      </div>
    );
  },
);

Avatar.displayName = 'Avatar';
