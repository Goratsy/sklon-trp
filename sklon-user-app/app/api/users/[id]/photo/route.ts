import { NextRequest, NextResponse } from 'next/server';

// TODO: ВРЕМЕННО ОТКЛЮЧЕНО - включить авторизацию обратно перед продакшеном
// import { authStorage } from '@/shared/auth/storage';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.test.sklon.app';

/**
 * Проксирует запрос фото пользователя с авторизацией
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const { id: userId } = await params;

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // TODO: ВРЕМЕННО ОТКЛЮЧЕНО - включить авторизацию обратно перед продакшеном
    // const accessToken = authStorage.getAccessToken();
    //
    // if (!accessToken) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }

    const photoUrl = `${API_BASE_URL}/api/users/${userId}/photo`;

    const response = await fetch(photoUrl, {
      // TODO: ВРЕМЕННО ОТКЛЮЧЕНО - включить авторизацию обратно перед продакшеном
      // headers: {
      //   Authorization: `Bearer ${accessToken}`,
      // },
    });

    if (!response.ok) {
      console.error(
        `Failed to fetch photo for user ${userId}:`,
        response.status,
        response.statusText,
      );
      // Возвращаем прозрачный 1x1 PNG вместо ошибки, чтобы изображение не ломало верстку
      const transparentPng = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        'base64',
      );
      return new NextResponse(transparentPng, {
        headers: {
          'Cache-Control': 'public, max-age=3600',
          'Content-Type': 'image/png',
        },
      });
    }

    const imageBuffer = await response.arrayBuffer();
    const contentType = response.headers.get('content-type') || 'image/jpeg';

    return new NextResponse(imageBuffer, {
      headers: {
        'Cache-Control': 'public, max-age=3600',
        'Content-Type': contentType,
      },
    });
  } catch (error) {
    console.error('Error fetching user photo:', error);
    // Возвращаем прозрачный 1x1 PNG при ошибке
    const transparentPng = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64',
    );
    return new NextResponse(transparentPng, {
      headers: {
        'Cache-Control': 'public, max-age=3600',
        'Content-Type': 'image/png',
      },
    });
  }
}
