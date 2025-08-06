export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
<div className="h-screen w-full flex justify-center pt-20 -mt-[100px]">
  <div className="w-full max-w-7xl overflow-y-auto">{children}</div>
</div>

  );
}
