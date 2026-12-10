import { useEffect } from "react";

export default function useScrollReveal(pickupItems = null) {
  useEffect(() => {
    if (!Array.isArray(pickupItems)) return;
    window.dispatchEvent(new CustomEvent("scrapiz:pickup-cart", { detail: pickupItems.length }));
  }, [pickupItems]);

  useEffect(() => {
    const elements = document.querySelectorAll(".scroll-reveal:not([data-reveal-ready])");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });

    elements.forEach((element) => {
      element.dataset.revealReady = "true";
      observer.observe(element);
      const bounds = element.getBoundingClientRect();
      if (bounds.top < window.innerHeight && bounds.bottom > 0) {
        element.classList.add("is-visible");
        observer.unobserve(element);
      }
    });
    return () => observer.disconnect();
  }, []);
}
