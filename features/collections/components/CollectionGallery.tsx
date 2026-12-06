"use client";

import CollectionCard from "@/features/collections/components/CollectionCard";
import CollectionGrid from "@/features/collections/components/CollectionGrid";
import { useFeaturedCollections } from "@/features/collections/queries";
import CollectionListSkeleton from "@/features/collections/components/CollectionListSkeleton";
import EmptyState from "@/components/ui/EmptyState";
import PaginatedList from "@/components/ui/PaginatedList";

export default function CollectionGallery() {
  const collections = useFeaturedCollections();

  return (
    <PaginatedList
      query={collections}
      skeleton={<CollectionListSkeleton />}
      empty={<EmptyState>No collections found</EmptyState>}
    >
      {(items) => (
        <CollectionGrid>
          {items.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} />
          ))}
        </CollectionGrid>
      )}
    </PaginatedList>
  );
}
