import { NextRequest, NextResponse } from 'next/server';

import { authStorage } from '@/shared/auth/storage';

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
    const accessToken = authStorage.getAccessToken();

    // TODO: ВРЕМЕННО ОТКЛЮЧЕНО - включить проверку авторизации обратно перед продакшеном
    // if (!accessToken) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }

    const headers: HeadersInit = {};
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }

    const response = await fetch(`${API_BASE_URL}/api/users/${userId}/photo`, {
      headers,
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
