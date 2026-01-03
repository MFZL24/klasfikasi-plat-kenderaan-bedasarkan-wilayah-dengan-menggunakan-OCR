(function () {
  "use strict";

  /**
   * Script bawaan kamu tetap jalan
   */
  function toggleScrolled() {
    const selectBody = document.querySelector("body");
    const selectHeader = document.querySelector("#header");
    if (
      !selectHeader.classList.contains("scroll-up-sticky") &&
      !selectHeader.classList.contains("sticky-top") &&
      !selectHeader.classList.contains("fixed-top")
    )
      return;
    window.scrollY > 100
      ? selectBody.classList.add("scrolled")
      : selectBody.classList.remove("scrolled");
  }
  document.addEventListener("scroll", toggleScrolled);
  window.addEventListener("load", toggleScrolled);

  const mobileNavToggleBtn = document.querySelector(".mobile-nav-toggle");
  function mobileNavToogle() {
    document.querySelector("body").classList.toggle("mobile-nav-active");
    mobileNavToggleBtn.classList.toggle("bi-list");
    mobileNavToggleBtn.classList.toggle("bi-x");
  }
  mobileNavToggleBtn.addEventListener("click", mobileNavToogle);

  document.querySelectorAll("#navmenu a").forEach((navmenu) => {
    navmenu.addEventListener("click", () => {
      if (document.querySelector(".mobile-nav-active")) {
        mobileNavToogle();
      }
    });
  });

  document.querySelectorAll(".navmenu .toggle-dropdown").forEach((navmenu) => {
    navmenu.addEventListener("click", function (e) {
      e.preventDefault();
      this.parentNode.classList.toggle("active");
      this.parentNode.nextElementSibling.classList.toggle("dropdown-active");
      e.stopImmediatePropagation();
    });
  });

  const preloader = document.querySelector("#preloader");
  if (preloader) {
    window.addEventListener("load", () => {
      preloader.remove();
    });
  }

  let scrollTop = document.querySelector(".scroll-top");
  function toggleScrollTop() {
    if (scrollTop) {
      window.scrollY > 100
        ? scrollTop.classList.add("active")
        : scrollTop.classList.remove("active");
    }
  }
  scrollTop.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  window.addEventListener("load", toggleScrollTop);
  document.addEventListener("scroll", toggleScrollTop);

  function aosInit() {
    AOS.init({
      duration: 600,
      easing: "ease-in-out",
      once: true,
      mirror: false,
    });
  }
  window.addEventListener("load", aosInit);

  const glightbox = GLightbox({
    selector: ".glightbox",
  });
  new PureCounter();

  function initSwiper() {
    document.querySelectorAll(".init-swiper").forEach(function (swiperElement) {
      let config = JSON.parse(
        swiperElement.querySelector(".swiper-config").innerHTML.trim()
      );

      if (swiperElement.classList.contains("swiper-tab")) {
        initSwiperWithCustomPagination(swiperElement, config);
      } else {
        new Swiper(swiperElement, config);
      }
    });
  }
  window.addEventListener("load", initSwiper);

  document
    .querySelectorAll(".faq-item h3, .faq-item .faq-toggle")
    .forEach((faqItem) => {
      faqItem.addEventListener("click", () => {
        faqItem.parentNode.classList.toggle("faq-active");
      });
    });

  window.addEventListener("load", function (e) {
    if (window.location.hash) {
      if (document.querySelector(window.location.hash)) {
        setTimeout(() => {
          let section = document.querySelector(window.location.hash);
          let scrollMarginTop = getComputedStyle(section).scrollMarginTop;
          window.scrollTo({
            top: section.offsetTop - parseInt(scrollMarginTop),
            behavior: "smooth",
          });
        }, 100);
      }
    }
  });

  let navmenulinks = document.querySelectorAll(".navmenu a");
  function navmenuScrollspy() {
    navmenulinks.forEach((navmenulink) => {
      if (!navmenulink.hash) return;
      let section = document.querySelector(navmenulink.hash);
      if (!section) return;
      let position = window.scrollY + 200;
      if (
        position >= section.offsetTop &&
        position <= section.offsetTop + section.offsetHeight
      ) {
        document
          .querySelectorAll(".navmenu a.active")
          .forEach((link) => link.classList.remove("active"));
        navmenulink.classList.add("active");
      } else {
        navmenulink.classList.remove("active");
      }
    });
  }
  window.addEventListener("load", navmenuScrollspy);
  document.addEventListener("scroll", navmenuScrollspy);

  /**
   * ============== BAGIAN TAMBAHAN UNTUK APLIKASI PREDIKSI ==============
   */
document.addEventListener("DOMContentLoaded", function () {
  const predictBtn = document.getElementById("predict-btn");
  const imageUpload = document.getElementById("image-upload");
  const predictionResult = document.getElementById("prediction-result");
  const imagePreview = document.getElementById("image-preview");

  // Tampilkan gambar preview saat pilih gambar
  imageUpload.addEventListener("change", function (e) {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function (event) {
        imagePreview.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  });

  predictBtn.addEventListener("click", function () {
    if (imageUpload.files.length > 0) {
      predictImage(imageUpload.files[0]);
    } else {
      const manualText = prompt(
        "Tidak ada gambar diupload.\nMasukkan teks secara manual untuk diprediksi:"
      );
      if (manualText && manualText.trim() !== "") {
        predictText(manualText);
      } else {
        alert("Harap upload gambar atau masukkan teks!");
      }
    }
  });

  function predictText(text) {
    fetch("/predict_text", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text }),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.error) {
          showResult("Error: " + data.error, true);
        } else {
          showResult(
            `Teks: ${text}<br>
             SVM Prediksi: <b>${data.svm_prediction}</b> (${data.svm_region})<br>
             Random Forest Prediksi: <b>${data.rf_prediction}</b> (${data.rf_region})`
          );
        }
      })
      .catch((error) => {
        showResult("Terjadi kesalahan: " + error, true);
      });
  }

  function predictImage(file) {
    const formData = new FormData();
    formData.append("image", file);

    fetch("/predict_image", {
      method: "POST",
      body: formData,
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.error) {
          showResult("Error: " + data.error, true);
        } else {
          showResult(
            `Teks hasil OCR: ${data.extracted_text}<br>
             SVM Prediksi: <b>${data.svm_prediction}</b> (${data.svm_region})<br>
             Random Forest Prediksi: <b>${data.rf_prediction}</b> (${data.rf_region})`
          );
        }
      })
      .catch((error) => {
        showResult("Terjadi kesalahan: " + error, true);
      });
  }

  function showResult(message, isError = false) {
    predictionResult.innerHTML = message;
    predictionResult.classList.remove("d-none");
    if (isError) {
      predictionResult.classList.remove("alert-info");
      predictionResult.classList.add("alert-danger");
    } else {
      predictionResult.classList.remove("alert-danger");
      predictionResult.classList.add("alert-info");
    }
  }
});
})();
