
$(function() {

    const galleryData = [
{ src: "IMG/one.jpg", title: "Mountain Moon", category: "nature" },
{ src: "IMG/two.jpg", title: "Our Home", category: "nature" },
{ src: "IMG/tree.jpg", title: "Tower", category: "architecture" },
{ src: "IMG/four.jpg", title: "New Wave", category: "architecture" },
{ src: "IMG/five.jpg", title: "A Gala Girl", category: "portraits" },
{ src: "IMG/six.jpg", title: "Sun", category: "portraits" },
{ src: "IMG/seven.jpg", title: "A trip to the moon", category: "portraits" }

    ];


    const $grid = $("#gallery-grid");
    galleryData.forEach((item, idx) => {
    const $col = $(`
      <div class="col-sm-6 col-md-4 mb-4 gallery-item-wrap" data-category="${item.category}" data-index="${idx}">
        <div class="gallery-card">
          <img src="${item.src}" alt="${item.title}" class="gallery-thumb">
          <div class="gallery-caption">${item.title}</div>
        </div>
      </div>
    `);
    $grid.append($col.hide());
});


    $grid.children().each(function(i, el) {
    $(el).delay(i*60).fadeIn(350);
});


    $(".filter-btn").on("click", function() {
    const filter = $(this).data("filter");
    $(".filter-btn").removeClass("active");
    $(this).addClass("active");

    if (filter === "all") {

    $(".gallery-item-wrap").filter(":hidden").each(function(i) {
    $(this).delay(i*40).fadeIn(300);
});
} else {
    $(".gallery-item-wrap").each(function() {
    const cat = $(this).data("category");
    if (cat === filter) {
    if ($(this).is(":hidden")) $(this).fadeIn(300);
} else {
    if ($(this).is(":visible")) $(this).fadeOut(250);
}
});
}
});


    let currentIndex = 0;
    const $lightbox = $("#lightbox");
    const $lbImg = $lightbox.find(".lb-img");
    const $lbCaption = $lightbox.find(".lb-caption");

    function openLightbox(index) {
    currentIndex = index;
    const item = galleryData[currentIndex];
    $lbImg.stop(true,true).css("opacity",0).attr("src", item.src).on("load", function() {
    $(this).animate({opacity:1}, 250);
});
    $lbCaption.text(item.title);
    $lightbox.removeClass("d-none");
    $lightbox.fadeIn(200);
    $("body").addClass("modal-open");
}

    function closeLightbox() {
    $lightbox.fadeOut(200, function() {
    $lightbox.addClass("d-none");
    $lbImg.attr("src","");
    $("body").removeClass("modal-open");
});
}

    function showIndex(newIndex) {

    if (newIndex < 0) newIndex = galleryData.length - 1;
    if (newIndex >= galleryData.length) newIndex = 0;
    currentIndex = newIndex;
    const item = galleryData[currentIndex];

    $lbImg.animate({opacity: 0}, 180, function() {
    $lbImg.attr("src", item.src).on("load", function() {
    $lbCaption.text(item.title);
    $lbImg.animate({opacity: 1}, 220);
});
});
}


    $grid.on("click", ".gallery-item-wrap", function() {
    const idx = Number($(this).data("index"));
    openLightbox(idx);
});


    $lightbox.on("click", ".lb-close", closeLightbox);
    $lightbox.on("click", ".lb-backdrop", closeLightbox);
    $lightbox.on("click", ".lb-prev", function(e){ e.stopPropagation(); showIndex(currentIndex - 1);});
    $lightbox.on("click", ".lb-next", function(e){ e.stopPropagation(); showIndex(currentIndex + 1);});


    $(document).on("keydown", function(e) {
    if ($lightbox.is(":visible")) {
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showIndex(currentIndex - 1);
    if (e.key === "ArrowRight") showIndex(currentIndex + 1);
}
});


    $lightbox.on("click", ".lb-img", function(e){ e.stopPropagation(); });
});
