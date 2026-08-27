import * as pdfjsLib from "../vendor/pdfjs/pdf.min.mjs";
import {
  PDFViewer,
  PDFLinkService,
  EventBus,
  PDFFindController,
  LinkTarget,
} from "../vendor/pdfjs/pdf_viewer.mjs";
import { NAV, TOTAL_PAGES } from "./nav-data.js";

pdfjsLib.GlobalWorkerOptions.workerSrc = "vendor/pdfjs/pdf.worker.min.mjs";

const PDF_URL = "assets/report.pdf";
const CMAP_URL = "vendor/pdfjs/cmaps/";
const FONT_URL = "vendor/pdfjs/standard_fonts/";

// Chapter 3 (Impact Tech Across the Global Goals / the 17 SDGs) starts expanded.
const DEFAULT_OPEN_CHAPTERS = new Set(["ch3"]);

function buildBanner() {
  const el = document.createElement("div");
  el.className = "context-banner";
  el.innerHTML = `<p>June 2019 forecast of impact tech. Some predictions haven&rsquo;t kept up.</p>`;
  return el;
}

/* ----------------------------------------------------------------------- */
/* Sidebar navigation                                                      */
/* ----------------------------------------------------------------------- */

const sidebarNav = document.getElementById("sidebarNav");
const navRefs = new Map(); // id -> { li, link, childList }
const openChapters = new Set(DEFAULT_OPEN_CHAPTERS);

