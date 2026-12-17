import bcrypt from 'bcryptjs';
import { isMainAdmin, requireAdmin } from '@/lib/requireAdmin';
import { getServerSupabase } from '@/lib/serverSupabase';

export async function POST(request) {
  const { session, response } = await requireAdmin();
  if (response) return response;
  if (!isMainAdmin(session)) return Response.json({ error: 'Only the main admin can add admins.' }, { status: 403 });

  try {
    const body = await request.json();
    const rawEmail = body?.email;
    const password = body?.password;
    const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== 'string' || password.length < 12) {
      return Response.json({ error: 'Enter a valid email and a password of at least 12 characters.' }, { status: 400 });
    }
    if (email === process.env.ADMIN_EMAIL?.trim().toLowerCase()) {
      return Response.json({ error: 'The main admin account is already configured.' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const { data, error } = await getServerSupabase().rpc('create_admin_with_log', {
      p_email: email,
      p_password_hash: passwordHash,
      p_added_by: session.user.email,
    });

    if (error?.code === '23505') return Response.json({ error: 'An admin with this email already exists.' }, { status: 409 });
    if (error) throw error;
    return Response.json(data, { status: 201 });
  } catch (error) {
    console.error('Unable to add admin:', error);
    return Response.json({ error: error.message || 'Unable to add admin.' }, { status: 500 });
  }
}
