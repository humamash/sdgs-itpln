import { shouldUseDarkText } from "../server/db/contrast";
import type {
  CampusProfileRecord,
  HeroSlideRecord,
  NewsArticleRecord,
  PartnerRecord,
  PublicCmsState,
  RankingsSectionRecord,
  SdgGoalRecord,
  SdgReportRecord,
  SiteSettingsRecord,
  StatCounterRecord,
} from "../server/db/types";
import { applyLang, getCurrentLang } from "../utils/i18n";

const LIVE_SYNC_KEY = "__itplnPublicLiveSyncInitialized";
const CHANNEL_NAME = "itpln-sdgs-cms";

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function showSyncNotice(message: string): void {
  let banner = document.getElementById("itpln-live-toast");
  if (!banner) {
    banner = el(
      "div",
      "fixed bottom-24 left-6 z-50 max-w-sm rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-[#00274D] shadow-lg transition-opacity duration-200"
    );
    banner.id = "itpln-live-toast";
    banner.setAttribute("role", "status");
    banner.setAttribute("aria-live", "polite");
    document.body.appendChild(banner);
  }
  banner.textContent = message;
  banner.style.opacity = "1";
  window.clearTimeout((banner as any)._hideTimer);
  (banner as any)._hideTimer = window.setTimeout(() => {
    if (banner) banner.style.opacity = "0";
  }, 3500);
}

function setBilingualText(
  id: string,
  textId: string,
  textEn: string
): void {
  const node = document.getElementById(id);
  if (!node) return;
  node.setAttribute("data-lang-id", textId);
  node.setAttribute("data-lang-en", textEn);
  node.textContent = getCurrentLang() === "en" ? textEn : textId;
}

