"use client";
import Link from "next/link";

export default function ProgramsPage() {
  return (
    <div>
      <h1>Programs 페이지</h1>
      <p>프로그램 목록이 여기에 표시됩니다.</p>
      <Link href="/programs/location-map?lat=37.5665&lng=126.978">
        지도 보기
      </Link>
    </div>
  );
}
