export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center" style={{ height: "calc(100vh - 100px)" }}>
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mb-4"></div>
      <p className="text-gray-500">로딩중입니다</p>
    </div>
  );
}
