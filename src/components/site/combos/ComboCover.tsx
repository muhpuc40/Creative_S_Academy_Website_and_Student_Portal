import { PackageIcon } from "@/components/ui/Icons";

/** Stand-in picture for a combo without a thumbnail: the brand gradient with its title. */
export function ComboCover({ title }: { title: string }) {
  return (
    <div className="bg-brand-gradient flex size-full flex-col items-center justify-center gap-3 p-6 text-white">
      <span className="grid size-12 place-items-center rounded-full bg-white/15 ring-1 ring-white/25">
        <PackageIcon className="size-6" />
      </span>
      <span className="line-clamp-2 text-center font-heading text-lg font-semibold">{title}</span>
    </div>
  );
}