function patchSiteSettings(settings: SiteSettingsRecord): void {
  const heroLogoImg = document.getElementById(
    "hero-logo-img"
  ) as HTMLImageElement | null;
  if (heroLogoImg) {
    heroLogoImg.src =
      settings.heroLogo || "/images/logo-sdgs-center-itpln.png";
  }

  const sdgBannerLogoImg = document.getElementById(
    "sdg-banner-logo-img"
  ) as HTMLImageElement | null;
  if (sdgBannerLogoImg) {
    sdgBannerLogoImg.src =
      settings.heroLogo || "/images/logo-sdgs-center-itpln.png";
  }

  const navLogoImg = document.getElementById(
    "navbar-logo-img"
  ) as HTMLImageElement | null;
  if (navLogoImg) {
    navLogoImg.src = settings.navbarLogo || "/images/logo-sdgs-center-itpln.png";
  }

  const footerLogoImg = document.getElementById(
    "footer-logo-img"
  ) as HTMLImageElement | null;
  if (footerLogoImg) {
    footerLogoImg.src = settings.footerLogo || "/images/logo-sdgs-center-itpln.png";
  }

  const faviconHref = settings.faviconLogo || "/images/logo-sdgs-center-itpln.png";
  const favLink = document.getElementById("site-favicon") as HTMLLinkElement | null;
  if (favLink) {
    const clean = faviconHref.split("?")[0].toLowerCase();
    favLink.type = clean.endsWith(".svg")
      ? "image/svg+xml"
      : clean.endsWith(".png")
        ? "image/png"
        : clean.endsWith(".webp")
          ? "image/webp"
          : clean.endsWith(".jpg") || clean.endsWith(".jpeg")
            ? "image/jpeg"
            : clean.endsWith(".ico")
              ? "image/x-icon"
              : "image/png";
    favLink.href = `${faviconHref}${faviconHref.includes("?") ? "&" : "?"}t=${Date.now()}`;
  }
  const appleIcon = document.getElementById(
    "site-apple-icon"
  ) as HTMLLinkElement | null;
  if (appleIcon) {
    appleIcon.href = faviconHref;
  }

  setBilingualText(
    "nav-institution-name",
    settings.institutionName,
    settings.institutionNameEn
  );
  const brandTitle = document.getElementById("nav-brand-title");
  if (brandTitle) brandTitle.textContent = settings.brandTitle;
  const brandAccent = document.getElementById("nav-brand-accent");
  if (brandAccent) brandAccent.textContent = settings.brandAccent;

  setBilingualText(
    "footer-strip-text",
    settings.footerStrip,
    settings.footerStripEn
  );
  const footerInst = document.getElementById("footer-institution-name");
  if (footerInst) footerInst.textContent = settings.institutionName;
  const footerDesc = document.getElementById("footer-description");
  if (footerDesc) footerDesc.textContent = settings.footerDescription;
  const campusTitle = document.getElementById("footer-campus-title");
  if (campusTitle) campusTitle.textContent = settings.campusTitle;
  setBilingualText(
    "footer-campus-address",
    settings.campusAddress,
    settings.campusAddressEn
  );
  if (settings.secondCampusTitle) {
    setBilingualText(
      "footer-second-campus-title",
      settings.secondCampusTitle,
      settings.secondCampusTitleEn || settings.secondCampusTitle
    );
    setBilingualText(
      "second-campus-title",
      settings.secondCampusTitle,
      settings.secondCampusTitleEn || settings.secondCampusTitle
    );
  }
  if (settings.secondCampusAddress) {
    setBilingualText(
      "footer-second-campus-address",
      settings.secondCampusAddress,
      settings.secondCampusAddressEn || settings.secondCampusAddress
    );
    setBilingualText(
      "second-campus-address",
      settings.secondCampusAddress,
      settings.secondCampusAddressEn || settings.secondCampusAddress
    );
  }

  const emailRow = document.getElementById("footer-email-row");
  const emailLink = document.getElementById(
    "footer-email-link"
  ) as HTMLAnchorElement | null;
  if (emailRow) emailRow.hidden = !settings.email;
  if (emailLink && settings.email) {
    emailLink.href = `mailto:${settings.email}`;
    emailLink.textContent = settings.email;
  }

  const phoneRow = document.getElementById("footer-phone-row");
  const phoneLink = document.getElementById(
    "footer-phone-link"
  ) as HTMLAnchorElement | null;
  const phoneText = document.getElementById("footer-phone-text");
  if (phoneRow) phoneRow.hidden = !settings.phone;
  if (phoneLink && settings.phone) {
    phoneLink.href = `tel:${settings.phone.replace(/[^+\d]/g, "")}`;
    if (phoneText) {
      setBilingualText(
        "footer-phone-text",
        `Telepon: ${settings.phone}`,
        `Phone: ${settings.phone}`
      );
    } else {
      phoneLink.textContent = `Telepon: ${settings.phone}`;
    }
  }

  const faxRow = document.getElementById("footer-fax-row");
  const faxText = document.getElementById("footer-fax-text");
  const faxVal = settings.fax !== undefined ? settings.fax : "(021) 5440343";
  if (faxRow) faxRow.hidden = !faxVal;
  if (faxText && faxVal) {
    faxText.textContent = `Fax: ${faxVal}`;
  }

  const extraWrap = document.getElementById("footer-extra-contacts");
  if (extraWrap) {
    const items = Array.isArray(settings.extraContacts)
      ? settings.extraContacts
      : [];
    extraWrap.replaceChildren();
    extraWrap.hidden = items.length === 0;
    const svgNs = "http://www.w3.org/2000/svg";
    const iconPaths: Record<string, string> = {
      info: "M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm.75 13.5a.75.75 0 01-1.5 0v-4.5a.75.75 0 011.5 0v4.5zm-.75-7.5a.938.938 0 100 1.875.938.938 0 000-1.875z",
      phone: "M1.5 4.5a3 3 0 013-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 01-.694 1.955l-1.293.97c-.135.101-.164.249-.126.352a11.285 11.285 0 006.697 6.697c.103.038.25.009.352-.126l.97-1.293a1.875 1.875 0 011.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.82V19.5a3 3 0 01-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 6.75V4.5z",
      mail: "M1.5 8.67v8.58a3 3 0 003 3h15a3 3 0 003-3V8.67l-8.928 5.493a3 3 0 01-3.144 0L1.5 8.67zm21-1.762V6.75a3 3 0 00-3-3h-15a3 3 0 00-3 3v.158l9.714 5.978a1.5 1.5 0 001.572 0L22.5 6.908z",
      location: "M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z",
      globe: "M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM6.262 6.072a8.25 8.25 0 1010.562-.766 4.5 4.5 0 01-1.318 1.357L14.25 7.5l.165.33a.809.809 0 01-1.086 1.085l-.604-.302a1.125 1.125 0 00-1.298.21l-.132.131c-.439.44-.439 1.152 0 1.591l.296.296c.256.257.622.374.98.314l1.17-.195c.323-.054.654.036.905.245l1.33 1.108c.32.267.46.694.358 1.1a8.7 8.7 0 01-2.288 4.04l-.723.724a1.125 1.125 0 01-1.298.21l-.153-.076a1.125 1.125 0 01-.622-1.006v-1.089c0-.298-.119-.585-.33-.796l-1.347-1.347a1.125 1.125 0 01-.21-1.298L9.75 12l-1.64-1.64a6 6 0 01-1.676-3.257l-.172-1.03z",
      chat: "M4.804 21.644A6.707 6.707 0 006 21.75a6.721 6.721 0 003.583-1.029c.774.182 1.584.279 2.417.279 5.322 0 9.75-3.97 9.75-9 0-5.03-4.428-9-9.75-9s-9.75 3.97-9.75 9c0 2.409 1.025 4.587 2.674 6.192.232.226.277.428.254.543a3.73 3.73 0 01-.814 1.686.75.75 0 00.44 1.223z",
    };
    items.forEach((item) => {
      const li = el("li", "flex items-start gap-3.5");
      const svg = document.createElementNS(svgNs, "svg");
      svg.setAttribute("class", "w-5 h-5 text-[#38BDF8] shrink-0 mt-0.5");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("aria-hidden", "true");
      const isInstagram =
        item.label.trim().toLowerCase().includes("instagram") ||
        (item.href || "").toLowerCase().includes("instagram.com");
      if (isInstagram) {
        svg.setAttribute("fill", "none");
        const rect = document.createElementNS(svgNs, "rect");
        rect.setAttribute("x", "2.75");
        rect.setAttribute("y", "2.75");
        rect.setAttribute("width", "18.5");
        rect.setAttribute("height", "18.5");
        rect.setAttribute("rx", "5.25");
        rect.setAttribute("stroke", "currentColor");
        rect.setAttribute("stroke-width", "2");
        const c1 = document.createElementNS(svgNs, "circle");
        c1.setAttribute("cx", "12");
        c1.setAttribute("cy", "12");
        c1.setAttribute("r", "4");
        c1.setAttribute("stroke", "currentColor");
        c1.setAttribute("stroke-width", "2");
        const c2 = document.createElementNS(svgNs, "circle");
        c2.setAttribute("cx", "17.25");
        c2.setAttribute("cy", "6.75");
        c2.setAttribute("r", "1.25");
        c2.setAttribute("fill", "currentColor");
        svg.append(rect, c1, c2);
      } else {
        svg.setAttribute("fill", "currentColor");
        const p = document.createElementNS(svgNs, "path");
        p.setAttribute("fill-rule", "evenodd");
        p.setAttribute("clip-rule", "evenodd");
        p.setAttribute("d", iconPaths[item.icon] || iconPaths.info);
        svg.appendChild(p);
      }
      li.appendChild(svg);

      const textDisplay =
        item.label && item.value
          ? `${item.label}: ${item.value}`
          : item.value || item.label;
      if (item.href) {
        const a = el(
          "a",
          "text-slate-200 hover:text-[#38BDF8] transition-colors font-medium leading-relaxed break-words",
          textDisplay
        );
        a.href = item.href;
        if (item.href.startsWith("http://") || item.href.startsWith("https://")) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        li.appendChild(a);
      } else {
        li.appendChild(
          el(
            "span",
            "text-slate-200 font-medium leading-relaxed break-words",
            textDisplay
          )
        );
      }
      extraWrap.appendChild(li);
    });
  }

  const accContainer = document.getElementById("footer-accreditations");
  if (accContainer) {
    accContainer.replaceChildren();
    settings.accreditations.forEach((acc, idx) => {
      if (idx > 0) {
        const sep = el("span", "text-slate-500", "|");
        sep.setAttribute("aria-hidden", "true");
        accContainer.appendChild(sep);
      }
      accContainer.appendChild(el("span", undefined, acc));
    });
  }
}

