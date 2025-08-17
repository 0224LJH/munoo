import Label from "../atoms/label-text";
import { MomentDto, ReadMomentResponse } from "@/types/moment";
import ImageComponent from "../atoms/image";
import styled from "styled-components";
import { useMomentDetailStore } from "@/stores/modalStore";
import { useMomentStore } from "@/stores/momentStore";
import { getUserId } from "@/stores/userStore";
import { devLog } from "@/utils/logger";

const MomentItemWrapper = styled.div`
  width: 100%;
  display: block;
  max-width: 100%;
  overflow: hidden;
`;

const ContentText = styled.p`
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export default function MomentItem({ moment }: { moment: ReadMomentResponse }) {
  const { open } = useMomentDetailStore();
  const { fetchMomentDetail } = useMomentStore();

  const handleClick = async () => {
    devLog("MomentItem clicked:", moment);
    devLog(
      "Current device type:",
      window.innerWidth >= 1024 ? "desktop" : "mobile"
    );

    try {
      // ReadMomentResponse를 클릭하면 상세 정보 로드
      const userId = Number(getUserId());
      devLog("Fetching moment detail for:", moment.momentId, "userId:", userId);

      const detailedMoment = await fetchMomentDetail(moment.momentId, userId);
      devLog("Fetched moment detail:", detailedMoment);

      if (detailedMoment) {
        devLog("Opening modal with moment:", detailedMoment);
        open(detailedMoment);

        // 모달이 실제로 열렸는지 확인
        setTimeout(() => {
          const { isOpen } = useMomentDetailStore.getState();
          devLog("Modal state after open:", isOpen);
        }, 100);
      } else {
        devLog("Failed to fetch moment detail");
        alert("모먼트 정보를 불러오는데 실패했습니다.");
      }
    } catch (error) {
      devLog("Error in handleClick:", error);
      alert("오류가 발생했습니다.");
    }
  };

  devLog("MomentItem rendering:", moment);

  return (
    <MomentItemWrapper>
      <div
        className="w-full mb-2 cursor-pointer"
        onClick={handleClick}
        onMouseDown={() => devLog("Mouse down")}
        onMouseUp={() => devLog("Mouse up")}
      >
        <div className="w-full block p-4 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-100 max-h-[1000px] overflow-hidden">
          {moment.imageUrl ? (
            // 이미지가 있으면 이미지만 표시
            <div className="flex justify-center max-h-[1000px] overflow-hidden w-full">
              <ImageComponent
                src={moment.imageUrl}
                variant="momentOriginal"
                className="w-full h-full object-cover max-w-full"
              />
            </div>
          ) : (
            // 이미지가 없으면 제목과 내용만 표시
            <div className="max-h-[1000px] overflow-y-auto">
              <h5 className="mb-2 text-lg font-bold tracking-tight text-gray-900">
                {moment.title}
              </h5>
              <ContentText className="font-normal text-gray-700 text-sm">
                {moment.content}
              </ContentText>
            </div>
          )}
        </div>
        {/* <Label variant="username" value={moment.authorInfo?.userName ?? ""} /> */}
      </div>
    </MomentItemWrapper>
  );
}
