export default function ExamLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-[100dvh]">{children}</div>;
}