function patchHeroSlides(slides: HeroSlideRecord[]): void {
  const card = document.getElementById("hero-banner-card");
  if (!card || slides.length === 0) return;

  const hero = slides[0];
  const bgImg = document.getElementById("hero-bg-image") as HTMLImageElement | null;
  if (bgImg) {
    bgImg.src = hero.image || "/images/hero-sdgs-earth.jpg";
    bgImg.alt = hero.headline;
  }

  const h1 = card.querySelector<HTMLElement>("h1");
  if (h1) {
    h1.setAttribute("data-lang-id", hero.headline);
    h1.setAttribute("data-lang-en", hero.headlineEn || hero.headline);
    h1.textContent = getCurrentLang() === "en" ? hero.headlineEn || hero.headline : hero.headline;
  }
  const sub = card.querySelector<HTMLElement>("p[data-lang-id]");
  if (sub && hero.subheadline) {
    sub.setAttribute("data-lang-id", hero.subheadline);
    sub.setAttribute("data-lang-en", hero.subheadlineEn || hero.subheadline);
    sub.textContent =
      getCurrentLang() === "en" ? hero.subheadlineEn || hero.subheadline : hero.subheadline;
  }
}

function patchCampusProfile(profile: CampusProfileRecord): void {
  setBilingualText("campus-tag", profile.tag, profile.tagEn);
  setBilingualText("campus-profile-title", profile.title, profile.titleEn);
  setBilingualText("campus-desc", profile.description, profile.descriptionEn);
  setBilingualText(
    "campus-caption-prefix",
    profile.captionPrefix,
    profile.captionPrefixEn
  );
  setBilingualText(
    "campus-caption-text",
    profile.captionText,
    profile.captionTextEn
  );
  setBilingualText("campus-cta-label", profile.ctaLabel, profile.ctaLabelEn);

  const img = document.getElementById(
    "campus-image"
  ) as HTMLImageElement | null;
  if (img) {
    img.src = profile.image;
    img.alt = profile.imageAlt;
  }

  const list = document.getElementById("campus-features-list");
  if (list) {
    list.replaceChildren();
    profile.features.forEach((feat, idx) => {
      const wrap = el("div", "py-5 flex items-start gap-4");
      wrap.setAttribute("data-feature-id", feat.id);
      const numBadge = el(
        "span",
        "text-xs font-black tabular-nums text-[#005580] bg-[#E6F6FC] px-2.5 py-1 rounded-md shrink-0 mt-0.5",
        String(idx + 1).padStart(2, "0")
      );
      const textWrap = el("div");
      const h3 = el(
        "h3",
        "text-base font-bold text-slate-900 leading-snug",
        feat.title
      );
      h3.setAttribute("data-lang-id", feat.title);
      h3.setAttribute("data-lang-en", feat.titleEn);
      const p = el(
        "p",
        "text-sm text-slate-600 mt-1.5 leading-relaxed",
        feat.description
      );
      p.setAttribute("data-lang-id", feat.description);
      p.setAttribute("data-lang-en", feat.descriptionEn);
      textWrap.append(h3, p);
      wrap.append(numBadge, textWrap);
      list.appendChild(wrap);
    });
  }
}

