export interface Car {
  image: string;
  title: string;
  specs: string;
  price: string;
  badge?: string;
  badgeColor?: string;
}

export function createCarCard({
  image,
  badge,
  badgeColor = "blue",
  title,
  specs,
  price,
}: Car): string {
  return `
    <div class="bg-white rounded-xl shadow-sm hover:shadow-lg transition">
      <div class="relative">
        <img
          src="${image}"
          sizes="(max-width: 768px) 100vw, 25vw"
          width="402"
          height="268"
          alt="${title}"
          class="rounded-t-xl w-full h-44 object-cover"
        />

        ${
          badge
            ? `<span class="absolute top-3 left-3 bg-${badgeColor}-600 text-white text-xs px-3 py-1 rounded-full">
                ${badge}
              </span>`
            : ""
        }

        <button class="bookmark-btn absolute top-3 right-3 bg-white rounded-full p-1 shadow transition" data-id="${title}" aria-label="Bookmark">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" class="bookmark-icon text-gray-400 transition">
            <path fill="currentColor"
              d="M5 21V5q0-.825.588-1.412T7 3h10q.825 0 1.413.588T19 5v16l-7-3z"/>
          </svg>
        </button>
      </div>

      <div class="p-4">
        <h3 class="font-semibold">${title}</h3>
        <p class="text-xs text-gray-500 mt-1">${specs}</p>
        <p class="text-lg font-semibold mt-3">${price}</p>
        <a href="#" class="text-sm text-blue-600 mt-2 inline-block">
          View Details ↗
        </a>
      </div>
    </div>
  `;
}
