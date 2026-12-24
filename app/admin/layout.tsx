import WorkspaceShell from '@/app/components/workspace/WorkspaceShell';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <WorkspaceShell role="admin">{children}</WorkspaceShell>;
}
