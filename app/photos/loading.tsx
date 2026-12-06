import Page from "@/components/layout/Page";
import GallerySkeleton from "@/components/ui/GallerySkeleton";

export default function Loading() {
  return (
    <Page title="Photos">
      <GallerySkeleton />
    </Page>
  );
}
