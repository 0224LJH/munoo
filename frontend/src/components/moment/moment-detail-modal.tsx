import { createModalStore } from "@/stores/modalStore";
import ImageComponent from "../atoms/image";
import Modal from "../organisms/modal";
import { MomentListItem } from "@/types";
import ImageList from "../organisms/image-list";
import BodyText from "../atoms/body-text";

const;

const MomentDetailModal = () => {
  const momentDetailModalStore = createModalStore<MomentListItem>();
  const { isOpen, selectedItem, close } = momentDetailModalStore();

  if (!isOpen || !selectedItem) return null;

  return (
    <Modal isOpen={isOpen} onClose={close} title={selectedItem.title}>
      <div className="flex">
        <ImageList
          images={selectedItem.images}
          alt={selectedItem.title}
          variant="thumbnail"
          className="w-1/2"
        />
        <div className="w-1/2">
          <BodyText size="lg" weight="bold" color="black">
            {selectedItem.title}
          </BodyText>
          <BodyText size="base" color="black">
            {selectedItem.content}
          </BodyText>
        </div>
      </div>
    </Modal>
  );
};

export default MomentDetailModal;
