'use client'

import Modal from './modal'
import { useProgramDetailStore } from '@/stores/modalStore';
import ImageComponent from '@/components/atoms/image'
import MarqueeText from '../atoms/marquee-text';

export default function ProgramDetailModal() {
  const { isOpen, selectedItem, close } = useProgramDetailStore();


  if (!isOpen || !selectedItem) return null;

  return (
    <Modal isOpen={isOpen} onClose={close} title={<MarqueeText text={selectedItem.name} />}>
      <div className="flex flex-col items-center">
        <ImageComponent
          src={selectedItem.thumbnailUrl}
          alt={selectedItem.name}
          variant="thumbnail"
          className="w-full h-auto rounded-md mb-4"
        />
        <div className="w-full">
          <p className="text-gray-700 text-sm mb-2">
            🎭 공연기간: {selectedItem.startDate} ~ {selectedItem.endDate}
          </p>
          <p className="text-gray-700 text-sm mb-2">⏱ 러닝타임: {selectedItem.runtime}분</p>
          <p className="text-gray-700 text-sm mb-2">👶 관람연령: {selectedItem.ageLimit}</p>
          <p className="text-gray-700 text-sm mb-2">🏢 공연장: {selectedItem.hall?.name || '정보 없음'}</p> {/* 기본값 설정 */}
          <p className="text-gray-700 text-sm mb-2">📍 위치: {selectedItem.hall?.address || '정보 없음'}</p> {/* 기본값 설정 */}
        </div>
      </div>
    </Modal>
  );
}


