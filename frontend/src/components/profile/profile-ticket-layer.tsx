export default function ProfileTicketLayer() {
  return (
    <div className="w-full max-w-sm">
      {/* 티켓 꾸미기 영역과 동일한 스타일의 컨테이너 - 고정 높이 */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 h-[600px] flex flex-col">
        {/* 레이어 제목 */}
        <div className="text-lg font-medium text-gray-800 mb-4 text-center">레이어</div>
        
        {/* 레이어 리스트 - 스크롤 가능 */}
        <div className="flex flex-col gap-3 overflow-y-auto flex-1">
          {/* 레이어 아이템 예시들 */}
          <div className="bg-gray-50 rounded-lg p-3 cursor-pointer hover:bg-gray-100 transition-colors border border-gray-200">
            <div className="text-sm font-medium text-gray-800">배경색</div>
            <div className="text-xs text-gray-500 mt-1">기본 레이어</div>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-3 cursor-pointer hover:bg-gray-100 transition-colors border border-gray-200">
            <div className="text-sm font-medium text-gray-800">스티커 1</div>
            <div className="text-xs text-gray-500 mt-1">데코레이션</div>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-3 cursor-pointer hover:bg-gray-100 transition-colors border border-gray-200">
            <div className="text-sm font-medium text-gray-800">텍스트</div>
            <div className="text-xs text-gray-500 mt-1">사용자 입력</div>
          </div>

          {/* 추가 아이템들 (스크롤 테스트용) */}
          <div className="bg-gray-50 rounded-lg p-3 cursor-pointer hover:bg-gray-100 transition-colors border border-gray-200">
            <div className="text-sm font-medium text-gray-800">스티커 2</div>
            <div className="text-xs text-gray-500 mt-1">데코레이션</div>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-3 cursor-pointer hover:bg-gray-100 transition-colors border border-gray-200">
            <div className="text-sm font-medium text-gray-800">스티커 3</div>
            <div className="text-xs text-gray-500 mt-1">데코레이션</div>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-3 cursor-pointer hover:bg-gray-100 transition-colors border border-gray-200">
            <div className="text-sm font-medium text-gray-800">텍스트 2</div>
            <div className="text-xs text-gray-500 mt-1">사용자 입력</div>
          </div>
        </div>
      </div>
    </div>
  );
}