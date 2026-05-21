export interface BrowseType {
  image: string;
  alt: string;
}

export function createBrowseTypeCard(
  { image, alt }: BrowseType
): string {
  return `
    <div
      class="
        w-full
        h-40 sm:h-40 md:h-44
        rounded-xl
        overflow-hidden
        cursor-pointer
        transition-transform
        hover:scale-[0.97]
      "
    >
      <img
        src="${image}"
        alt="${alt}"
        class="
          w-full
          h-full
          object-cover
        "
        loading="lazy"
      />
    </div>
  `;
}
