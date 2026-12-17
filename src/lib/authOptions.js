import bcrypt from 'bcryptjs';
import CredentialsProvider from 'next-auth/providers/credentials';
import { getServerSupabase } from '@/lib/serverSupabase';

export const authOptions = {
  providers: [
    CredentialsProvider({
      id: 'credentials',
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password;
        if (!email || !password) return null;

        const mainEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const mainPassword = process.env.ADMIN_PASSWORD;
        if (mainEmail && mainPassword && email === mainEmail && password === mainPassword) {
          return { id: mainEmail, email: mainEmail, name: 'Main Admin', role: 'main_admin' };
        }

        const supabase = getServerSupabase();
        const { data: admin, error } = await supabase
          .from('admins')
          .select('id, email, password_hash, role')
          .eq('email', email)
          .maybeSingle();

        if (error) throw new Error(`Could not verify admin account: ${error.message}`);
        if (!admin || !(await bcrypt.compare(password, admin.password_hash))) return null;

        return { id: admin.id, email: admin.email, name: admin.email, role: 'admin' };
      },
    }),
  ],
  session: { strategy: 'jwt', maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: '/admin/login' },
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.role = user.role;
      return token;
    },
    async session({ session, token }) {
      if (session.user) session.user.role = token.role;
      return session;
    },
  },
};
