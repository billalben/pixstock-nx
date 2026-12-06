import type { Metadata } from "next";
import AppBar from "@/components/layout/AppBar";
import { PageHeading } from "@/components/layout/Page";
import EmptyState from "@/components/ui/EmptyState";
import CollectionMediaGrid from "@/features/collections/components/CollectionMediaGrid";
import { DetailMain } from "@/features/media/components/DetailLayout";
import ErrorState from "@/components/ui/ErrorState";
import { loadOrNotFound } from "@/lib/load";
import { getCollectionMedia } from "@/lib/pexels";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ title?: string }>;
}

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const { title } = await searchParams;
  return {
    title: title || "Collection",
    description: `Browse media in the ${title || "collection"}.`,
  };
}

export default async function CollectionDetailPage({
  params,
  searchParams,
}: Props) {
  const { id } = await params;
  const title = (await searchParams).title || "Collection";

  const result = await loadOrNotFound(() =>
    getCollectionMedia(id, { perPage: 60 }),
  );

  return (
    <>
      <AppBar title={title} />
      <DetailMain>
        {!result.ok ? (
          <ErrorState error={result.error} />
        ) : (
          <>
            <PageHeading>{title}</PageHeading>
            {result.data.media?.length ? (
              <CollectionMediaGrid media={result.data.media} />
            ) : (
              <EmptyState>No media in this collection</EmptyState>
            )}
          </>
        )}
      </DetailMain>
    </>
  );
}
