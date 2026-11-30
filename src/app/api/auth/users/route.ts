import { NextResponse } from 'next/server';
import { getAllPublicUsers } from '@/lib/server-auth';

export async function GET() {
  try {
    const users = getAllPublicUsers();
    return NextResponse.json({
      success: true,
      users,
    });
  } catch (error) {
    console.error('API /api/auth/users Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Không thể tải danh sách tài khoản từ máy chủ.',
      },
      { status: 500 }
    );
  }
}
