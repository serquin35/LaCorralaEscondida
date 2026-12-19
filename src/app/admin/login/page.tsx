import type { Metadata } from 'next';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';

export const metadata: Metadata = {
  title: 'Acceso Admin',
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="page-shell flex min-h-[75svh] items-center justify-center pt-28 pb-16">
      <AdminLoginForm />
    </div>
  );
}
