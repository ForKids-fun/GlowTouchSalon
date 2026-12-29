// Glow Touch Salon JS 🌸

document.addEventListener("DOMContentLoaded", () => {

  // =====================================
  // SMOOTH SCROLLING
  // =====================================

  const buttons = document.querySelectorAll('a[href^="#"]');

  buttons.forEach(button => {
    button.addEventListener("click", event => {

      const targetId = button.getAttribute("href");
      const target = document.querySelector(targetId);

      if (target) {
        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }

    });
  });


  // =====================================
  // CUSTOMER REVIEWS
  // =====================================

  const REVIEWS_ENDPOINT =
    "https://script.google.com/macros/s/AKfycbxDjySASKMnBRak13LZyuHBfCY3wFCBJ4KRPgZpvK8jhaFHSeZSdClTatklPrC4P5dO/exec";

  const reviewsStatus = document.getElementById("reviewsStatus");
  const reviewsList = document.getElementById("reviewsList");

  function setReviewsStatus(message, type = "") {
    if (!reviewsStatus) return;

    reviewsStatus.textContent = message;
    reviewsStatus.className = "reviews-status";

    if (type) {
      reviewsStatus.classList.add(type);
    }
  }


  // =====================================
  // CREATE REVIEW CARD SAFELY
  // =====================================

  function createReviewCard(review) {

    const card = document.createElement("article");
    card.className = "review-card";

    const stars = document.createElement("div");
    stars.className = "review-stars";
    stars.setAttribute(
      "aria-label",
      `${Number(review.rating)} out of 5 stars`
    );

    const rating = Math.max(
      0,
      Math.min(5, Number(review.rating) || 0)
    );

    stars.textContent =
      "★".repeat(rating) + "☆".repeat(5 - rating);

    const service = document.createElement("p");
    service.className = "review-service";
    service.textContent = review.service || "Glow Touch Service";

    const comment = document.createElement("p");
    comment.className = "review-comment";
    comment.textContent = review.comment || "";

    const footer = document.createElement("div");
    footer.className = "review-footer";

    const displayName = document.createElement("span");
    displayName.className = "review-name";
    displayName.textContent =
      review.displayName || "Anonymous";

    footer.appendChild(displayName);

    card.appendChild(stars);
    card.appendChild(service);
    card.appendChild(comment);
    card.appendChild(footer);

    return card;
  }


  // =====================================
  // DISPLAY REVIEWS
  // =====================================

  function displayReviews(data) {

    if (!reviewsList) return;

    reviewsList.replaceChildren();

    const reviews = Array.isArray(data)
      ? data
      : data && Array.isArray(data.reviews)
        ? data.reviews
        : [];

    if (!reviews.length) {
      setReviewsStatus(
        "No customer reviews have been published yet."
      );
      return;
    }

    const fragment = document.createDocumentFragment();

    reviews.forEach(review => {

      if (!review || !Number.isFinite(Number(review.rating))) {
        return;
      }

      fragment.appendChild(createReviewCard(review));

    });

    if (!fragment.childNodes.length) {
      setReviewsStatus(
        "No customer reviews have been published yet."
      );
      return;
    }

    reviewsList.appendChild(fragment);

    setReviewsStatus(
      `${reviewsList.children.length} customer review${reviewsList.children.length === 1 ? "" : "s"}`
    );
  }


  // =====================================
  // JSONP CALLBACK
  // =====================================

  window.glowTouchReviewsCallback = function(data) {

    if (!data || data.success === false) {
      setReviewsStatus(
        "Customer reviews could not be loaded right now.",
        "error"
      );
      return;
    }

    displayReviews(data);
  };


  // =====================================
  // LOAD REVIEWS
  // =====================================

  function loadReviews() {

    if (!reviewsList || !reviewsStatus) return;

    setReviewsStatus("Loading customer reviews...");

    const existingScript = document.getElementById(
      "glowTouchReviewsScript"
    );

    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement("script");
    script.id = "glowTouchReviewsScript";

    const callbackName = "glowTouchReviewsCallback";

    script.src =
      `${REVIEWS_ENDPOINT}?mode=publicReviews&callback=${callbackName}&_=${Date.now()}`;

    script.async = true;

    script.onerror = () => {
      setReviewsStatus(
        "Customer reviews could not be loaded. Please try again later.",
        "error"
      );
    };

    document.body.appendChild(script);
  }


  // =====================================
  // START REVIEWS
  // =====================================

  loadReviews();

});
