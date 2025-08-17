import BoxedButton from "@/components/atoms/boxed-button";
import Link from "next/link";

export default function NotFound() {
  return (
    <div
      className="flex items-center justify-center"
      style={{ height: "calc(100vh - 100px)" }}
    >
      <div className="text-center max-w-md mx-auto p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          페이지를 찾을 수 없어요
        </h1>

        <p className="text-gray-600 mb-8">
          요청하신 페이지가 존재하지 않거나
          <br />
          이동되었을 수 있습니다.
        </p>

        <div className="space-y-3">
          <Link href="/home">
            <BoxedButton color="orange">홈으로 돌아가기</BoxedButton>
          </Link>
        </div>
      </div>
    </div>
  );
}
