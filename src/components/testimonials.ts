export interface Testimonial {
  title: string;
  message: string;
  author: string;
  role: string;
  image: string;
}

export function createTestimonialCard(
  { title, message, author, role, image }: Testimonial
): string {
  return `
    <article class="bg-white text-slate-900 rounded-xl p-6 relative">
      <!-- Quote Icon -->
      <div class="absolute top-4 right-4 text-slate-300">
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24">
          <path fill="currentColor"
            d="M4.583 17.321C3.553 16.227 3 15 3 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621c.537-.278 1.24-.375 1.929-.311c1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 0 1-3.5 3.5a3.87 3.87 0 0 1-2.748-1.179
            m10 0C13.553 16.227 13 15 13 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621c.537-.278 1.24-.375 1.929-.311c1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 0 1-3.5 3.5a3.87 3.87 0 0 1-2.748-1.179"
          />
        </svg>
      </div>

      <h3 class="font-semibold mb-2">${title}</h3>

      <p class="text-sm text-slate-600 mb-6">
        “${message}”
      </p>

      <div class="flex items-center gap-3">
        <img
          src="${image}"
          alt="${author}"
          class="w-10 h-10 rounded-full object-cover"
        />
        <div>
          <p class="text-sm font-medium">${author}</p>
          <p class="text-xs text-slate-500">${role}</p>
        </div>
      </div>
    </article>
  `;
}
