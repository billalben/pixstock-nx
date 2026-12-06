import type { Metadata } from "next";
import Page from "@/components/layout/Page";
import CollectionGallery from "@/features/collections/components/CollectionGallery";

export const metadata: Metadata = {
  title: "Collections",
  description: "Browse featured collections of stock photos and videos.",
};

export default function CollectionsPage() {
  return (
    <Page title="Collections">
      <CollectionGallery />
    </Page>
  );
}