function patchRankings(rankings: RankingsSectionRecord): void {
  setBilingualText("rankings-tag", rankings.tag, rankings.tagEn);
  setBilingualText("rankings-title", rankings.title, rankings.titleEn);
  setBilingualText("rankings-desc", rankings.description, rankings.descriptionEn);

  const sdgEyebrow = document.getElementById("sdg-ranks-eyebrow");
  if (sdgEyebrow) sdgEyebrow.textContent = rankings.sdgSectionEyebrow;
  const sdgTitle = document.getElementById("sdg-ranks-title");
  if (sdgTitle) sdgTitle.textContent = rankings.sdgSectionTitle;
  const sdgDesc = document.getElementById("sdg-ranks-desc");
  if (sdgDesc) sdgDesc.textContent = rankings.sdgSectionDescription;

  const overallGrid = document.getElementById("overall-ranks-grid");
  if (overallGrid) {
    const prevOverall = new Map<string, string>();
    overallGrid.querySelectorAll<HTMLElement>("[data-overall-rank-id]").forEach((card) => {
      const id = card.getAttribute("data-overall-rank-id");
      const val = card.querySelector(".rank-rolling-number")?.textContent;
      if (id && val) prevOverall.set(id, val);
    });
    overallGrid.replaceChildren();
    rankings.overallRanks.forEach((rank) => {
      const useDark = shouldUseDarkText(rank.bgColor);
      const card = el(
        "div",
        "rank-card flex flex-col items-center text-center p-8 bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-shadow"
      );
      card.setAttribute("data-overall-rank-id", rank.id);

      const title = el(
        "span",
        "text-xs sm:text-sm font-extrabold uppercase tracking-widest text-slate-700 mb-6",
        rank.title
      );

      const circle = el(
        "div",
        `rank-circle w-44 h-44 sm:w-52 sm:h-52 rounded-full border-[6px] flex flex-col items-center justify-center ${
          useDark ? "text-[#0F172A]" : "text-white"
        } shadow-lg mx-auto transform transition-transform duration-300 hover:scale-[1.03]`
      );
      circle.style.backgroundColor = rank.bgColor;
      circle.style.borderColor = rank.borderColor;

      const scope = el(
        "span",
        "text-[10px] sm:text-xs font-bold uppercase tracking-widest opacity-85 mb-1",
        rank.scope
      );
      const numRow = el("div", "flex items-baseline leading-none");
      const hash = el(
        "span",
        "text-2xl sm:text-3xl font-black opacity-90",
        "#"
      );
      const num = el(
        "span",
        "rank-rolling-number text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight tabular-nums",
        prevOverall.get(rank.id) || String(rank.targetNumber)
      );
      num.setAttribute("data-target", String(rank.targetNumber));
      numRow.append(hash, num);
      circle.append(scope, numRow);

      const label = el(
        "span",
        "text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#00274D] mt-6 bg-slate-100 px-3.5 py-1.5 rounded-md inline-block",
        rank.label
      );

      card.append(title, circle, label);
      overallGrid.appendChild(card);
    });
  }

  const sdgGrid = document.getElementById("sdg-ranks-grid");
  if (sdgGrid) {
    const prevSdg = new Map<string, string>();
    sdgGrid.querySelectorAll<HTMLElement>("[data-sdg-rank-id]").forEach((card) => {
      const id = card.getAttribute("data-sdg-rank-id");
      const val = card.querySelector(".rank-rolling-number")?.textContent;
      if (id && val) prevSdg.set(id, val);
    });
    sdgGrid.replaceChildren();
    rankings.sdgRanks.forEach((sdg) => {
      const useDark = shouldUseDarkText(sdg.bgColor);
      const card = el(
        "div",
        "rank-card flex items-center gap-5 p-5 sm:p-6 bg-white border border-slate-200 rounded-2xl shadow-xs hover:border-slate-300 hover:shadow-md transition-all"
      );
      card.setAttribute("data-sdg-rank-id", sdg.id);

      const badge = el(
        "div",
        `rank-circle w-24 h-24 sm:w-28 sm:h-28 rounded-2xl flex flex-col items-center justify-center ${
          useDark ? "text-[#0F172A]" : "text-white"
        } shadow-sm shrink-0`
      );
      badge.style.backgroundColor = sdg.bgColor;

      const scope = el(
        "span",
        "text-[10px] font-bold uppercase tracking-wider opacity-90",
        sdg.scope
      );
      const numRow = el("div", "flex items-baseline leading-none mt-0.5");
      const hash = el(
        "span",
        "text-lg font-black opacity-90",
        "#"
      );
      const num = el(
        "span",
        "rank-rolling-number text-3xl sm:text-4xl font-black tracking-tight tabular-nums",
        prevSdg.get(sdg.id) || String(sdg.targetNumber)
      );
      num.setAttribute("data-target", String(sdg.targetNumber));
      numRow.append(hash, num);
      const subtext = el(
        "span",
        "text-[10px] font-bold opacity-90 mt-1",
        sdg.subtext
      );
      badge.append(scope, numRow, subtext);

      const right = el("div", "min-w-0 flex-1 space-y-2");
      right.appendChild(
        el(
          "span",
          "text-[11px] font-extrabold uppercase tracking-wider text-slate-600 block",
          sdg.title
        )
      );
      right.appendChild(
        el(
          "p",
          "text-sm sm:text-base font-bold text-slate-900 leading-snug",
          sdg.label
        )
      );
      const link = el(
        "a",
        "inline-flex items-center gap-1.5 text-xs font-bold text-[#005580] hover:text-[#00274D] py-1 transition-colors",
        `Detail SDG ${sdg.sdgNumber} →`
      );
      link.href = `/sdgs/${sdg.sdgNumber}`;
      right.appendChild(link);

      card.append(badge, right);
      sdgGrid.appendChild(card);
    });
  }

  (window as any).__itplnAnimateRankings?.();
}

function patchStats(stats: StatCounterRecord[]): void {
  const grid = document.getElementById("stats-grid");
  if (!grid) return;

  const prevStats = new Map<string, string>();
  grid.querySelectorAll<HTMLElement>("[data-stat-id]").forEach((card) => {
    const id = card.getAttribute("data-stat-id");
    const val = card.querySelector(".stat-number")?.textContent;
    if (id && val) prevStats.set(id, val);
  });

  grid.replaceChildren();
  stats.forEach((stat, idx) => {
    const card = el(
      "div",
      "stat-card flex flex-col justify-between p-6 sm:p-8"
    );
    card.setAttribute("data-stat-id", stat.id);

    const idxSpan = el(
      "span",
      "text-[11px] font-bold uppercase tracking-[0.2em] text-[#38BDF8] mb-3 block",
      String(idx + 1).padStart(2, "0")
    );

    const wrap = el("div");
    const numWrap = el(
      "div",
      "text-4xl sm:text-5xl font-black text-white tracking-tight leading-none tabular-nums"
    );
    const numSpan = el(
      "span",
      "stat-number",
      prevStats.get(stat.id) || `${stat.target.toLocaleString("en-US")}${stat.suffix}`
    );
    numSpan.setAttribute("data-target", String(stat.target));
    numSpan.setAttribute("data-suffix", stat.suffix);
    numWrap.appendChild(numSpan);

    const h3 = el(
      "h3",
      "text-sm sm:text-base font-extrabold text-white mt-4 leading-snug",
      stat.title
    );
    h3.setAttribute("data-lang-id", stat.title);
    h3.setAttribute("data-lang-en", stat.titleEn);

    const p = el(
      "p",
      "text-xs font-medium text-slate-300 mt-1 leading-normal",
      stat.subtitle
    );
    p.setAttribute("data-lang-id", stat.subtitle);
    p.setAttribute("data-lang-en", stat.subtitleEn);

    wrap.append(numWrap, h3, p);
    card.append(idxSpan, wrap);
    grid.appendChild(card);
  });

  (window as any).__itplnAnimateStats?.();
}

