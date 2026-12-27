
// Renders the hobby pages from the files in /data.
// Edit the JSON through the CMS, not the HTML.

const make = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
};

const media = item => {
  if (!item.src) return make("div", "ph");

  const isVideo = /\.(mp4|webm|mov)$/i.test(item.src);
  const m = document.createElement(isVideo ? "video" : "img");

  m.src = item.src;

  if (isVideo) {
    m.controls = true;
    m.muted = true;
    m.playsInline = true;
    m.preload = "metadata";
  } else {
    m.alt = item.alt || item.text || item.caption || "";
    m.loading = "lazy";
  }

  return m;
};

const fill = (box, items, build) => {
  if (!box) {
    console.warn("gallery.js: Could not find the container for a group.");
    return;
  }

  if (!items.length) {
    if (box.parentElement?.dataset.group) {
      box.parentElement.hidden = true;
    }
    return;
  }

  items.forEach(item => box.appendChild(build(item)));
};

const page = document.body.dataset.page;
const file = "data/" + page + ".json";

fetch(file, { cache: "no-cache" })
  .then(response => {
    if (!response.ok) {
      throw new Error(
        "Could not find " + file + " (HTTP " + response.status + ")"
      );
    }

    return response.json();
  })
  .then(data => {
    // Three collections use { items: [] }.
    // World of the Absurd remains a normal JSON object.

    let items;

    if (
      page === "lifing" ||
      page === "made-by-me" ||
      page === "between-the-pages"
    ) {
      if (!data || !Array.isArray(data.items)) {
        throw new Error(
          file + " must contain an object with an 'items' array."
        );
      }

      items = data.items;

    } else if (page.endsWith("-devlog")) {
      if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new Error(file + " must contain a JSON object.");
      }

      items = data;

    } else {
      throw new Error("Unknown gallery page: " + page);
    }

    // ======================================
    // LIFING
    // ======================================

    if (page === "lifing") {
      fill(
        document.querySelector(".scatter"),
        items,
        item => {
          if (item.type === "note") {
            const d = make("div", "memo note");
            d.appendChild(make("p", "", item.text));
            return d;
          }

          const f = make("figure", "memo");
          f.append(media(item), make("p", "", item.text));
          return f;
        }
      );

    // ======================================
    // WORLD OF THE ABSURD
    // ======================================

    } else if (page.endsWith("-devlog")) {
      const frame = document.querySelector(".devvideo");

      if (frame) {
        if (
          items.video &&
          /youtube\.com\/embed|player\.vimeo\.com/.test(items.video)
        ) {
          const f = document.createElement("iframe");
          f.src = items.video;
          f.title = "Gameplay video";
          f.loading = "lazy";
          f.allowFullscreen = true;
          frame.appendChild(f);

        } else {
          frame.appendChild(media({ src: items.video || "" }));
        }
      }

      const about = document.querySelector(".devabout");

      if (about) {
        (Array.isArray(items.about) ? items.about : []).forEach(text => {
          about.appendChild(make("p", "", text));
        });

        if (!items.about || !items.about.length) {
          if (about.parentElement) {
            about.parentElement.hidden = true;
          }
        }
      }

      const list = document.querySelector(".entries");

      if (list) {
        (Array.isArray(items.entries) ? items.entries : []).forEach(entry => {
          const f = make("figure", "entry");
          const img = media(entry);
          img.classList.add("eimg");

          const t = make("div", "etext");

          if (entry.title) {
            t.appendChild(make("h4", "", entry.title));
          }

          t.appendChild(make("p", "", entry.text));
          f.append(img, t);
          list.appendChild(f);
        });

        if (!items.entries || !items.entries.length) {
          if (list.parentElement) {
            list.parentElement.hidden = true;
          }
        }
      }

    // ======================================
    // MADE BY ME
    // ======================================

    } else if (page === "made-by-me") {
      document.querySelectorAll("[data-group]").forEach(group => {
        fill(
          group.querySelector(".works"),
          items.filter(item => item.kind === group.dataset.group),
          item => {
            const f = make("figure", "work");

            f.append(
              media(item),
              make("span", "tag", item.kind),
              make("figcaption", "", item.caption)
            );

            return f;
          }
        );
      });

    // ======================================
    // BETWEEN THE PAGES
    // ======================================

    } else if (page === "between-the-pages") {
      document.querySelectorAll("[data-group]").forEach(group => {
        fill(
          group.querySelector(".pages"),
          items.filter(item => item.kind === group.dataset.group),
          item => {
            const a = make("article", "page");

            a.append(
              make("span", "kind", item.kind),
              make("strong", "", item.title),
              make("p", "", item.note)
            );

            return a;
          }
        );
      });
    }
  })

  // ======================================
  // ERROR HANDLING
  // ======================================

  .catch(error => {
    console.error("gallery.js:", error);

    const local = location.protocol === "file:";

    const message = local
      ? "This page can’t load its data when opened as a file. View it on your live site or run a local server."
      : "Nothing here yet.";

    const wrapper = document.querySelector(".hob");
    const back = wrapper?.querySelector(".back");

    if (wrapper) {
      wrapper.insertBefore(
        make("p", "", message),
        back || null
      );
    }
  });
