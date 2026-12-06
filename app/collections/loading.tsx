import Page from "@/components/layout/Page";
import CollectionListSkeleton from "@/features/collections/components/CollectionListSkeleton";

export default function Loading() {
  return (
    <Page title="Collections">
      <CollectionListSkeleton />
    </Page>
  );
}
