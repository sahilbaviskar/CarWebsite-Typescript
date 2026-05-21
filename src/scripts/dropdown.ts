document.addEventListener("DOMContentLoaded", () => {
  /* ---------- TYPES ---------- */
  type CarData = Record<string, string[]>;

  /* ---------- DATA ---------- */
  const carData: CarData = {
    Audi: ["Q7", "A6", "A4", "Q5"],
    BMW: ["X5", "X3", "3 Series", "5 Series"],
    Mercedes: ["GLC", "E-Class", "C-Class"],
    Toyota: ["Fortuner", "Corolla", "Camry"],
  };

  /* ---------- DOM ---------- */
  const makeBtn = document.getElementById("makeBtn") as HTMLButtonElement | null;
  const modelBtn = document.getElementById("modelBtn") as HTMLButtonElement | null;
  const makeList = document.getElementById("makeList") as HTMLElement | null;
  const modelList = document.getElementById("modelList") as HTMLElement | null;
  const selectedMake = document.getElementById("selectedMake") as HTMLElement | null;
  const selectedModel = document.getElementById("selectedModel") as HTMLElement | null;

  // ❗ Guard clause
  if (
    !makeBtn ||
    !modelBtn ||
    !makeList ||
    !modelList ||
    !selectedMake ||
    !selectedModel
  ) {
    console.warn("Dropdown elements not found");
    return;
  }

  let currentMake: string = selectedMake.textContent?.trim() || "";

  /* ---------- RENDER ---------- */
  const renderMakes = (): void => {
    makeList.innerHTML = Object.keys(carData)
      .map(
        (make) => `
          <li>
            <button
              type="button"
              class="w-full text-left px-4 py-2 text-sm hover:bg-blue-50"
              data-make="${make}"
            >
              ${make}
            </button>
          </li>
        `,
      )
      .join("");
  };

  const renderModels = (make: string): void => {
    modelList.innerHTML = (carData[make] || [])
      .map(
        (model) => `
          <li>
            <button
              type="button"
              class="w-full text-left px-4 py-2 text-sm hover:bg-blue-50"
              data-model="${model}"
            >
              ${model}
            </button>
          </li>
        `,
      )
      .join("");
  };

  /* ---------- EVENTS ---------- */
  makeBtn.addEventListener("click", () => {
    renderMakes();
    makeList.classList.toggle("hidden");
    modelList.classList.add("hidden");
  });

  makeList.addEventListener("click", (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    const make = target.dataset.make;
    if (!make || !carData[make]) return;

    currentMake = make;
    selectedMake.textContent = make;
    selectedModel.textContent = carData[make][0] ?? "";

    makeList.classList.add("hidden");
    renderModels(make);
  });

  modelBtn.addEventListener("click", () => {
    if (!currentMake) return;
    renderModels(currentMake);
    modelList.classList.toggle("hidden");
    makeList.classList.add("hidden");
  });

  modelList.addEventListener("click", (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    const model = target.dataset.model;
    if (!model) return;

    selectedModel.textContent = model;
    modelList.classList.add("hidden");
  });

  /* ---------- INIT ---------- */
  if (currentMake) {
    renderModels(currentMake);
  }
});
