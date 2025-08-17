import React from "react";
import { useToast } from "@/utils/toast";

const ToastExample: React.FC = () => {
  const { success, warning, error } = useToast();

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-bold">Toast 예시</h2>
      <div className="space-x-2">
        <button
          onClick={() => success("성공적으로 처리되었습니다!")}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
        >
          성공 Toast
        </button>
        <button
          onClick={() => warning("경고 메시지입니다.")}
          className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
        >
          경고 Toast
        </button>
        <button
          onClick={() => error("오류가 발생했습니다.")}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          오류 Toast
        </button>
      </div>
    </div>
  );
};

export default ToastExample;
