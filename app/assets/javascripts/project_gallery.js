document.addEventListener("error", function (event) {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || !image.closest(".portfolio")) return;

  const fallback = image.dataset.imageFallback;
  if (fallback) {
    delete image.dataset.imageFallback;
    image.src = fallback;
  } else if (image.closest(".portfolio-project-media")) {
    image.hidden = true;
  }
}, true);

$(function () {
  $("[data-project-gallery]").each(function () {
    const gallery = this;
    const $slides = $(gallery).find(".portfolio-slides");
    const slideCount = $slides.children().length;
    const tools = gallery.querySelector(".portfolio-gallery-tools");
    const count = gallery.querySelector("[data-gallery-count]");
    const prev = gallery.querySelector("[data-gallery-prev]");
    const next = gallery.querySelector("[data-gallery-next]");
    const dialog = gallery.querySelector("dialog");
    const openButton = gallery.querySelector("[data-gallery-open]");
    const enlargedImage = dialog.querySelector("img");
    const enlargedCount = dialog.querySelector("[data-lightbox-count]");
    const enlargedPrev = dialog.querySelector("[data-lightbox-prev]");
    const enlargedNext = dialog.querySelector("[data-lightbox-next]");
    const sources = Array.from(dialog.querySelector("template").content.querySelectorAll("[data-src]"));
    let enlargedIndex = 0;

    if (!tools.hidden) return;

    if (slideCount > 1 && $.fn.slick) {
      $slides.on("afterChange", function (_event, _slick, index) {
        count.textContent = (index + 1) + " / " + slideCount;
        prev.disabled = index === 0;
        next.disabled = index === slideCount - 1;
      });
      $slides.slick({
        arrows: false,
        infinite: false,
        speed: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300
      });
      prev.addEventListener("click", function () {
        $slides.slick("slickPrev");
      });
      next.addEventListener("click", function () {
        $slides.slick("slickNext");
      });
    } else if (count) {
      count.hidden = true;
      prev.hidden = true;
      next.hidden = true;
    }

    if (typeof dialog.showModal !== "function") openButton.hidden = true;
    tools.hidden = false;

    function showEnlarged(index) {
      enlargedIndex = Math.max(0, Math.min(index, sources.length - 1));
      const source = sources[enlargedIndex];
      delete enlargedImage.dataset.imageFallback;
      if (source.dataset.imageFallback) enlargedImage.dataset.imageFallback = source.dataset.imageFallback;
      enlargedImage.src = source.dataset.src;
      enlargedImage.alt = gallery.querySelector(".portfolio-slide img").alt;
      enlargedCount.textContent = (enlargedIndex + 1) + " / " + sources.length;
      enlargedPrev.disabled = enlargedIndex === 0;
      enlargedNext.disabled = enlargedIndex === sources.length - 1;
    }

    openButton.addEventListener("click", function () {
      showEnlarged($slides.hasClass("slick-initialized") ? $slides.slick("slickCurrentSlide") : 0);
      dialog.showModal();
    });
    dialog.querySelector("[data-gallery-close]").addEventListener("click", function () { dialog.close(); });
    enlargedPrev.addEventListener("click", function () { showEnlarged(enlargedIndex - 1); });
    enlargedNext.addEventListener("click", function () { showEnlarged(enlargedIndex + 1); });
    dialog.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        showEnlarged(enlargedIndex + (event.key === "ArrowLeft" ? -1 : 1));
      }
    });
  });
});