function patchPartners(partners: PartnerRecord[]): void {
  const track = document.getElementById("marquee-track");
  if (!track) return;

  const items = [...partners, ...partners];
  track.replaceChildren();
  items.forEach((partner) => {
    const link = el(
      "a",
      "partner-card flex flex-col justify-between bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-200 shrink-0 w-[230px] sm:w-[260px] focus-visible:outline-2 focus-visible:outline-itpln-cyan"
    );
    link.href = partner.websiteUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", `Kunjungi situs resmi ${partner.name}`);

    const bar = el("div", "h-1.5 w-full");
    bar.style.backgroundColor = partner.accentColor;
    bar.setAttribute("aria-hidden", "true");

    const logoBox = el(
      "div",
      "px-6 pt-6 pb-4 flex items-center justify-center h-[124px] sm:h-[138px] bg-white"
    );
    if (partner.logo) {
      const img = el(
        "img",
        "max-h-[88px] sm:max-h-[98px] max-w-[190px] w-auto h-auto object-contain transition-transform duration-200 hover:scale-105"
      );
      img.src = partner.logo;
      img.alt = `Logo ${partner.name}`;
      img.width = 200;
      img.height = 96;
      img.loading = "lazy";
      logoBox.appendChild(img);
    } else {
      const badge = el(
        "div",
        "w-20 h-20 rounded-2xl bg-slate-50 border-2 flex items-center justify-center font-display font-black text-xl tracking-tight shadow-xs",
        partner.shortName.slice(0, 5)
      );
      badge.style.borderColor = partner.accentColor;
      badge.style.color = partner.accentColor;
      logoBox.appendChild(badge);
    }

    const textWrap = el(
      "div",
      "px-5 py-3.5 bg-slate-50/90 border-t border-slate-100 text-center"
    );
    const cat = el(
      "span",
      "text-[10px] font-extrabold uppercase tracking-wider text-[#005580] block leading-tight",
      partner.category
    );
    const name = el(
      "h3",
      "font-display text-xs sm:text-sm font-black text-slate-900 truncate leading-snug mt-1",
      partner.name
    );
    textWrap.append(cat, name);
    link.append(bar, logoBox, textWrap);
    track.appendChild(link);
  });
}

function patchSdgCatalog(goals: SdgGoalRecord[]): void {
  const flagshipCount = goals.filter((g) => g.priorityFlag).length;
  const flagshipTab = document.querySelector<HTMLButtonElement>(
    '.sdg-filter-btn[data-category="flagship"]'
  );
  if (flagshipTab) {
    flagshipTab.setAttribute("data-lang-id", `Unggulan ITPLN (${flagshipCount})`);
    flagshipTab.setAttribute("data-lang-en", `ITPLN Flagship (${flagshipCount})`);
    flagshipTab.textContent =
      getCurrentLang() === "en"
        ? `ITPLN Flagship (${flagshipCount})`
        : `Unggulan ITPLN (${flagshipCount})`;
  }

  goals.forEach((goal) => {
    const gridItem = document.querySelector<HTMLElement>(
      `.sdg-grid-item[data-number="${goal.number}"]`
    );
    const card = gridItem?.querySelector<HTMLElement>("[data-sdg-card]");
    if (!gridItem || !card) return;

    gridItem.setAttribute(
      "data-is-flagship",
      goal.priorityFlag ? "true" : "false"
    );
    card.setAttribute("aria-label", `SDG ${goal.number}: ${goal.name}`);

    const bgPhoto = card.querySelector<HTMLElement>(".sdg-bg-photo");
    if (bgPhoto) bgPhoto.style.backgroundImage = `url('${goal.image}')`;

    const colorLayer = card.querySelector<HTMLElement>(".sdg-solid-color-layer");
    if (colorLayer) colorLayer.style.backgroundColor = goal.colorHex;

    const iconImg = card.querySelector<HTMLImageElement>("img");
    if (iconImg) {
      iconImg.src = goal.icon;
      iconImg.alt = `Ikon SDG ${goal.number}: ${goal.name}`;
    }

    const idleContent = card.querySelector<HTMLElement>(".sdg-idle-content");
    if (idleContent) {
      let pill = idleContent.querySelector<HTMLElement>(".sdg-flagship-pill");
      if (goal.priorityFlag && !pill) {
        pill = el(
          "span",
          "sdg-flagship-pill mb-3 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#00274D] text-white border border-white/25 shadow-sm",
          "Flagship ITPLN"
        );
        idleContent.prepend(pill);
      } else if (!goal.priorityFlag && pill) {
        pill.remove();
      }
    }

    const isEn = getCurrentLang() === "en";
    const idleTitle = card.querySelector<HTMLElement>(".sdg-idle-title");
    if (idleTitle) {
      idleTitle.setAttribute("data-lang-id", goal.nameId);
      idleTitle.setAttribute("data-lang-en", goal.name);
      idleTitle.textContent = isEn ? goal.name : goal.nameId;
    }

    const active = card.querySelector<HTMLElement>(".sdg-active-content");
    if (active) {
      active.classList.toggle("text-[#0F172A]", goal.isDarkText);
      active.classList.toggle("text-white", !goal.isDarkText);

      const codeEl = active.querySelector<HTMLElement>(".sdg-active-code");
      if (codeEl) codeEl.textContent = goal.code;
      const nameEl = active.querySelector<HTMLElement>(".sdg-active-name");
      if (nameEl) {
        nameEl.setAttribute("data-lang-id", goal.nameId);
        nameEl.setAttribute("data-lang-en", goal.name);
        nameEl.textContent = isEn ? goal.name : goal.nameId;
      }
      const nameIdEl = active.querySelector<HTMLElement>(".sdg-active-name-id");
      if (nameIdEl) {
        nameIdEl.setAttribute("data-lang-id", goal.name);
        nameIdEl.setAttribute("data-lang-en", goal.nameId);
        nameIdEl.textContent = isEn ? goal.nameId : goal.name;
      }
      const mandateEl = active.querySelector<HTMLElement>(".sdg-active-mandate");
      if (mandateEl) {
        mandateEl.setAttribute("data-lang-id", goal.mandate);
        mandateEl.setAttribute("data-lang-en", goal.unMandateTitle || goal.name);
        mandateEl.textContent = isEn ? goal.unMandateTitle || goal.name : goal.mandate;
      }
      const actionsEl = active.querySelector<HTMLElement>(".sdg-active-actions");
      if (actionsEl) {
        actionsEl.setAttribute("data-lang-id", `${goal.actions} Program`);
        actionsEl.setAttribute("data-lang-en", `${goal.actions} Programs`);
        actionsEl.textContent = isEn
          ? `${goal.actions} Programs`
          : `${goal.actions} Program`;
      }
      const pubsEl = active.querySelector<HTMLElement>(
        ".sdg-active-publications"
      );
      if (pubsEl) {
        pubsEl.setAttribute("data-lang-id", `${goal.publications} Jurnal`);
        pubsEl.setAttribute("data-lang-en", `${goal.publications} Journals`);
        pubsEl.textContent = isEn
          ? `${goal.publications} Journals`
          : `${goal.publications} Jurnal`;
      }
    }
  });

  (window as any).__itplnReapplySdgFilter?.();
}

