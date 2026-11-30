import { NextRequest, NextResponse } from 'next/server';
import { registerUser } from '@/lib/server-auth';

export async function POST(req: NextRequest) {
  try {
    let body: any = {};
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: 'Dữ liệu gửi lên không đúng định dạng JSON.',
        },
        { status: 400 }
      );
    }

    const { name, email, password } = body || {};

    if (!name || !email || !password) {
      return NextResponse.json(
        {
          success: false,
          error: 'Vui lòng điền đầy đủ Họ tên, Email/Tên tài khoản và Mật khẩu.',
        },
        { status: 400 }
      );
    }

    const result = registerUser(name, email, password);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error || 'Đăng ký tài khoản không thành công.',
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Tạo tài khoản thành công! Dữ liệu đã được lưu trữ trên server.',
        user: result.user,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('API /api/auth/register Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || 'Có lỗi xảy ra trên máy chủ khi đăng ký tài khoản.',
      },
      { status: 500 }
    );
  }
}
