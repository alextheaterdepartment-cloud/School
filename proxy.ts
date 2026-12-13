import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const expectedUsername = process.env.ADMIN_USERNAME;
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedUsername || !expectedPassword) {
    return new NextResponse(
      'الدخول للإدارة غير مهيأ. أضف ADMIN_USERNAME وADMIN_PASSWORD إلى .env.local ثم أعد تشغيل الموقع. على الاستضافة، أضفهما في إعدادات Environment Variables ثم أعد النشر.',
      {
        status: 503,
      }
    );
  }

  const authorization = request.headers.get('authorization');
  if (authorization?.startsWith('Basic ')) {
    try {
      const credentials = atob(authorization.slice('Basic '.length));
      const separatorIndex = credentials.indexOf(':');
      const username = credentials.slice(0, separatorIndex);
      const password = credentials.slice(separatorIndex + 1);

      if (separatorIndex !== -1 && username === expectedUsername && password === expectedPassword) {
        return NextResponse.next();
      }
    } catch {
      // Invalid Basic Auth input is treated as an unauthenticated request.
    }
  }

  return new NextResponse('محتاج تسجيل دخول عشان تدخل الصفحة دي.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Secure Area"',
    },
  });
}

export const config = {
  matcher: ['/admin/:path*'],
};