function patchSdgDetailPage(goal: SdgGoalRecord): void {
  const banner = document.getElementById("sdg-detail-banner");
  if (!banner) return;

  banner.style.backgroundColor = goal.colorHex;
  banner.classList.toggle("text-[#0F172A]", goal.isDarkText);
  banner.classList.toggle("text-white", !goal.isDarkText);

  const icon = document.getElementById(
    "sdg-detail-icon"
  ) as HTMLImageElement | null;
  if (icon) {
    icon.src = goal.icon;
    icon.alt = `SDG ${goal.number} - ${goal.name}`;
  }

  const code = document.getElementById("sdg-detail-code");
  if (code) code.textContent = goal.code;

  const flagship = document.getElementById("sdg-detail-flagship");
  if (flagship) flagship.hidden = !goal.priorityFlag;

  setBilingualText("sdg-detail-name", goal.nameId, goal.name);
  setBilingualText("sdg-detail-name-id", goal.name, goal.nameId);
  setBilingualText("sdg-detail-mandate", goal.mandate, goal.unMandateTitle || goal.name);

  const actions = document.getElementById("sdg-detail-actions");
  if (actions) actions.textContent = String(goal.actions);

  const pubs = document.getElementById("sdg-detail-publications");
  if (pubs) pubs.textContent = String(goal.publications);

  const unTitle = document.getElementById("sdg-un-title");
  if (unTitle) unTitle.textContent = goal.unMandateTitle;
  const unDesc = document.getElementById("sdg-un-desc");
  if (unDesc) unDesc.textContent = goal.unMandateDescription;
  const unSummary = document.getElementById("sdg-campus-summary");
  if (unSummary) unSummary.textContent = goal.universityProgramSummary;

  const progsEyebrow = document.getElementById("sdg-programs-eyebrow");
  if (progsEyebrow) progsEyebrow.textContent = goal.programsEyebrow;
  const progsTitle = document.getElementById("sdg-programs-title");
  if (progsTitle) progsTitle.textContent = goal.programsTitle;
  const progsDesc = document.getElementById("sdg-programs-desc");
  if (progsDesc) progsDesc.textContent = goal.programsDescription;

  const progsGrid = document.getElementById("sdg-programs-grid");
  if (progsGrid) {
    progsGrid.replaceChildren();
    if (goal.programs.length === 0) {
      progsGrid.appendChild(
        el(
          "div",
          "col-span-full p-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-600",
          "Belum ada program tercatat pada sasaran ini."
        )
      );
    } else {
      goal.programs.forEach((p) => {
        const card = el(
          "div",
          "flex flex-col justify-between p-6 rounded-2xl bg-white border border-slate-200 shadow-xs"
        );
        const top = el("div", "space-y-3");
        top.appendChild(
          el(
            "span",
            "inline-block px-2.5 py-1 rounded-md bg-slate-100 text-[10px] font-bold text-slate-700 uppercase tracking-wider",
            p.category
          )
        );
        top.appendChild(
          el("h3", "text-base sm:text-lg font-bold text-slate-900 leading-snug", p.title)
        );
        top.appendChild(
          el("p", "text-xs font-semibold text-[#003B73]", p.provider)
        );
        top.appendChild(
          el("p", "text-xs text-slate-600 leading-relaxed", p.description)
        );

        if (p.highlights.length > 0) {
          const hlWrap = el("div", "pt-2");
          hlWrap.appendChild(
            el(
              "span",
              "text-[11px] font-bold text-slate-800 uppercase block mb-1.5",
              "Poin Utama:"
            )
          );
          const ul = el("ul", "space-y-1.5 text-xs text-slate-600");
          p.highlights.forEach((h) => {
            const li = el("li", "flex items-start gap-2");
            li.appendChild(el("span", "text-[#003B73] font-black", "•"));
            li.appendChild(el("span", undefined, h));
            ul.appendChild(li);
          });
          hlWrap.appendChild(ul);
          top.appendChild(hlWrap);
        }

        card.appendChild(top);
        if (p.sourceUrl && !p.sourceUrl.includes("sdgs.itpln.ac.id")) {
          const srcDiv = el(
            "div",
            "mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600"
          );
          srcDiv.appendChild(el("span", "text-slate-700", "Sumber: "));
          const a = el(
            "a",
            "text-[#005580] hover:underline break-all",
            p.sourceUrl
          );
          a.href = p.sourceUrl;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          srcDiv.appendChild(a);
          card.appendChild(srcDiv);
        }
        progsGrid.appendChild(card);
      });
    }
  }

  const facEyebrow = document.getElementById("sdg-facilities-eyebrow");
  if (facEyebrow) facEyebrow.textContent = goal.facilitiesEyebrow;
  const facTitle = document.getElementById("sdg-facilities-title");
  if (facTitle) facTitle.textContent = goal.facilitiesTitle;
  const facDesc = document.getElementById("sdg-facilities-desc");
  if (facDesc) facDesc.textContent = goal.facilitiesDescription;

  const facGrid = document.getElementById("sdg-facilities-grid");
  if (facGrid) {
    facGrid.replaceChildren();
    if (goal.facilities.length === 0) {
      facGrid.appendChild(
        el(
          "div",
          "col-span-full p-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-600",
          "Belum ada aksi lapangan atau fasilitas tercatat pada sasaran ini."
        )
      );
    } else {
      goal.facilities.forEach((f) => {
        const card = el(
          "div",
          "p-6 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between"
        );
        const top = el("div", "space-y-3");
        top.appendChild(
          el(
            "span",
            "inline-block px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[10px] font-bold text-slate-700 uppercase tracking-wider",
            f.tag
          )
        );
        top.appendChild(
          el("h3", "text-base font-bold text-slate-900 leading-snug", f.title)
        );
        if (f.subLabel) {
          top.appendChild(
            el("p", "text-xs font-semibold text-slate-700", f.subLabel)
          );
        }
        top.appendChild(
          el("p", "text-xs text-slate-600 leading-relaxed", f.description)
        );

        const bottom = el("div", "mt-4 pt-3 border-t border-slate-200/80");
        bottom.appendChild(
          el(
            "span",
            "text-[11px] font-bold text-slate-800 block mb-1",
            "Dampak & Capaian:"
          )
        );
        bottom.appendChild(el("p", "text-xs text-slate-700 italic", f.impact));

        card.append(top, bottom);
        facGrid.appendChild(card);
      });
    }
  }

  const polEyebrow = document.getElementById("sdg-policies-eyebrow");
  if (polEyebrow) polEyebrow.textContent = goal.policiesEyebrow;
  const polTitle = document.getElementById("sdg-policies-title");
  if (polTitle) polTitle.textContent = goal.policiesTitle;

  const polGrid = document.getElementById("sdg-policies-grid");
  if (polGrid) {
    polGrid.replaceChildren();
    goal.policies.forEach((pol) => {
      const card = el(
        "div",
        "p-5 rounded-xl border border-slate-200 bg-white shadow-xs"
      );
      card.appendChild(el("h4", "text-sm font-bold text-slate-900 mb-2", pol.title));
      card.appendChild(
        el("p", "text-xs text-slate-600 leading-relaxed", pol.description)
      );
      polGrid.appendChild(card);
    });
  }
}

