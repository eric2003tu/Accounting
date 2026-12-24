import WorkspaceShell from '@/app/components/workspace/WorkspaceShell';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <WorkspaceShell role="owner">{children}</WorkspaceShell>;
}
