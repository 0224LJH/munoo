import { mockMoments } from "@/data/mock-moments-data";
import MomentDetail from "@/components/feed/moment-detail";

export default function MomentDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const moments = mockMoments;
  const moment = moments.find((m) => m.owner.id === Number(params.id));

  if (!moment) return <div>Not found</div>;

  return <MomentDetail moment={moment} />;
}
