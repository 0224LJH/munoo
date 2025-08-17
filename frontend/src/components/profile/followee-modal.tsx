import Modal from "../organisms/modal";
import { useFolloweeStore } from "@/stores/modalStore";
import UserList from "../organisms/user-list";
import { SummaryUserInfo } from "@/types";
import { getFollowees, getFollowers } from "@/api/users";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function FolloweeModal() {
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId");

  const { isOpen, selectedItem, close } = useFolloweeStore();
  const [followees, setFollowees] = useState<SummaryUserInfo[]>([]);
  const [isMobile, setIsMobile] = useState(false);

  // 화면 크기 체크
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);

    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const fetchFollowees = async () => {
      const data = await getFollowers(userId as string);
      setFollowees(data || []);
    };

    fetchFollowees();
  }, [userId, isOpen]);

  // userId가 변경되면 모달 닫기
  useEffect(() => {
    if (userId) {
      close();
    }
  }, [userId, close]);

  // 모바일에서는 모달을 표시하지 않음
  if (!isOpen || isMobile) return null;

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={close}
        title="팔로워 목록"
        className=""
      >
        <div>
          {followees.length > 0 ? (
            <UserList users={followees as SummaryUserInfo[]} />
          ) : (
            <div className="text-center text-gray-500">팔로워가 없습니다</div>
          )}
        </div>
      </Modal>
    </>
  );
}
