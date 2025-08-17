import { useEffect, useState } from "react";
import IconButton from "../atoms/icon-button";
import { TicketIcon, SettingIcon } from "../icons/icons";
import { checkFollow, followUser, unfollowUser } from "@/api/users";
import { usePatchUserStore } from "@/stores/modalStore";
import { UserInfo } from "@/types";
import PatchUserModal from "./patch-user-modal";
import { useUserStore } from "@/stores/userStore";
import { useRouter } from "next/navigation";
import BoxedButton from "../atoms/boxed-button";
import NotUpdateOverlay from "../organisms/not-update";

export default function IconButtonGroup({
  user,
  userId,
  onProfileUpdate,
}: {
  user: UserInfo;
  userId: string;
  onProfileUpdate?: () => void;
}) {
  const [isFollowing, setIsFollowing] = useState(false);
  const [showNotUpdateOverlay, setShowNotUpdateOverlay] = useState(false);
  const { open: openPatchUser } = usePatchUserStore();
  const { user: currentUser, hasHydrated } = useUserStore();
  const isOwnProfile = currentUser?.userId === userId;
  const router = useRouter();

  // 팔로잉 여부 확인
  useEffect(() => {
    const fetchFollow = async () => {
      if (!hasHydrated || !userId || isOwnProfile) return;
      const res = await checkFollow(userId as string);
      setIsFollowing(res?.data as boolean);
    };
    fetchFollow();
  }, [userId, hasHydrated, isOwnProfile]);

  // 팔로잉 버튼 클릭 시 팔로잉 처리
  const handleFollow = async () => {
    if (!userId) return;
    try {
      await followUser(userId as string);
      setIsFollowing(true);
      onProfileUpdate?.();
    } catch (error) {
      throw error;
    }
  };

  const handleUnfollow = async () => {
    if (!userId) return;
    try {
      await unfollowUser(userId as string);
      setIsFollowing(false);
      onProfileUpdate?.();
    } catch (error) {
      throw error;
    }
  };

  // 프로필 수정 모달 열기
  const handlePatchUserModal = () => {
    if (!userId) return;
    openPatchUser({
      username: user.userName,
      handle: user.handle,
      introduction: user.introduction,
      profileImageUrl: user.profileImageUrl,
    });
  };

  return (
    <div className="flex gap-2 py-2 relative z-10">
      {!hasHydrated ? null : (
        <>
          {/* 티켓 수정 버튼 - 자신의 프로필에서만 표시 */}
          {/* {isOwnProfile && (
            <IconButton
              icon={<TicketIcon />}
              dimensions={{ width: 24, height: 24 }}
              onClick={() => {
                setShowNotUpdateOverlay(true);
              }}
            />
          )} */}

          {/* 프로필 수정 버튼 - 자신의 프로필에서만 표시 */}
          {isOwnProfile && (
            <IconButton
              icon={<SettingIcon />}
              onClick={handlePatchUserModal}
              dimensions={{ width: 24, height: 24 }}
            />
          )}

          {/* 팔로우/언팔로우 버튼 - 다른 사용자의 프로필에서만 표시 */}
          {!isOwnProfile && (
            <div className="w-[60px] h-[24px] flex items-center justify-center">
              {isFollowing ? (
                <BoxedButton 
                  size="xs" 
                  color="orange" 
                  variant="outline" 
                  onClick={handleUnfollow}
                  className="w-full h-full text-xs px-2 py-0 min-w-0"
                >
                  팔로잉
                </BoxedButton>
              ) : (
                <BoxedButton 
                  size="xs" 
                  color="dark" 
                  variant="outline" 
                  onClick={handleFollow}
                  className="w-full h-full text-xs px-2 py-0 min-w-0 "
                >
                  팔로우
                </BoxedButton>
              )}
            </div>
          )}
          {/* <PatchUserModal onProfileUpdate={onProfileUpdate} /> */}
        </>
      )}
      
      {/* NotUpdateOverlay */}
      {showNotUpdateOverlay && (
        <NotUpdateOverlay onClose={() => setShowNotUpdateOverlay(false)}>
          <div className="w-full h-full" />
        </NotUpdateOverlay>
      )}
    </div>
  );
}
