import WorkspaceShell from '@/app/components/workspace/WorkspaceShell';

export default function NormalLayout({ children }: { children: React.ReactNode }) {
  return <WorkspaceShell role="normal">{children}</WorkspaceShell>;
}