function renderNewsCardsIntoGrid(
  grid: HTMLElement | null,
  items: NewsArticleRecord[],
  emptyMessage: string,
  useWhiteEmptyBox: boolean
): void {
  if (!grid) return;
  grid.replaceChildren();
  if (items.length === 0) {
    grid.appendChild(
      el(
        "div",
        `col-span-full p-5 sm:p-6 rounded-xl border border-dashed border-slate-300 ${
          useWhiteEmptyBox ? "bg-white" : "bg-slate-50"
        } text-xs sm:text-sm text-slate-600`,
        emptyMessage
      )
    );
    return;
  }

  items.forEach((item) => {
    const article = el(
      "article",
      "flex flex-col justify-between bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow"
    );

    if (item.image) {
      const img = el(
        "img",
        "w-full h-44 object-cover border-b border-slate-200"
      );
      img.src = item.image;
      img.alt = item.title;
      img.width = 640;
      img.height = 360;
      img.loading = "lazy";
      article.appendChild(img);
    }

    const body = el(
      "div",
      "p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4"
    );
    const top = el("div", "space-y-2.5");
    const metaRow = el(
      "div",
      "flex items-center justify-between gap-2 text-[11px] font-bold"
    );
    metaRow.appendChild(
      el(
        "span",
        "px-2.5 py-0.5 rounded-md bg-slate-100 text-[#00274D] uppercase tracking-wider",
        item.category
      )
    );
    const timeEl = el("time", "text-slate-600 tabular-nums", item.publishedDate);
    timeEl.dateTime = item.publishedDate;
    metaRow.appendChild(timeEl);

    const titleLink = el(
      "a",
      "block text-base font-black text-slate-900 hover:text-[#005580] leading-snug transition-colors",
      item.title
    );
    titleLink.href = `/news/${item.slug || item.id}`;
    const h4 = el("h4");
    h4.appendChild(titleLink);

    top.append(
      metaRow,
      h4,
      el("p", "text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3", item.summary)
    );

    const footer = el(
      "div",
      "pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-600"
    );
    footer.appendChild(el("span", "font-semibold truncate", item.author));
    const readLink = el(
      "a",
      "font-bold text-[#005580] hover:text-[#00274D] hover:underline shrink-0",
      "Baca Berita →"
    );
    readLink.href = `/news/${item.slug || item.id}`;
    footer.appendChild(readLink);

    body.append(top, footer);
    article.appendChild(body);
    grid.appendChild(article);
  });
}

function patchRankingsNews(news: NewsArticleRecord[]): void {
  const grid = document.getElementById("rankings-news-grid");
  const rankingNews = news.filter((item) => item.showOnRankings);
  renderNewsCardsIntoGrid(
    grid,
    rankingNews,
    "Belum ada rilis berita peringkat yang dipublikasikan. Admin dapat menambahkannya melalui Dashboard Admin.",
    true
  );
}

function patchSdgDetailNews(
  goalCode: string,
  news: NewsArticleRecord[]
): void {
  const grid = document.getElementById("sdg-news-grid");
  renderNewsCardsIntoGrid(
    grid,
    news.slice(0, 6),
    `Belum ada berita yang ditambahkan untuk ${goalCode}. Admin dapat menambahkannya melalui Dashboard Admin.`,
    false
  );
}

function patchNavbarReports(reports: SdgReportRecord[]): void {
  if (!Array.isArray(reports)) return;
  const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";

  const desktopList = document.getElementById("nav-reports-dropdown-list");
  if (desktopList) {
    desktopList.replaceChildren();
    reports.forEach((report) => {
      const href = `/reports/${report.slug}`;
      const isCurrent = currentPath === href;
      const a = el(
        "a",
        `flex items-center justify-between gap-2 px-5 py-3.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-itpln-cyan ${
          isCurrent
            ? "bg-sky-50/90 text-[#00274D] font-bold"
            : "text-[#006B99] hover:text-[#00274D] hover:bg-slate-50"
        }`
      );
      a.href = href;
      a.setAttribute("role", "menuitem");
      a.append(
        el("span", "truncate", report.title),
        el("span", "text-xs opacity-60 shrink-0", "›")
      );
      desktopList.appendChild(a);
    });
  }

  const mobileList = document.getElementById("mobile-reports-list");
  if (mobileList) {
    mobileList.replaceChildren();
    reports.forEach((report) => {
      const a = el(
        "a",
        "mobile-nav-link flex items-center justify-between min-h-[44px] px-4 py-2.5 text-sm font-semibold text-[#006B99] hover:text-[#00274D] hover:bg-slate-50 transition-colors"
      );
      a.href = `/reports/${report.slug}`;
      a.appendChild(el("span", "", report.title));
      mobileList.appendChild(a);
    });
    const allLink = el(
      "a",
      "mobile-nav-link flex items-center justify-between min-h-[44px] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#00274D] bg-slate-50 hover:bg-slate-100 transition-colors"
    );
    allLink.href = "/reports";
    allLink.appendChild(el("span", "", "Semua Arsip Laporan"));
    mobileList.appendChild(allLink);
  }
}

