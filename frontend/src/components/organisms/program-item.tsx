import React from "react";
import ImageComponent from "../atoms/image";

interface ProgramItemProps {
  name: string;
  description?: string;
  imageUrl?: string;
  variant?: "card" | "list";
  onClick?: () => void;
}

const ProgramItem: React.FC<ProgramItemProps> = ({
  name,
  description,
  imageUrl,
  variant = "card",
  onClick,
}) => {
  const hasImage = !!imageUrl; 
  const isCard = variant === "card";

  return (
    <div
      onClick={onClick}
      className={`cursor-pointer p-4 rounded-lg hover:bg-gray-50 transition
        ${isCard ? "w-[180px] flex-shrink-0" : "w-full flex gap-4 items-start"}
      `}
    >
 {hasImage && (
  <div className={`${isCard ? "w-full flex justify-center" : "w-[100px] flex-shrink-0"}`}>
    <ImageComponent
      src={imageUrl!}
      alt={name}
      variant="thumbnail"
      className={`${isCard ? "w-[120px] h-auto" : "w-full h-auto"} rounded-md`}
    />
  </div>
)}

      <div className={`${isCard ? "mt-2" : "flex flex-col"}`}>
        <h3 className="text-base font-semibold text-gray-800">{name}</h3>
        {description && (
          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{description}</p>
        )}
      </div>
    </div>
  );
};

export default ProgramItem;
