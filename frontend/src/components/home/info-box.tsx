import SectionTitle from "../atoms/section-title";
import Image from "next/image";
import Link from "next/link";

const InfoBox = () => {
  return (
    <div className="w-full mx-auto max-w-7xl space-y-6">
      {/* 배너 */}
      <div className="relative w-full flex justify-center items-center overflow-hidden rounded-2xl">
        {/* 왼쪽 이미지 */}
        {/* <div className="flex-shrink-0">
          <Image
            src="/banner.png"
            alt="Munoo 메인 배너 왼쪽"
            width={400} // 원본 비율 유지
            height={200}
            className="object-contain"
          />
        </div> */}

        {/* 가운데 이미지 */}
        <div className="flex-shrink-0">
          <Image
            src="/banner.png"
            alt="Munoo 메인 배너 중앙"
            width={800}
            height={400}
            className="object-contain"
          />
        </div>

        {/* 오른쪽 이미지 */}
        {/* <div className="flex-shrink-0">
          <Image
            src="/banner.png"
            alt="Munoo 메인 배너 오른쪽"
            width={400}
            height={200}
            className="object-contain"
          />
        </div> */}
      </div>

      {/* 소개 + 기능 */}
      <div className="px-5 sm:px-8 md:px-10 lg:px-12">
        <p className="text-gray-600 text-sm sm:text-base mb-1">
          안녕하세요, <b>무누(Munoo)</b>입니다
        </p>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
          공연·페스티벌 경험을 더 즐겁게!
          <br className="hidden sm:block" />
          당신의 <span className="text-amber-500">문화 친구</span>, 무누
        </h1>
        <p className="text-gray-700 text-sm sm:text-base mt-3 md:mt-4 leading-relaxed">
          보고 싶은 공연을 발견하고, 함께 가는 사람들과 소통하고,
          <br className="hidden sm:block" />
          <span className="font-semibold">나만의 티켓</span>으로 추억을 예쁘게
          남겨보세요.
        </p>

        <ul className="mt-4 md:mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-gray-800">
          <li className="flex items-start gap-2 bg-gray-100 rounded-lg px-4 py-3 shadow-sm">
            <span className="text-lg leading-none mt-0.5">🔎</span>
            <div className="text-sm">
              <p className="font-semibold">원하는 공연/페스티벌 찾기</p>
              <p className="text-gray-600">
                인기·맞춤 추천을 훑고 날짜/지역으로 빠르게 검색
              </p>
            </div>
          </li>
          <li className="flex items-start gap-2 bg-gray-100 rounded-lg px-4 py-3 shadow-sm">
            <span className="text-lg leading-none mt-0.5">💬</span>
            <div className="text-sm">
              <p className="font-semibold">자유로운 소통 & 정보 공유</p>
              <p className="text-gray-600">
                같은 공연을 가는 사람들과 후기·꿀팁 실시간 교류
              </p>
            </div>
          </li>
          <li className="flex items-start gap-2 bg-gray-100 rounded-lg px-4 py-3 shadow-sm">
            <span className="text-lg leading-none mt-0.5">🎟️</span>
            <div className="text-sm">
              <p className="font-semibold">나만의 티켓 꾸미기</p>
              <p className="text-gray-600">
                <span className="whitespace-nowrap">마이페이지 &gt; 구독</span>
                에서 내가 구독한 공연으로 추억 저장
              </p>
            </div>
          </li>
        </ul>

        <div className="mt-5 flex flex-wrap gap-3">
          {/* <Link
            href="#popular"
            className="inline-flex items-center px-5 py-2 rounded-lg bg-amber-400 text-black text-sm font-semibold hover:bg-amber-300 transition"
          >
            인기 페스티벌 보기
          </Link>
          <Link
            href="/search"
            className="inline-flex items-center px-5 py-2 rounded-lg bg-gray-800 text-white text-sm font-semibold hover:bg-gray-700 transition"
          >
            공연 찾아보기
          </Link> */}
        </div>
      </div>
    </div>
  );
};

export default InfoBox;
