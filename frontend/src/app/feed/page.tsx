"use client";
import styled from "styled-components";
import FeedNavTab from "@/components/feed/feed-nav-tab";
import { currentUser } from "@/data/mock-user-data";

const Wrapper = styled.div`
  display: flex;
  flex-direction: row;
  height: calc(100vh - 100px);
  background-color: white;
`;

export default function Feed() {
  // 임시 데이터 - 실제로는 API에서 받아올 데이터
  const userId = currentUser.id;

  return (
    <Wrapper>
      <FeedNavTab userId={userId} />
    </Wrapper>
  );
}
