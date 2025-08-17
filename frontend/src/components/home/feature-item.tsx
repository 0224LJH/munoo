interface FeatureItemProps {
  icon: React.ReactNode;
  text: string;
}

const FeatureItem = ({ icon, text }: FeatureItemProps) => (
  <div className="flex items-center gap-2">
    <span className="text-orange-500">{icon}</span>
    <p className="text-sm">{text}</p>
  </div>
);

export default FeatureItem;
