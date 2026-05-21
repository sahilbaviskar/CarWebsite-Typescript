document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("subscribeForm") as HTMLFormElement | null;
  const emailInput = document.getElementById("email") as HTMLInputElement | null;
  const message = document.getElementById("emailMessage") as HTMLElement | null;

  if (!form || !emailInput || !message) {
    console.warn("Subscribe form elements not found");
    return;
  }

  const emailRegex: RegExp = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  form.addEventListener("submit", (e: SubmitEvent) => {
    e.preventDefault(); // 🔴 critical

    const email: string = emailInput.value.trim();

    message.classList.remove("hidden");

    if (!emailRegex.test(email)) {
      message.textContent =
        "Please enter a valid email address (example@domain.com)";
      message.className = "mt-2 text-xs font-medium text-red-200";
      return;
    }

    message.textContent = "Subscribed successfully! Thank you 🎉";
    message.className = "mt-2 text-xs font-medium text-green-200";

    emailInput.value = "";

    setTimeout(() => {
      message.classList.add("hidden");
    }, 3000);
  });
});
