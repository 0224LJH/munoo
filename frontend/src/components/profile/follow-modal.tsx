import Modal from "../organisms/modal";
import { useFollowerStore } from "@/stores/modalStore";
import UserList from "../organisms/user-list";
import { SummaryUserInfo } from "@/types";
import { useEffect, useState } from "react";
import { getFollowees } from "@/api/users";
import { useSearchParams } from "next/navigation";

export default function FollowModal() {
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId");

  const { isOpen, selectedItem, close } = useFollowerStore();
  const [followers, setFollowers] = useState<SummaryUserInfo[]>([]);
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


  const fetchFollowers = async () => {
    const data = await getFollowees(userId as string);
    setFollowers(data || []);
  };

  useEffect(() => {
    fetchFollowers();
  }, [userId, isOpen]);

  // userId가 변경되면 모달 닫기
  useEffect(() => {
    if (userId) {
      close();
    }
  }, [userId, close]);

  // 모바일에서는 모달을 표시하지 않음
  if (isMobile) return null;

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={close}
        title="팔로잉 목록"
        className=""
      >
        <div>
          {followers.length > 0 ? (
            <UserList users={followers as SummaryUserInfo[]} />
          ) : (
            <div className="text-center text-gray-500">팔로잉 하고 있는 유저가 없습니다</div>
          )}
        </div>
      </Modal>
    </>
  );
}