function chevronSVG() {
  return `<svg class="chevron" width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M2.5 1.5L7 5L2.5 8.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

function applyOpenState(id) {
  const ref = navRefs.get(id);
  if (!ref || !ref.childList) return;
  const isOpen = openChapters.has(id);
  ref.li.classList.toggle("open", isOpen);
  ref.childList.style.maxHeight = isOpen ? ref.childList.scrollHeight + "px" : "0px";
  if (ref.toggleBtn) ref.toggleBtn.setAttribute("aria-expanded", String(isOpen));
}

function toggleChapter(id) {
  if (openChapters.has(id)) {
    openChapters.delete(id);
  } else {
    openChapters.add(id);
  }
  applyOpenState(id);
}

function renderSidebar(onNavigate) {
  const frag = document.createDocumentFragment();

  for (const item of NAV) {
    const li = document.createElement("li");
    li.className = "nav-item";
    li.dataset.id = item.id;

    const row = document.createElement("div");
    row.className = "nav-row";

    const link = document.createElement("button");
    link.type = "button";
    link.className = "nav-link";
    link.textContent = item.label;
    link.addEventListener("click", () => onNavigate(item));
    row.appendChild(link);

    let childList = null;
    let toggleBtn = null;

    if (item.children && item.children.length) {
      toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "nav-toggle";
      toggleBtn.setAttribute("aria-label", `Toggle ${item.label} subchapters`);
      toggleBtn.setAttribute("aria-expanded", String(openChapters.has(item.id)));
      toggleBtn.innerHTML = chevronSVG();
      toggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleChapter(item.id);
      });
      row.appendChild(toggleBtn);

      childList = document.createElement("ul");
      childList.className = "nav-children";
      for (const child of item.children) {
        const cli = document.createElement("li");
        cli.className = "nav-subitem";
        cli.dataset.id = child.id;
        const clink = document.createElement("button");
        clink.type = "button";
        clink.className = "nav-sublink";
        clink.textContent = child.label;
        clink.addEventListener("click", () => onNavigate(child));
        cli.appendChild(clink);
        childList.appendChild(cli);
        navRefs.set(child.id, { li: cli, link: clink });
      }
      li.appendChild(row);
      li.appendChild(childList);
    } else {
      li.appendChild(row);
    }

    navRefs.set(item.id, { li, link, childList, toggleBtn });
    frag.appendChild(li);
  }

  sidebarNav.appendChild(frag);

  // Apply default expand/collapse state once everything is in the DOM
  // (scrollHeight needs real layout to measure correctly).
  for (const id of navRefs.keys()) applyOpenState(id);
}

function setActiveNav({ topId, childId }) {
  for (const [id, ref] of navRefs.entries()) {
    const isTop = NAV.some((n) => n.id === id);
    const current = isTop ? id === topId && !childId : id === childId;
    ref.link.classList.toggle("current", current);
  }
}

function computeActive(pageNumber) {
  let activeTop = null;
  for (const item of NAV) {
    if (item.page <= pageNumber) activeTop = item;
    else break;
  }
  let activeChildId = null;
  if (activeTop && activeTop.children) {
    let child = null;
    for (const c of activeTop.children) {
      if (c.page <= pageNumber) child = c;
      else break;
    }
    activeChildId = child ? child.id : null;
  }
  return { topId: activeTop ? activeTop.id : null, childId: activeChildId };
}

/* ----------------------------------------------------------------------- */
/* Mobile sidebar toggle                                                   */
/* ----------------------------------------------------------------------- */

const sidebar = document.getElementById("sidebar");
const toggleBtn = document.getElementById("mobileNavToggle");
const backdrop = document.getElementById("sidebarBackdrop");

function openMobileNav() {
  document.body.classList.add("sidebar-open");
  toggleBtn.setAttribute("aria-expanded", "true");
  backdrop.hidden = false;
}
function closeMobileNav() {
  document.body.classList.remove("sidebar-open");
  toggleBtn.setAttribute("aria-expanded", "false");
  backdrop.hidden = true;
}
toggleBtn.addEventListener("click", () => {
  document.body.classList.contains("sidebar-open") ? closeMobileNav() : openMobileNav();
});
backdrop.addEventListener("click", closeMobileNav);

/* ----------------------------------------------------------------------- */
/* PDF.js viewer setup                                                     */
/* ----------------------------------------------------------------------- */

const eventBus = new EventBus();
const linkService = new PDFLinkService({ eventBus, externalLinkTarget: LinkTarget.BLANK });
const findController = new PDFFindController({ eventBus, linkService });

const container = document.getElementById("viewerContainer");
const viewerEl = document.getElementById("viewer");

const pdfViewer = new PDFViewer({
  container,
  viewer: viewerEl,
  eventBus,
  linkService,
  findController,
  annotationMode: pdfjsLib.AnnotationMode.ENABLE,
  textLayerMode: 1, // ENABLE
  removePageBorders: true, // fill the box edge-to-edge, no reserved scrollbar gutter
  l10n: undefined,
});
linkService.setViewer(pdfViewer);

function fitPageWidth() {
  if (!pdfViewer.pdfDocument) return;
  pdfViewer.currentScaleValue = "page-width";
}

eventBus.on("pagesinit", () => {
  fitPageWidth();
  // Re-fit once more after layout has fully settled, as a safety net against
  // any timing edge case where the box wasn't at its final width yet.
  requestAnimationFrame(fitPageWidth);

  // Inject the context banner as the very first thing in the scroll flow,
  // above page 1, so it scrolls away naturally with the rest of the document.
  const banner = buildBanner();
  viewerEl.insertBefore(banner, viewerEl.firstChild);

  // pdf.js only dispatches "pagechanging" when the page actually changes, so
  // the sidebar needs an explicit first pass to highlight page 1 on load.
  refreshActiveState();
});

// One more re-fit right after the first page actually finishes rendering.
eventBus.on("pagerendered", function onFirstRendered(evt) {
  if (evt.pageNumber === 1) {
    fitPageWidth();
    eventBus.off("pagerendered", onFirstRendered);
  }
});

function refreshActiveState() {
  const { topId, childId } = computeActive(pdfViewer.currentPageNumber || 1);
  setActiveNav({ topId, childId });
}

eventBus.on("pagechanging", () => {
  refreshActiveState();
});

let resizeTimer = null;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(fitPageWidth, 150);
});

renderSidebar((item) => {
  if (item.page) {
    linkService.goToPage(item.page);
  }
  if (window.matchMedia("(max-width: 900px)").matches) {
    closeMobileNav();
  }
});

const loadingTask = pdfjsLib.getDocument({
  url: PDF_URL,
  cMapUrl: CMAP_URL,
  cMapPacked: true,
  standardFontDataUrl: FONT_URL,
});

loadingTask.promise.then(
  (pdfDocument) => {
    pdfViewer.setDocument(pdfDocument);
    linkService.setDocument(pdfDocument, null);
  },
  (reason) => {
    console.error("Failed to load PDF:", reason);
    viewerEl.innerHTML = `<p class="pdf-error">Sorry — the report could not be loaded. (${reason && reason.message ? reason.message : reason})</p>`;
  }
);
