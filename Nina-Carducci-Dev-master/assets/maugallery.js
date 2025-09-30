(function($) {
  $.fn.mauGallery = function(options) {
    var options = $.extend($.fn.mauGallery.defaults, options);
    var tagsCollection = [];

    return this.each(function() {
      $.fn.mauGallery.methods.createRowWrapper($(this));

      if (options.lightBox) {
        $.fn.mauGallery.methods.createLightBox(
          $(this),
          options.lightboxId,
          options.navigation
        );
      }

      $.fn.mauGallery.listeners(options);

      // Parcours de chaque image
      $(this)
        .children(".gallery-item")
        .each(function() {
          $.fn.mauGallery.methods.responsiveImageItem($(this));
          $.fn.mauGallery.methods.moveItemInRowWrapper($(this));
          $.fn.mauGallery.methods.wrapItemInColumn($(this), options.columns);

          // Collecte des tags
          var theTag = $(this).data("gallery-tag");
          if (
            options.showTags &&
            theTag !== undefined &&
            tagsCollection.indexOf(theTag) === -1
          ) {
            tagsCollection.push(theTag);
          }
        });

      // Affichage des spans (tags)
      if (options.showTags) {
        $.fn.mauGallery.methods.showItemTags(
          $(this),
          options.tagsPosition,
          tagsCollection
        );
      }

      $(this).fadeIn(500);
    });
  };

  // Valeurs par défaut
  $.fn.mauGallery.defaults = {
    columns: 3,
    lightBox: true,
    lightboxId: null,
    showTags: true,
    tagsPosition: "top", // 👈 tags avant la galerie
    navigation: true
  };

  // ---------- Listeners ----------
  $.fn.mauGallery.listeners = function(options) {
    // Clic sur une image
    $(document).on("click", ".gallery-item", function() {
      if (options.lightBox && $(this).prop("tagName") === "IMG") {
        $.fn.mauGallery.methods.openLightBox($(this), options.lightboxId);
      }
    });

    // Clic sur un tag
    $(document).on("click", ".gallery .nav-link", function() {
      $.fn.mauGallery.methods.filterByTag.call(this);
    });

    // Navigation prev / next
    $(document).on("click", ".mg-prev", function(e) {
      e.preventDefault();
      $.fn.mauGallery.methods.prevImage();
    });
    $(document).on("click", ".mg-next", function(e) {
      e.preventDefault();
      $.fn.mauGallery.methods.nextImage();
    });
  };

  // ---------- Méthodes ----------
  $.fn.mauGallery.methods = {
    createRowWrapper(element) {
      if (!element.children().first().hasClass("row")) {
        element.append('<div class="gallery-items-row row"></div>');
      }
    },
    wrapItemInColumn(element, columns) {
      if (columns.constructor === Number) {
        element.wrap(
          `<div class='item-column mb-4 col-${Math.ceil(12 / columns)}'></div>`
        );
      } else if (columns.constructor === Object) {
        var columnClasses = "";
        if (columns.xs) columnClasses += ` col-${Math.ceil(12 / columns.xs)}`;
        if (columns.sm) columnClasses += ` col-sm-${Math.ceil(12 / columns.sm)}`;
        if (columns.md) columnClasses += ` col-md-${Math.ceil(12 / columns.md)}`;
        if (columns.lg) columnClasses += ` col-lg-${Math.ceil(12 / columns.lg)}`;
        if (columns.xl) columnClasses += ` col-xl-${Math.ceil(12 / columns.xl)}`;
        element.wrap(`<div class='item-column mb-4${columnClasses}'></div>`);
      }
    },
    moveItemInRowWrapper(element) {
      element.appendTo(".gallery-items-row");
    },
    responsiveImageItem(element) {
      if (element.prop("tagName") === "IMG") {
        element.addClass("img-fluid");
      }
    },
    openLightBox(element, lightboxId) {
      $(`#${lightboxId ? lightboxId : "galleryLightbox"}`)
        .find(".lightboxImage")
        .attr("src", element.attr("src"));
      $(`#${lightboxId ? lightboxId : "galleryLightbox"}`).modal("toggle");
    },
    prevImage() {
      let activeImage = $("img.gallery-item").filter(function() {
        return $(this).attr("src") === $(".lightboxImage").attr("src");
      }).first();

      let activeTag = $(".tags-bar span.nav-link.active").data("images-toggle") || "all";

      let imagesCollection = [];
      $(".item-column").each(function() {
        let img = $(this).children("img");
        if (img.length && (activeTag === "all" || img.data("gallery-tag") === activeTag)) {
          imagesCollection.push(img);
        }
      });

      if (!activeImage.length || imagesCollection.length === 0) return;

      let index = imagesCollection.findIndex(img => img.attr("src") === activeImage.attr("src"));
      let prevIndex = index > 0 ? index - 1 : imagesCollection.length - 1;
      $(".lightboxImage").attr("src", imagesCollection[prevIndex].attr("src"));
    },
    nextImage() {
      let activeImage = $("img.gallery-item").filter(function() {
        return $(this).attr("src") === $(".lightboxImage").attr("src");
      }).first();

      let activeTag = $(".tags-bar span.nav-link.active").data("images-toggle") || "all";

      let imagesCollection = [];
      $(".item-column").each(function() {
        let img = $(this).children("img");
        if (img.length && (activeTag === "all" || img.data("gallery-tag") === activeTag)) {
          imagesCollection.push(img);
        }
      });

      if (!activeImage.length || imagesCollection.length === 0) return;

      let index = imagesCollection.findIndex(img => img.attr("src") === activeImage.attr("src"));
      let nextIndex = index < imagesCollection.length - 1 ? index + 1 : 0;
      $(".lightboxImage").attr("src", imagesCollection[nextIndex].attr("src"));
    },
    createLightBox(gallery, lightboxId, navigation) {
      gallery.append(`<div class="modal fade" id="${
        lightboxId ? lightboxId : "galleryLightbox"
      }" tabindex="-1" role="dialog" aria-hidden="true">
        <div class="modal-dialog" role="document">
          <div class="modal-content">
            <div class="modal-body">
              ${
                navigation
                  ? '<div class="mg-prev" style="cursor:pointer;position:absolute;top:50%;left:-15px;background:white;z-index:10;"><</div>'
                  : '<span style="display:none;" />'
              }
              <img class="lightboxImage img-fluid" alt="Image affichée dans la modale"/>
              ${
                navigation
                  ? '<div class="mg-next" style="cursor:pointer;position:absolute;top:50%;right:-15px;background:white;z-index:10;">></div>'
                  : '<span style="display:none;" />'
              }
            </div>
          </div>
        </div>
      </div>`);
    },
    showItemTags($gallery, position, tags) {
      var tagItems =
        '<li class="nav-item"><span class="nav-link active" data-images-toggle="all">Tous</span></li>';
      $.each(tags, function(index, value) {
        tagItems += `<li class="nav-item">
          <span class="nav-link" data-images-toggle="${value}">${value}</span>
        </li>`;
      });
      var tagsRow = `<ul class="my-4 tags-bar nav nav-pills">${tagItems}</ul>`;

      if (position === "bottom") {
        $gallery.append(tagsRow);
      } else if (position === "top") {
        $gallery.prepend(tagsRow);
      }
    },
    filterByTag: function() {
      var $self = $(this);
      if ($self.hasClass("active")) return;

      // enlever active de tous les spans
      $(".tags-bar .nav-link.active").removeClass("active");
      $self.addClass("active");

      var tag = $self.data("images-toggle");

      $(".gallery-item").each(function() {
        var $img = $(this);
        var $column = $img.parents(".item-column");

        $column.hide();
        if (tag === "all" || $img.data("gallery-tag") === tag) {
          $column.show(300);
        }
      });
    }
  };
})(jQuery);
