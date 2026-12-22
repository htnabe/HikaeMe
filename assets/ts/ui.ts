const desktopNavigation = document.getElementById("desktop-navigation");
const mobileNavigation = document.getElementById("mobile-navigation");
const navigationLinks = document.getElementById("navigation-links");
const drawer = document.querySelector<HTMLDialogElement>("#navigation-drawer");
const search = document.querySelector<HTMLDialogElement>("#globalSearchModal");
const drawerTrigger = document.querySelector<HTMLButtonElement>(
  '[data-open-dialog="navigation-drawer"]'
);
const languageSwitcher = document.querySelector<HTMLDetailsElement>("[data-language-switcher]");
let searchReturnFocus: HTMLElement | null = null;

const closeDrawer = () => {
  drawer?.close();
  if (desktopNavigation && navigationLinks) desktopNavigation.append(navigationLinks);
  if (languageSwitcher) languageSwitcher.open = false;
};

drawerTrigger?.addEventListener("click", () => {
  if (!drawer || !mobileNavigation || !navigationLinks) return;
  mobileNavigation.append(navigationLinks);
  drawer.showModal();
});

drawer?.addEventListener("close", () => {
  if (!drawer.open) closeDrawer();
});
// Keep this query in sync with Tailwind's lg breakpoint.
window.matchMedia("(min-width: 62rem)").addEventListener("change", (event) => {
  if (event.matches && drawer?.open) {
    closeDrawer();
    navigationLinks?.querySelector<HTMLElement>("a, button, summary")?.focus();
  }
});

const searchTrigger = navigationLinks?.querySelector<HTMLButtonElement>(
  '[data-open-dialog="globalSearchModal"]'
);
searchTrigger?.addEventListener("click", () => {
  if (!search) return;
  searchReturnFocus = drawer?.open ? drawerTrigger : searchTrigger;
  if (drawer?.open) closeDrawer();
  search.showModal();
  search.querySelector<HTMLInputElement>("input")?.focus();
});

search?.addEventListener("close", () => {
  [searchReturnFocus, searchTrigger, drawerTrigger]
    .find((trigger) => trigger?.getClientRects().length)
    ?.focus();
  searchReturnFocus = null;
});

for (const dialog of [drawer, search]) {
  dialog?.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (
      event.clientX < left ||
      event.clientX > right ||
      event.clientY < top ||
      event.clientY > bottom
    ) {
      dialog.close();
    }
  });
}

document.addEventListener("click", (event) => {
  if (
    languageSwitcher?.open &&
    event.target instanceof Node &&
    !languageSwitcher.contains(event.target)
  ) {
    languageSwitcher.open = false;
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && languageSwitcher?.open && !search?.open) {
    event.preventDefault();
    languageSwitcher.open = false;
    languageSwitcher.querySelector("summary")?.focus();
  }
});

const tooltip = document.querySelector<HTMLElement>("#skill-purpose-tooltip");
if (tooltip) {
  let active: HTMLElement | null = null;
  const hide = () => {
    if (active) tooltip.hidePopover();
    active = null;
  };
  const show = (bar: HTMLElement) => {
    const purpose = bar.dataset.skillPurpose;
    if (!purpose) return;
    tooltip.textContent = purpose;
    if (!active) tooltip.showPopover();
    active = bar;

    const anchor = bar.getBoundingClientRect();
    const { width, height } = tooltip.getBoundingClientRect();
    tooltip.style.left = `${Math.max(8, Math.min(anchor.left, innerWidth - width - 8))}px`;
    tooltip.style.top = `${anchor.top >= height + 8 ? anchor.top - height - 6 : anchor.bottom + 6}px`;
  };

  document.querySelectorAll<HTMLElement>("[data-skill-purpose]").forEach((bar) => {
    bar.addEventListener("pointerenter", () => show(bar));
    bar.addEventListener("pointerleave", () => {
      if (active === bar && document.activeElement !== bar) hide();
    });
    bar.addEventListener("focus", () => show(bar));
    bar.addEventListener("blur", () => {
      if (active === bar) hide();
    });
  });
  window.addEventListener("scroll", hide, { capture: true, passive: true });
  window.addEventListener("resize", hide);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") hide();
  });
}
