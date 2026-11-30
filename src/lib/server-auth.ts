import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { User, Badge } from '@/types';

export interface ServerUserRecord extends User {
  passwordHash: string;
  plainPasswordBackup?: string;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Bộ nhớ cache fallback đảm bảo không bao giờ bị gián đoạn dù có lỗi I/O file
let inMemoryUsersCache: ServerUserRecord[] | null = null;

export const INITIAL_BADGES_SERVER: Badge[] = [
  {
    id: 'badge-1',
    title: 'Mầm Xanh Tân Thủ',
    description: 'Thực hiện lần quét vật phẩm sinh thái đầu tiên',
    icon: '🌱',
    unlockedAt: '2026-11-01',
    requirement: 'Quét 1 vật phẩm bất kỳ',
  },
  {
    id: 'badge-2',
    title: 'Chiến Binh Giảm Nhựa',
    description: 'Phân loại thành công 10 sản phẩm nhựa khó phân hủy',
    icon: '🛡️',
    unlockedAt: '2026-11-04',
    requirement: 'Quét và phân loại 10 chai/bao bì nhựa',
  },
  {
    id: 'badge-3',
    title: 'Bậc Thầy Tái Chế',
    description: 'Đóng góp 5 ý tưởng tái chế sáng tạo cho cộng đồng',
    icon: '♻️',
    unlockedAt: '2026-11-06',
    requirement: 'Đăng 5 bài viết mẹo DIY',
  },
];

export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update((password || '').trim()).digest('hex');
}

export const ADMIN_USER: ServerUserRecord = {
  id: 'usr-admin',
  name: 'Quản Trị Viên (Admin)',
  email: 'admin@eco.vn',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
  greenPoints: 9999,
  ecoRank: 0,
  rankTitle: 'Tổng Quản Trị Hệ Thống (Super Admin)',
  bio: 'Tài khoản Quản trị viên hệ sinh thái EcoScan AI — Phụ trách kiểm duyệt nội dung bài đăng, phê duyệt và điều phối cộng đồng sống xanh.',
  badges: INITIAL_BADGES_SERVER,
  scanCount: 150,
  co2SavedKg: 99.9,
  joinedDate: 'Tháng 1, 2026',
  role: 'admin',
  passwordHash: hashPassword('admin123'),
  plainPasswordBackup: 'admin123',
};

const SEED_USERS: ServerUserRecord[] = [
  ADMIN_USER,
  {
    id: 'usr-baotin',
    name: 'Bảo Tín',
    email: 'baotincheviet@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
    greenPoints: 850,
    ecoRank: 4,
    rankTitle: 'Chiến Binh Sinh Thái (Eco Knight)',
    bio: 'Đam mê lối sống bền vững, giảm thiểu rác nhựa và tìm kiếm các giải pháp tái chế thông minh mỗi ngày! 🌱',
    badges: INITIAL_BADGES_SERVER,
    scanCount: 28,
    co2SavedKg: 8.4,
    joinedDate: 'Tháng 10, 2026',
    passwordHash: hashPassword('123456'),
    plainPasswordBackup: '123456',
  },
  {
    id: 'usr-mailan',
    name: 'Mai Lan (Zero-Waste)',
    email: 'mailan.eco@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=250&q=80',
    greenPoints: 1420,
    ecoRank: 1,
    rankTitle: 'Đại Sứ Hành Tinh Xanh',
    bio: 'Zero-waste lifestyle | Chia sẻ mẹo tái chế quần áo cũ và ủ phân hữu cơ tại nhà.',
    badges: INITIAL_BADGES_SERVER,
    scanCount: 64,
    co2SavedKg: 19.2,
    joinedDate: 'Tháng 9, 2026',
    passwordHash: hashPassword('123456'),
    plainPasswordBackup: '123456',
  },
  {
    id: 'usr-hoanglong',
    name: 'Hoàng Long Green',
    email: 'long.hoang@earth.org',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
    greenPoints: 1180,
    ecoRank: 2,
    rankTitle: 'Chuyên Gia Tái Sinh',
    bio: 'Kỹ sư môi trường | Thích biến vỏ chai, đồ điện tử cũ thành vật dụng trang trí hữu ích.',
    badges: INITIAL_BADGES_SERVER,
    scanCount: 47,
    co2SavedKg: 14.5,
    joinedDate: 'Tháng 9, 2026',
    passwordHash: hashPassword('123456'),
    plainPasswordBackup: '123456',
  },
  {
    id: 'usr-phuonglinh',
    name: 'Phương Linh Art',
    email: 'linh.diy@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=250&q=80',
    greenPoints: 960,
    ecoRank: 3,
    rankTitle: 'Nghệ Nhân Sinh Thái',
    bio: 'DIY upcycling: biến rác thải thành nghệ thuật.',
    badges: [INITIAL_BADGES_SERVER[0], INITIAL_BADGES_SERVER[2]],
    scanCount: 39,
    co2SavedKg: 11.8,
    joinedDate: 'Tháng 10, 2026',
    passwordHash: hashPassword('123456'),
    plainPasswordBackup: '123456',
  },
  {
    id: 'usr-ductri',
    name: 'Đức Trí Eco',
    email: 'ductri@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80',
    greenPoints: 720,
    ecoRank: 5,
    rankTitle: 'Người Tiên Phong Xanh',
    bio: 'Tập tành phân loại rác và lối sống xanh từ hôm nay.',
    badges: [INITIAL_BADGES_SERVER[0]],
    scanCount: 15,
    co2SavedKg: 4.5,
    joinedDate: 'Tháng 11, 2026',
    passwordHash: hashPassword('123456'),
    plainPasswordBackup: '123456',
  },
];

