import GallerySkeleton from "@/components/ui/GallerySkeleton";

export default function Loading() {
  return (
    <main className="flex-1 pt-3">
      <div className="container">
        <h1 className="mb-4 text-title-large capitalize md:text-headline-small xl:text-headline-medium">
          Photos
        </h1>
        <GallerySkeleton />
      </div>
    </main>
  );
}
