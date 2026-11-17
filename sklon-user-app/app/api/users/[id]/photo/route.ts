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
    // TODO: ВРЕМЕННО ОТКЛЮЧЕНО - включить авторизацию обратно перед продакшеном
    // const accessToken = authStorage.getAccessToken();
    //
    // if (!accessToken) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }

    const response = await fetch(`${API_BASE_URL}/api/users/${userId}/photo`, {
      // TODO: ВРЕМЕННО ОТКЛЮЧЕНО - включить авторизацию обратно перед продакшеном
      // headers: {
      //   Authorization: `Bearer ${accessToken}`,
      // },
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to fetch photo' }, { status: response.status });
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
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
