import { usePatchUserStore } from "@/stores/modalStore";
import Modal from "../organisms/modal";
import PatchUserForm from "./patch-user-form";
import { UserInfo } from "@/types";
import { useState } from "react";
import ChangePasswordForm from "./change-password-form";

export default function PatchUserModal({
  onProfileUpdate,
}: {
  onProfileUpdate?: () => void;
}) {
  const { isOpen, selectedItem, close } = usePatchUserStore();
  const [activeTab, setActiveTab] = useState<"profile" | "password">("profile");

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={close} 
      title="프로필 수정"
      className="w-full max-w-md"
    >
      <div>
        {/* 탭 네비게이션 */}
        <div className="flex rounded-lg p-1 ">
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 cursor-pointer ${
              activeTab === "profile"
                ? "text-orange-500"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            사용자 정보 수정
          </button>
          <button
            onClick={() => setActiveTab("password")}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 cursor-pointer ${
              activeTab === "password"
                ? "text-orange-500"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            비밀번호 변경
          </button>
        </div>

        {/* 탭 콘텐츠 */}
        {activeTab === "profile" ? (
          <PatchUserForm
            user={selectedItem as UserInfo}
            onProfileUpdate={onProfileUpdate}
          />
        ) : (
          <ChangePasswordForm />
        )}
      </div>
    </Modal>
  );
}
