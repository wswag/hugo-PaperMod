const menu = document.getElementById("menu");
const nav = menu?.closest(".header-nav");
const menuButton = nav?.querySelector(".menu-toggle");

if (menu && menuButton && menu.children.length) {
  initializeMenu(menu, nav, menuButton);
}

function initializeMenu(menu, nav, menuButton) {
  const mobile = window.matchMedia("(max-width: 767px)");
  const toggles = [...menu.querySelectorAll(".submenu-toggle")];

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
    if (mobile.matches) return;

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

  mobile.addEventListener("change", closeMenu);
  window.addEventListener("resize", closeAll);
}
