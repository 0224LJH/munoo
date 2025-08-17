export interface IProgramTicket {
  id: number;
  programId: number;
  ownerId: number;
  title: string;
  content: string;
  user: { userId: number; userName: string };
  likeCount?: number;
  commentCount?: number;
  viewCount?: number;
  createdAt: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

export default function ProgramTicket({ ticket }: { ticket: IProgramTicket }) {
  return (
    <div>
      <h1>{ticket.title}</h1>
      <p>{ticket.content}</p>
      <p>{ticket.ownerId}</p>
    </div>
  );
}
