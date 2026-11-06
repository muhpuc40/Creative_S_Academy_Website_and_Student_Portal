import { LinkButton } from "@/components/ui/Button";
import { SearchIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";

/** Shown when a category or a search has no courses. */
export function NoCourses({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-16 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-soft text-brand">
        <SearchIcon className="size-6" />
      </span>
      <p className="mt-4 max-w-md text-muted">{message}</p>
      <LinkButton href={routes.courses} variant="outline" className="mt-6">
        See all courses
      </LinkButton>
    </div>
  );
}
