import React from "react";
import styled from "styled-components";
import BoxedButton from "./boxed-button";
import LinkButton from "./link-button";

const OverlayContainer = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  background-color: rgba(0, 0, 0, 0.7);
  align-items: center;
  justify-content: center;
  z-index: 50;
  backdrop-filter: blur(4px);
`;

const OverlayContent = styled.div`
  background: white;
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
  max-width: 400px;
  width: 90%;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1),
    0 10px 10px -5px rgba(0, 0, 0, 0.04);
`;

const Title = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
`;

const Description = styled.p`
  color: #6b7280;
  margin-bottom: 1.5rem;
  line-height: 1.5;
`;

const ButtonGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

interface LoginOverlayProps {
  onClose?: () => void;
  message?: string;
}

const LoginOverlay: React.FC<LoginOverlayProps> = ({
  onClose,
  message = "로그인이 필요한 서비스입니다.",
}) => {
  return (
    <OverlayContainer onClick={onClose}>
      <OverlayContent onClick={(e) => e.stopPropagation()}>
        <Title>로그인이 필요합니다</Title>
        <Description>
          {message}
          <br />
          로그인하여 더 많은 기능을 이용해보세요.
        </Description>
        <ButtonGroup>
          <LinkButton
            href="/login"
            variant="filled"
            color="orange"
            size="md"
            buttonLabel="로그인하기"
          />
          <LinkButton
            href="/signup"
            variant="outline"
            color="gray"
            size="md"
            buttonLabel="회원가입하기"
          />
        </ButtonGroup>
      </OverlayContent>
    </OverlayContainer>
  );
};

export default LoginOverlay;