export function initPublicLiveSync(): void {
  const g = window as any;
  let currentVersion = 0;

  const readPageMeta = () => {
    const metaEl = document.getElementById("cms-initial-meta");
    if (!metaEl) {
      return {
        version: 0,
        page: "home" as const,
        goalNumber: 0,
        reportSlug: "",
      };
    }
    try {
      return JSON.parse(metaEl.textContent || "{}") as {
        version: number;
        page:
          | "home"
          | "detail"
          | "news"
          | "news-detail"
          | "reports"
          | "report-detail";
        goalNumber?: number;
        reportSlug?: string;
        newsSlug?: string;
      };
    } catch {
      return { version: 0, page: "home" as const };
    }
  };

  currentVersion = readPageMeta().version || 0;

  const syncFromServer = async (notify = true) => {
    const meta = readPageMeta();
    try {
      if (meta.page === "detail" && meta.goalNumber) {
        const res = await fetch(`/api/public/sdgs/${meta.goalNumber}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = await res.json();
        if (!json.ok || !json.goal) return;
        if (json.version && json.version <= currentVersion) return;
        currentVersion = json.version || currentVersion + 1;
        patchSiteSettings(json.siteSettings);
        if (Array.isArray(json.reports)) patchNavbarReports(json.reports);
        patchSdgDetailPage(json.goal);
        patchSdgDetailNews(json.goal.code, json.news || []);
        applyLang(getCurrentLang());
        if (notify) showSyncNotice("Data SDG diperbarui secara real-time.");
      } else if (meta.page === "news") {
        const res = await fetch("/api/public/state", { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as { ok: boolean; data?: PublicCmsState };
        if (!json.ok || !json.data) return;
        if (json.data.version <= currentVersion) return;
        currentVersion = json.data.version;
        patchSiteSettings(json.data.siteSettings);
        patchNavbarReports(json.data.reports || []);
        (window as any).__itplnPatchNewsPage?.(
          json.data.news || [],
          json.data.sdgGoals || [],
          json.data.reports || []
        );
        applyLang(getCurrentLang());
        if (notify) {
          showSyncNotice("Daftar berita diperbarui secara real-time.");
        }
      } else if (meta.page === "news-detail" && meta.newsSlug) {
        const res = await fetch("/api/public/state", { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as { ok: boolean; data?: PublicCmsState };
        if (!json.ok || !json.data) return;
        if (json.data.version <= currentVersion) return;
        currentVersion = json.data.version;
        patchSiteSettings(json.data.siteSettings);
        patchNavbarReports(json.data.reports || []);
        (window as any).__itplnPatchNewsDetail?.(
          meta.newsSlug,
          json.data.news || [],
          json.data.sdgGoals || []
        );
        applyLang(getCurrentLang());
        if (notify) {
          showSyncNotice("Isi berita diperbarui secara real-time.");
        }
      } else if (meta.page === "reports") {
        const res = await fetch("/api/public/state", { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as { ok: boolean; data?: PublicCmsState };
        if (!json.ok || !json.data) return;
        if (json.data.version <= currentVersion) return;
        currentVersion = json.data.version;
        patchSiteSettings(json.data.siteSettings);
        patchNavbarReports(json.data.reports || []);
        (window as any).__itplnPatchReportsIndex?.(
          json.data.reports || [],
          json.data.sdgGoals || []
        );
        applyLang(getCurrentLang());
        if (notify) {
          showSyncNotice("Daftar laporan SDGs diperbarui secara real-time.");
        }
      } else if (meta.page === "report-detail" && meta.reportSlug) {
        const res = await fetch("/api/public/state", { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as { ok: boolean; data?: PublicCmsState };
        if (!json.ok || !json.data) return;
        if (json.data.version <= currentVersion) return;
        currentVersion = json.data.version;
        patchSiteSettings(json.data.siteSettings);
        patchNavbarReports(json.data.reports || []);
        (window as any).__itplnPatchReportDetail?.(
          meta.reportSlug,
          json.data.reports || [],
          json.data.sdgGoals || []
        );
        applyLang(getCurrentLang());
        if (notify) {
          showSyncNotice("Isi laporan SDGs diperbarui secara real-time.");
        }
      } else {
        const res = await fetch("/api/public/state", { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as { ok: boolean; data?: PublicCmsState };
        if (!json.ok || !json.data) return;
        if (json.data.version <= currentVersion) return;
        currentVersion = json.data.version;
        patchSiteSettings(json.data.siteSettings);
        patchNavbarReports(json.data.reports || []);
        patchHeroSlides(json.data.heroSlides);
        patchCampusProfile(json.data.campusProfile);
        patchRankings(json.data.rankings);
        patchRankingsNews(json.data.news || []);
        (window as any).__itplnPatchHomeNews?.(json.data.news || []);
        patchStats(json.data.stats);
        patchPartners(json.data.partners);
        patchSdgCatalog(json.data.sdgGoals);
        applyLang(getCurrentLang());
        if (notify) {
          showSyncNotice("Informasi website diperbarui secara real-time.");
        }
      }
    } catch {
      // Network hiccup handled on next SSE heartbeat or focus check.
    }
  };

  if (g[LIVE_SYNC_KEY]) return;
  g[LIVE_SYNC_KEY] = true;

  const evtSource = new EventSource("/api/stream");
  const closeStream = () => {
    try {
      evtSource.close();
    } catch {
      // Ignore close errors during unload.
    }
  };
  window.addEventListener("pagehide", closeStream);
  window.addEventListener("beforeunload", closeStream);
  evtSource.addEventListener("connected", (event) => {
    try {
      const data = JSON.parse((event as MessageEvent).data) as {
        version?: number;
      };
      if (data.version && data.version > currentVersion) {
        syncFromServer(false);
      }
    } catch {
      // Ignore malformed handshake frame.
    }
  });

  evtSource.addEventListener("cms-update", () => {
    syncFromServer(true);
  });

  if ("BroadcastChannel" in window) {
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channel.addEventListener("message", () => {
      syncFromServer(true);
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      syncFromServer(false);
    }
  });

  document.addEventListener("astro:page-load", () => {
    currentVersion = readPageMeta().version || 0;
  });
}
