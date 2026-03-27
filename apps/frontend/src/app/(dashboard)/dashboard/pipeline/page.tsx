import { PipelineBoard } from "@/components/pipeline-board";
import { getPipelineBoardData } from "@/lib/server-api";

export default async function PipelinePage() {
  const { stages, users } = await getPipelineBoardData();

  return <PipelineBoard stages={stages} users={users} />;
}
