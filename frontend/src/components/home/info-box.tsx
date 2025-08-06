import FeatureItem from "./feature-item";
import SectionTitle from "../atoms/section-title";


const InfoBox = () => {
  return (
    <div className="w-[90%] bg-orange-50 shadow-md rounded-xl p-6 mx-auto space-y-4">

      <div className="flex justify-center gap-3">
        
        <SectionTitle className="text-2xl font-bold text-gray-800">M U N O O</SectionTitle>
      </div>

    <div className="text-center">

    <SectionTitle>[이미지]</SectionTitle>

      <p className="text-gray-600 text-sm ">
        대충 페스티벌 찾고, 기록하고, 자랑하는 그런 페이지
         </p>
         
     </div>
   

    </div>
  );
};

export default InfoBox;
