
$(function () {
  $(".kinds-titles").click(function () {
    const target = this.dataset.target;
    $(".kinds-titles").attr("aria-pressed", "false");
    this.setAttribute("aria-pressed", "true");
    $(".kind-row").each(function () {
      this.hidden = this.dataset.kind !== target;
    });
  });

  const gallery = $('.slider-fullscreen');
  if (!gallery.length) return;

  gallery.slick({
    arrows: false,
    adaptiveHeight: true,
    dots: false
  });
  $('#flecha-izquierda').click(function () {
    gallery.slick('slickPrev');
  });
  $('#flecha-derecha').click(function () {
    gallery.slick('slickNext');
  });

  const fullscreen = $('#main-slider-2');
  const slides = $('.slider-fullscreen-2');
  const slideCount = slides.children().length;
  let expandedGallery;

  $('#icon-close').click(function () {
    fullscreen.prop('hidden', true);
    $('body').removeClass('overflow-hidden');
  });

  if (!slideCount) $('.full-slider').hide();
  $('.full-slider').click(function() {
    const current = Math.min(gallery.slick('slickCurrentSlide'), slideCount - 1);
    slides.find('img[data-fullscreen-src]').each(function () {
      this.src = this.dataset.fullscreenSrc;
      delete this.dataset.fullscreenSrc;
    });

    fullscreen.prop('hidden', false);
    $('body').addClass('overflow-hidden');
    if (!expandedGallery) {
      expandedGallery = slides.bxSlider({
        startSlide: current,
        infiniteLoop: false,
        pager: false,
        adaptiveHeight: true
      });
    } else {
      expandedGallery.redrawSlider();
      expandedGallery.goToSlide(current);
    }
  });

  $(document).keydown(function (event) {
    if ($(event.target).is('input, textarea')) return;
    if (!fullscreen.prop('hidden')) {
      if (event.key === 'Escape') $('#icon-close').click();
      if (event.key === 'ArrowRight') expandedGallery.goToNextSlide();
      if (event.key === 'ArrowLeft') expandedGallery.goToPrevSlide();
    } else {
      if (event.key === 'ArrowRight') gallery.slick('slickNext');
      if (event.key === 'ArrowLeft') gallery.slick('slickPrev');
    }
  });
});
