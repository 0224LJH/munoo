"use client";

import Link from "next/link";

export default function ProgramsPage() {
  const programs = [
    {
      id: 1,
      title: "서울 뮤지컬 페스티벌",
      description: "서울에서 열리는 대규모 뮤지컬 페스티벌",
      hall: "세종문화회관",
    },
    {
      id: 2,
      title: "부산 록 페스티벌",
      description: "부산 해운대에서 열리는 락 페스티벌",
      hall: "부산 해운대 해수욕장",
    },
    {
      id: 3,
      title: "제주 올레길 걷기",
      description: "제주 올레길을 따라 걷는 대회",
      hall: "제주 올레길",
    },
  ];

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">프로그램 목록</h1>
      <div className="grid gap-4">
        {programs.map((program) => (
          <Link
            key={program.id}
            href={`/programs/${program.id}`}
            className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <h2 className="text-xl font-semibold mb-2">{program.title}</h2>
            <p className="text-gray-600">{program.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
