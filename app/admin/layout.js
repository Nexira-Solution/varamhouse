import { cookies } from 'next/headers';
import { verifyAdminToken } from '@/lib/auth';
import AdminShell from '@/components/admin/AdminShell';
import NewOrderListener from '@/components/admin/NewOrderListener';

export default async function AdminLayout({ children }) {
  const token = cookies().get('lb_admin_token')?.value;
  const admin = token ? verifyAdminToken(token) : null;

  if (!admin) return <>{children}</>;

  return (
    <AdminShell admin={admin} storeName="Varam House">
      <NewOrderListener />
      {children}
    </AdminShell>
  );
}
