import { NotFoundView } from "@/components/errors/NotFoundView";

/** notFound() from a store page (unknown product, category or brand): the 404 body inside the store layout. */
export default function StoreNotFound() {
  return <NotFoundView />;
}
