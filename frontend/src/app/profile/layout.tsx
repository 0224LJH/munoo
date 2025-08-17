export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 md:px-10 scrollbar-hide overflow-hidden max-h-screen">
      {children}
    </div>
  );
}
