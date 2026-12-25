const menu = document.getElementById("menu");
const nav = menu?.closest(".header-nav");
const menuButton = nav?.querySelector(".menu-toggle");

if (menu && menuButton && menu.children.length) {
  initializeMenu(menu, nav, menuButton);
}

function initializeMenu(menu, nav, menuButton) {
  const toggles = [...menu.querySelectorAll(".submenu-toggle")];
  const logo = nav.querySelector(".logo");

  function submenu(button) {
    return document.getElementById(button.getAttribute("aria-controls"));
  }

  // Closing a submenu also closes all of its descendants.
  function closeBranch(button) {
    const list = submenu(button);

    for (const child of list.querySelectorAll('.submenu-toggle[aria-expanded="true"]')) {
      closeBranch(child);
    }

    list.hidden = true;
    button.setAttribute("aria-expanded", "false");
  }

  function closeAll() {
    toggles.forEach(closeBranch);
  }

  function closeMenu() {
    closeAll();
    menu.classList.remove("menu-open");
    menuButton.setAttribute("aria-expanded", "false");
  }

  // Prefer opening beside the parent, but keep the menu inside the viewport.
  function positionSubmenu(list) {
    list.classList.remove("submenu-align-left");
    list.style.transform = "";
    if (getComputedStyle(menuButton).display !== "none") return;

    const margin = 8;
    if (list.getBoundingClientRect().right > document.documentElement.clientWidth - margin) {
      list.classList.add("submenu-align-left");
    }

    const bounds = list.getBoundingClientRect();
    const shift = Math.max(margin - bounds.left, 0) - Math.max(bounds.right - document.documentElement.clientWidth + margin, 0);
    if (shift) list.style.transform = `translateX(${shift}px)`;
  }

  // Keep the server-rendered links available until the controls are ready.
  for (const button of toggles) {
    submenu(button).hidden = true;
    button.hidden = false;

    button.addEventListener("click", () => {
      const opening = button.getAttribute("aria-expanded") !== "true";

      for (const sibling of button.parentElement.parentElement.children) {
        const other = sibling.querySelector(":scope > .submenu-toggle");
        if (other && other !== button) closeBranch(other);
      }

      if (opening) {
        const list = submenu(button);
        list.hidden = false;
        positionSubmenu(list);
        button.setAttribute("aria-expanded", "true");
      } else {
        closeBranch(button);
      }
    });
  }

  menuButton.hidden = false;
  nav.classList.add("menu-ready");

  // Measure an uncollapsed copy so that the open menu never affects the
  // threshold. The copy has no IDs and cannot be reached by assistive tech.
  function updateLayout() {
    if (!logo) return;
    const sample = nav.cloneNode(false);
    sample.className = "header-nav menu-ready menu-measure";
    sample.removeAttribute("id");
    sample.setAttribute("aria-hidden", "true");
    sample.inert = true;
    sample.append(logo.cloneNode(true), menu.cloneNode(true));
    sample.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
    nav.parentElement.append(sample);

    const styles = getComputedStyle(nav);
    const available = nav.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
    const gap = parseFloat(styles.columnGap) || 0;
    const required = sample.querySelector(".logo").getBoundingClientRect().width
      + sample.querySelector(".menu").getBoundingClientRect().width + gap;
    sample.remove();

    const collapsed = nav.classList.contains("menu-collapsed");
    // Require a little spare room before expanding to avoid boundary flicker.
    const shouldCollapse = required + (collapsed ? 16 : 0) > available;
    if (collapsed === shouldCollapse) return;

    const focusWasInMenu = menu.contains(document.activeElement);
    const focusWasOnButton = document.activeElement === menuButton;
    closeMenu();
    nav.classList.toggle("menu-collapsed", shouldCollapse);
    if (shouldCollapse && focusWasInMenu) menuButton.focus();
    if (!shouldCollapse && focusWasOnButton) menu.querySelector("a, button:not([hidden])")?.focus();
  }

  let layoutFrame;
  function scheduleLayout() {
    cancelAnimationFrame(layoutFrame);
    layoutFrame = requestAnimationFrame(updateLayout);
  }

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(scheduleLayout);
    observer.observe(nav);
    if (logo) observer.observe(logo);
  }
  new MutationObserver(scheduleLayout).observe(menu, { childList: true, characterData: true, subtree: true });
  nav.addEventListener("load", scheduleLayout, true);
  document.fonts?.ready.then(scheduleLayout);
  window.addEventListener("resize", scheduleLayout);
  updateLayout();

  menuButton.addEventListener("click", () => {
    const open = menu.classList.toggle("menu-open");
    menuButton.setAttribute("aria-expanded", String(open));
    if (!open) closeAll();
  });

  // Escape closes the deepest open submenu before closing the mobile menu.
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;

    const open = toggles.filter((button) => button.getAttribute("aria-expanded") === "true").at(-1);
    if (open) {
      closeBranch(open);
      open.focus();
    } else if (menu.classList.contains("menu-open")) {
      closeMenu();
      menuButton.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (!nav.contains(event.target)) {
      closeMenu();
    } else if (!event.target.closest(".submenu-toggle") && !event.target.closest(".section-submenu")) {
      closeAll();
    }
  });

  nav.addEventListener("focusout", (event) => {
    if (!nav.contains(event.relatedTarget)) closeMenu();
  });

  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });

}
