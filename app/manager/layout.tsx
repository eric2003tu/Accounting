import WorkspaceShell from '@/app/components/workspace/WorkspaceShell';

export default function ManagerLayout({ children }: { children: React.ReactNode }) {
  return <WorkspaceShell role="manager">{children}</WorkspaceShell>;
}
