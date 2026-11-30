import { NextRequest, NextResponse } from 'next/server';
import { verifyUserCredentials } from '@/lib/server-auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { identifier, password } = body;

    if (!identifier || !password) {
      return NextResponse.json(
        {
          success: false,
          error: 'Vui lòng cung cấp đầy đủ Tên đăng nhập/Email và Mật khẩu.',
        },
        { status: 400 }
      );
    }

    const result = verifyUserCredentials(identifier, password);

    if (!result.success) {
      // 401 Unauthorized for either user not found or wrong password
      return NextResponse.json(
        {
          success: false,
          error: result.error,
          code: result.code,
        },
        { status: 401 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Đăng nhập thành công vào hệ sinh thái EcoScan AI!',
        user: result.user,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('API /api/auth/login Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Có lỗi xảy ra trên máy chủ khi xác thực đăng nhập.',
      },
      { status: 500 }
    );
  }
}