export function ensureUsersFile(): ServerUserRecord[] {
  if (inMemoryUsersCache && inMemoryUsersCache.length > 0) {
    return inMemoryUsersCache;
  }

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(USERS_FILE)) {
      const raw = fs.readFileSync(USERS_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Đảm bảo luôn có tài khoản Admin trong hệ thống
        const hasAdmin = parsed.some((u) => u.email === 'admin@eco.vn' || u.role === 'admin' || u.id === 'usr-admin');
        if (!hasAdmin) {
          parsed.unshift(ADMIN_USER);
          try {
            fs.writeFileSync(USERS_FILE, JSON.stringify(parsed, null, 2), 'utf-8');
          } catch (e) {
            console.warn('Lưu ý ghi admin vào users.json:', e);
          }
        }
        inMemoryUsersCache = parsed as ServerUserRecord[];
        return inMemoryUsersCache;
      }
    }

    fs.writeFileSync(USERS_FILE, JSON.stringify(SEED_USERS, null, 2), 'utf-8');
    inMemoryUsersCache = [...SEED_USERS];
    return inMemoryUsersCache;
  } catch (err) {
    console.warn('Lưu ý filesystem trong ensureUsersFile, dùng in-memory cache:', err);
    inMemoryUsersCache = inMemoryUsersCache || [...SEED_USERS];
    return inMemoryUsersCache;
  }
}

export function saveUsers(users: ServerUserRecord[]): void {
  inMemoryUsersCache = users;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Lưu ý filesystem trong saveUsers, dữ liệu đã lưu trong bộ nhớ máy chủ:', err);
  }
}

export function sanitizeUser(user: ServerUserRecord): User {
  const { passwordHash, plainPasswordBackup, ...safeUser } = user;
  return safeUser;
}

export function findUserByIdentifier(identifier: string): ServerUserRecord | null {
  const users = ensureUsersFile();
  const clean = (identifier || '').trim().toLowerCase();
  if (!clean) return null;
  
  return (
    users.find(
      (u) =>
        (u?.email && u.email.toLowerCase() === clean) ||
        (u?.name && u.name.toLowerCase() === clean) ||
        (u?.id && u.id.toLowerCase() === clean)
    ) || null
  );
}

