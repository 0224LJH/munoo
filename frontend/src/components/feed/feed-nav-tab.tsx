import React, { useState } from "react";
import { subscribes } from "@/data/mock-user-data";
import FeedContent from "./feed-content";
import ChannelList from "../organisms/channel-list";
import styled from "styled-components";
import Loading from "@/app/feed/loading";
import { CloseIcon, ShowAllIcon } from "../icons/icons";
import IconButton from "../atoms/icon-button";

const ChannelListWrapper = styled.div<{ isExpanded: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  min-width: ${(props) => (props.isExpanded ? "256px" : "144px")};
  background-color: white;
  transition: min-width 0.3s ease;
`;

const ExpandedSidebar = styled.div<{ isOpen: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  z-index: 40;
  width: 256px;
  height: 100vh;
  padding: 1rem;
  overflow-y: auto;
  background-color: white;
  border-right: 1px solid #e5e7eb;
  transition: transform 0.3s ease;
  transform: ${(props) =>
    props.isOpen ? "translateX(0)" : "translateX(-100%)"};

  @media (prefers-color-scheme: dark) {
    background-color: #1f2937;
    border-right-color: #374151;
  }
`;

const Overlay = styled.div<{ isOpen: boolean }>`
  position: fixed;
  top: 0;
  left: 0;
  z-index: 30;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
  opacity: ${(props) => (props.isOpen ? 1 : 0)};
  visibility: ${(props) => (props.isOpen ? "visible" : "hidden")};
  transition: opacity 0.3s ease, visibility 0.3s ease;
`;

const FeedNavTab: React.FC<{
  userId: number;
}> = ({ userId }) => {
  const [selectedProgramId, setSelectedProgramId] = useState<
    number | undefined
  >();
  const userSubscribes = subscribes.filter(
    (subscribe) => subscribe.userId === userId
  );
  const initialProgramId = subscribes.find(
    (subscribe) => subscribe.userId === userId
  )?.programId;

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // 초기 선택된 프로그램 설정
  React.useEffect(() => {
    if (initialProgramId && !selectedProgramId) {
      setSelectedProgramId(initialProgramId);
    }
  }, [initialProgramId, selectedProgramId]);

  const handleProgramSelect = (programId: number) => {
    setSelectedProgramId(programId);
  };

  const handleShowAllClick = () => {
    setIsSidebarOpen(true);
  };

  const handleCloseSidebar = () => {
    setIsSidebarOpen(false);
  };

  const handleOverlayClick = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="flex bg-gray-50 dark:bg-gray-900">
      {/* Navigation Rail - Tailwind CSS 예시와 유사한 구조 */}
      <ChannelListWrapper
        isExpanded={isSidebarOpen}
        className="dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 p-4"
      >
        <ChannelList
          subscribes={userSubscribes}
          direction="vertical"
          selectedProgramId={selectedProgramId}
          onProgramSelect={handleProgramSelect}
        />
        {/* Edit Button */}
        <div className="mt-4">
          <IconButton
            icon={<ShowAllIcon />}
            size="sm"
            color="none"
            onClick={handleShowAllClick}
          />
        </div>
      </ChannelListWrapper>

      {/* Expanded Sidebar */}
      <ExpandedSidebar isOpen={isSidebarOpen}>
        <div className="flex justify-between items-center">
          <h5 className="text-base font-semibold text-gray-500 uppercase dark:text-gray-400 mb-4">
            채널 관리
          </h5>
          <IconButton
            icon={<CloseIcon />}
            size="lg"
            color="none"
            onClick={handleCloseSidebar}
          />
        </div>

        <div className="py-4 overflow-y-auto">
          <ChannelList
            subscribes={userSubscribes}
            direction="vertical"
            selectedProgramId={selectedProgramId}
            onProgramSelect={(programId) => {
              handleProgramSelect(programId);
              setIsSidebarOpen(false);
            }}
          />
        </div>
      </ExpandedSidebar>

      {/* Overlay */}
      <Overlay isOpen={isSidebarOpen} onClick={handleOverlayClick} />

      {/* Main Content Area - Tailwind CSS 예시와 유사한 구조 */}
      <div className="flex flex-8 p-6 bg-gray-50 dark:bg-gray-800 rounded-lg">
        {selectedProgramId ? (
          <FeedContent
            programId={selectedProgramId}
            userId={userId}
            userSubscribes={userSubscribes}
            onProgramSelect={handleProgramSelect}
          />
        ) : (
          <Loading />
        )}
      </div>
    </div>
  );
};

export default FeedNavTab;
