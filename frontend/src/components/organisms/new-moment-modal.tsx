"use client";

import { useNewMomentStore } from "@/stores/modalStore";
import Modal from "./modal";
import NewMomentFormComponent from "../moment/new-moment-form";
import { MomentDto } from "@/types";
import { devLog } from "@/utils/logger";
import { createMoment } from "@/api/moments";
import { useMomentStore } from "@/stores/momentStore";
import { useToast } from "@/utils/toast";
import { getUserId } from "@/stores/userStore";

export default function NewMomentModal() {
  const { isOpen, selectedItem, close } = useNewMomentStore();
  const { addMoment } = useMomentStore();
  const { success, error: showError } = useToast();

  if (!isOpen) return null;

  const handleSubmit = async (moment: MomentDto | null, images: File[]) => {
    if (!moment || !selectedItem?.programId) {
      showError("모먼트 데이터가 올바르지 않습니다.");
      return;
    }

    try {
      const userId = Number(getUserId());
      if (!userId) {
        showError("사용자 ID를 찾을 수 없습니다.");
        return;
      }

      const response = await createMoment({
        data: {
          userId: userId,
          programId: selectedItem.programId,
          title: moment.title,
          content: moment.content,
          momentType: moment.type || "FREE",
        },
        files: images.length > 0 ? images : undefined,
      });

      if (response.success) {
        success("모먼트가 성공적으로 작성되었습니다.");

        // Store에 새 모먼트 추가 (API 응답에서 받은 데이터 사용)
        if (response.data) {
          addMoment(response.data);
        }

        // 부드러운 데이터 업데이트를 위해 이벤트 발생
        window.dispatchEvent(
          new CustomEvent("momentCreated", {
            detail: { programId: selectedItem.programId },
          })
        );

        // 모달 닫기 전에 약간의 지연을 추가하여 이벤트가 처리될 시간을 줍니다
        setTimeout(() => {
          close();
        }, 100);
      } else {
        showError(response.error || "모먼트 작성에 실패했습니다.");
      }
    } catch (error) {
      devLog("새 모먼트 생성 오류:", error);
      showError("모먼트 생성 중 오류가 발생했습니다.");
    }
  };

  const handleCancel = () => {
    close();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      title="새 모먼트 작성"
      className="max-w-5xl max-h-[100vh]"
    >
      <NewMomentFormComponent
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        programId={selectedItem?.programId}
      />
    </Modal>
  );
}
