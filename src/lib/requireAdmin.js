import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';

export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email || !['admin', 'main_admin'].includes(session.user.role)) {
    return { session: null, response: Response.json({ error: 'Admin access required.' }, { status: 401 }) };
  }

  return { session, response: null };
}

export function isMainAdmin(session) {
  return session?.user?.role === 'main_admin';
}
