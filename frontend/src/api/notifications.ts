import { apiClient } from "@/utils/api";
import { getUserId } from "@/stores/userStore";

const loginUserId = getUserId() as string;

// 알림 목록 조회
export const getNotification = async () => {
  try {
    const { getUserId } = await import("@/stores/userStore"); // Dynamic import
    const loginUserId = getUserId() as string;
    const response = await apiClient.get(
      `/api/notification?userId=${loginUserId}`
    );
    return response;
  } catch (error) {
    throw error;
  }
};

// 읽음 처리
export const readNotification = async (notificationId: number) => {
  try {
    const response = await apiClient.patch(
      `/api/notification`,
      {
        notificationId: notificationId,
        userId: loginUserId,
      }
    );
    return response;
  } catch (error) {
    throw error;
  }
};

// 알림 삭제
export const deleteNotification = async (notificationId: number) => {
  try {
    const response = await apiClient.delete(
      `/api/notification/${notificationId}`
    );
    return response;
  } catch (error) {
    throw error;
  }
};
