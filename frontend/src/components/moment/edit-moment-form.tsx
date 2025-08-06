import Input from "../atoms/input";
import { MomentListItem } from "@/types/moment";

export default function EditMomentForm({ moment }: { moment: MomentListItem }) {
  return (
    <div>
      <Input
        type="select"
        placeholder="Category"
        options={[]}
        onChange={() => {}}
      />
      <Input type="text" placeholder="Title" onChange={() => {}} />
      <Input type="textarea" placeholder="Content" onChange={() => {}} />
      <Input type="file" placeholder="Images" onChange={() => {}} />
    </div>
  );
}