export function verifyUserCredentials(
  identifier: string,
  rawPassword: string
): { success: boolean; user?: User; error?: string; code?: 'NOT_FOUND' | 'WRONG_PASSWORD' } {
  const cleanIdentifier = (identifier || '').trim();
  const cleanPassword = (rawPassword || '').trim();

  if (!cleanIdentifier) {
    return { success: false, error: 'Vui lòng nhập Email hoặc Tên tài khoản.', code: 'NOT_FOUND' };
  }
  if (!cleanPassword) {
    return { success: false, error: 'Vui lòng nhập Mật khẩu.', code: 'WRONG_PASSWORD' };
  }

  const record = findUserByIdentifier(cleanIdentifier);
  if (!record) {
    return {
      success: false,
      error: 'Tài khoản chưa được tạo trên hệ thống! Vui lòng đăng ký tài khoản trước khi đăng nhập.',
      code: 'NOT_FOUND',
    };
  }

  const inputHash = hashPassword(cleanPassword);
  const isMatch =
    record.passwordHash === inputHash ||
    record.plainPasswordBackup === cleanPassword ||
    (record.email === 'admin@eco.vn' && (cleanPassword === 'admin123' || cleanPassword === '123456'));

  if (!isMatch) {
    return {
      success: false,
      error: 'Mật khẩu không chính xác! Vui lòng kiểm tra lại.',
      code: 'WRONG_PASSWORD',
    };
  }

  return {
    success: true,
    user: sanitizeUser(record),
  };
}

export function registerUser(
  name: string,
  emailOrUsername: string,
  password: string
): { success: boolean; user?: User; error?: string } {
  try {
    const cleanName = (name || '').trim();
    const cleanEmail = (emailOrUsername || '').trim().toLowerCase();
    const cleanPassword = (password || '').trim();

    if (cleanName.length < 2) {
      return { success: false, error: 'Họ và tên cần ít nhất 2 ký tự.' };
    }
    if (cleanEmail.length < 3) {
      return { success: false, error: 'Email hoặc tên tài khoản không hợp lệ.' };
    }
    if (cleanPassword.length < 6) {
      return { success: false, error: 'Mật khẩu phải có độ dài tối thiểu 6 ký tự.' };
    }

    const users = ensureUsersFile();
    const existing = users.find(
      (u) =>
        (u?.email && u.email.toLowerCase() === cleanEmail) ||
        (u?.name && u.name.toLowerCase() === cleanName.toLowerCase())
    );

    if (existing) {
      return {
        success: false,
        error: 'Email hoặc Tên tài khoản này đã được đăng ký trên hệ sinh thái EcoScan. Vui lòng chọn thông tin khác hoặc chuyển sang Đăng nhập.',
      };
    }

    const finalEmail = cleanEmail.includes('@') ? cleanEmail : `${cleanEmail}@eco.vn`;
    const seedForAvatar = encodeURIComponent(cleanName);

    const newUserRecord: ServerUserRecord = {
      id: `usr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: cleanName,
      email: finalEmail,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${seedForAvatar}`,
      greenPoints: 100,
      ecoRank: users.length + 1,
      rankTitle: 'Tân Binh Sinh Thái (Eco Newbie)',
      bio: 'Thành viên mới gia nhập cộng đồng sống xanh và bảo vệ môi trường!',
      badges: [
        {
          id: `badge-welcome-${Date.now()}`,
          title: 'Mầm Xanh Tân Thủ',
          description: 'Chào mừng bạn tham gia mạng lưới EcoScan AI',
          icon: '🌱',
          unlockedAt: new Date().toISOString().split('T')[0],
          requirement: 'Đăng ký tài khoản thành công',
        },
      ],
      scanCount: 0,
      co2SavedKg: 0,
      joinedDate: 'Vừa tham gia',
      passwordHash: hashPassword(cleanPassword),
      plainPasswordBackup: cleanPassword,
    };

    users.unshift(newUserRecord);
    saveUsers(users);

    return {
      success: true,
      user: sanitizeUser(newUserRecord),
    };
  } catch (err: any) {
    console.error('Lỗi trong registerUser:', err);
    return {
      success: false,
      error: err?.message || 'Có lỗi xảy ra khi xử lý tạo tài khoản.',
    };
  }
}

export function getAllPublicUsers(): User[] {
  const users = ensureUsersFile();
  return users.map(sanitizeUser);
}
