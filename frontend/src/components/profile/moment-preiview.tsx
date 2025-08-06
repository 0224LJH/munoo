import { IMoment } from "../organisms/moment-list";
import BodyText from "../atoms/body-text";

interface MomentPreviewProps {
  moment: IMoment;
  direction?: "horizontal" | "vertical";
}

export default function MomentPreview({
  moment,
  direction = "horizontal",
}: MomentPreviewProps) {
  const isVertical = direction === "vertical";

  return (
    <div
      className={`bg-white border border-dark rounded-lg p-3 w-full min-h-24 relative ${
        isVertical ? "w-full" : "min-w-[300px]"
      }`}
    >

      {/* 제목 */}
      <BodyText weight="bold" className="mb-2 truncate">
        {moment.title}
      </BodyText>

      {/* 하단 정보 */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>{moment.updatedAt.toLocaleDateString()}</span>
      </div>
    </div>
  );
}
