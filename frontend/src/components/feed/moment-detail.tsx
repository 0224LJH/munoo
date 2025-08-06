import Label from "../atoms/label-text";
import { Moment } from "@/types/common";
import { User } from "@/types/common";
import { users } from "@/data/mock-user-data";
import ImageComponent from "../atoms/image";

export default function MomentDetail({ moment }: { moment: any }) {
  const mockUsers = users;
  const writer = mockUsers.find(
    (user: User) => user.id === moment.ownerId || moment.owner?.id
  );
  return (
    <div className="w-[calc(50%-0.5rem)] max-w-full flex-shrink-0 mb-4">
      <a
        href="#"
        className="w-full block p-4 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-100 dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700 max-h-[1500px] overflow-hidden"
      >
        {moment.images && moment.images.length > 0 ? (
          <div className="flex justify-center mb-3 max-h-[80px] overflow-hidden">
            <ImageComponent
              src={moment.images[0].imgUrl}
              alt={moment.title}
              className="w-full h-full"
              variant="original"
            />
          </div>
        ) : (
          <div className="max-h-[100px] overflow-y-auto">
            <h5 className="mb-2 text-lg font-bold tracking-tight text-gray-900 dark:text-white">
              {moment.title}
            </h5>
            <p className="font-normal text-gray-700 dark:text-gray-400 text-sm">
              {moment.content}
            </p>
          </div>
        )}
      </a>
      <Label
        variant="username"
        value={`${
          Array.isArray(users)
            ? mockUsers.find(
                (user: User) => user.id === moment.ownerId || moment.owner?.id
              )?.username ?? ""
            : ""
        }`}
      />
    </div>
  );
}
