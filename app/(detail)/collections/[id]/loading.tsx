import GallerySkeleton from "@/components/ui/GallerySkeleton";
import { DetailMain } from "@/features/media/components/DetailLayout";

export default function Loading() {
  return (
    <DetailMain>
      <div className="mb-4 h-8 w-64 animate-skeleton rounded bg-surface-container-highest" />
      <GallerySkeleton />
    </DetailMain>
  );
}
