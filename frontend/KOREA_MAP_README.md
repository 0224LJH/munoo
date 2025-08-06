# 대한민국 지도 컴포넌트

공연 지역 필터링을 위한 인터랙티브한 대한민국 지도 컴포넌트입니다.

## 주요 기능

- **지역별 공연 표시**: 각 지역에 예정된 공연 수를 시각적으로 표시
- **인터랙티브 선택**: 공연이 있는 지역을 클릭하여 필터링
- **시각적 피드백**: 호버, 선택 상태에 따른 색상 변화
- **툴팁 정보**: 지역명과 공연 수 정보 표시

## 컴포넌트 구조

### KoreaMap 컴포넌트

```typescript
interface Region {
  id: string;           // 지역 고유 ID
  name: string;         // 지역명
  path: string;         // SVG 경로
  hasEvents: boolean;   // 공연 예정 여부
  eventCount?: number;  // 예정된 공연 수
}

interface KoreaMapProps {
  regions?: Region[];                    // 지역 데이터
  selectedRegions?: string[];           // 선택된 지역 ID 배열
  onRegionClick?: (regionId: string) => void;  // 지역 클릭 핸들러
  onRegionHover?: (regionId: string | null) => void;  // 호버 핸들러
  className?: string;                   // 추가 CSS 클래스
}
```

## 사용 예시

### 기본 사용법

```tsx
import KoreaMap from '@/components/atoms/korea-map';

const MyComponent = () => {
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);

  const handleRegionClick = (regionId: string) => {
    setSelectedRegions(prev => {
      if (prev.includes(regionId)) {
        return prev.filter(id => id !== regionId);
      } else {
        return [...prev, regionId];
      }
    });
  };

  return (
    <KoreaMap
      selectedRegions={selectedRegions}
      onRegionClick={handleRegionClick}
    />
  );
};
```

### 커스텀 지역 데이터 사용

```tsx
const customRegions = [
  {
    id: 'seoul',
    name: '서울특별시',
    path: 'M 120 60 L 140 60 L 140 80 L 120 80 Z',
    hasEvents: true,
    eventCount: 25
  },
  // ... 더 많은 지역들
];

<KoreaMap
  regions={customRegions}
  selectedRegions={selectedRegions}
  onRegionClick={handleRegionClick}
/>
```

## 색상 시스템

- **빨간색 (#ef4444)**: 선택된 활성 지역
- **연한 빨간색 (#fca5a5)**: 호버된 활성 지역  
- **매우 연한 빨간색 (#fecaca)**: 활성 지역 (공연 예정)
- **회색 (#f3f4f6)**: 비활성 지역 (공연 없음)

## 구현 방법

### 1. SVG 경로 정의

각 지역의 SVG 경로를 정의합니다. 실제 대한민국 지형에 맞는 정확한 경로를 사용하는 것이 좋습니다.

```typescript
const regions = [
  {
    id: 'seoul',
    name: '서울특별시',
    path: 'M 120 60 L 140 60 L 140 80 L 120 80 Z', // 실제 지형에 맞는 경로
    hasEvents: true,
    eventCount: 15
  }
];
```

### 2. 상태 관리

선택된 지역들을 상태로 관리합니다.

```typescript
const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
```

### 3. 이벤트 핸들러

지역 클릭 시 필터링 로직을 구현합니다.

```typescript
const handleRegionClick = (regionId: string) => {
  setSelectedRegions(prev => {
    if (prev.includes(regionId)) {
      // 이미 선택된 지역이면 제거
      return prev.filter(id => id !== regionId);
    } else {
      // 새로운 지역 추가
      return [...prev, regionId];
    }
  });
};
```

### 4. 공연 데이터 필터링

선택된 지역에 따라 공연 목록을 필터링합니다.

```typescript
const filteredEvents = events.filter(event => 
  selectedRegions.length === 0 || selectedRegions.includes(event.region)
);
```

## 스타일링

컴포넌트는 Tailwind CSS 클래스를 사용하며, `className` prop을 통해 추가 스타일을 적용할 수 있습니다.

```tsx
<KoreaMap
  className="border rounded-lg shadow-lg"
  // ... 기타 props
/>
```

## 확장 가능성

- **실제 지형 데이터**: 정확한 대한민국 지형 SVG 경로 사용
- **애니메이션**: 지역 선택/해제 시 부드러운 애니메이션 추가
- **반응형**: 다양한 화면 크기에 대응하는 반응형 디자인
- **접근성**: 키보드 네비게이션 및 스크린 리더 지원
- **다국어**: 지역명 다국어 지원

## 주의사항

1. **SVG 경로**: 실제 사용 시 정확한 대한민국 지형에 맞는 SVG 경로를 사용해야 합니다.
2. **성능**: 많은 지역이 있는 경우 가상화를 고려하세요.
3. **접근성**: 색상만으로 정보를 전달하지 말고, 텍스트나 아이콘도 함께 사용하세요. 