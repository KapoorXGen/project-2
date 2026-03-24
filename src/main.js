// Import CSS (VERY IMPORTANT in Vite)
import "./styles.css";

// Import libraries
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

// Register GSAP plugin
gsap.registerPlugin(ScrollTrigger);

// Initialize smooth scrolling (Lenis)
const lenis = new Lenis();

// Sync Lenis with ScrollTrigger
lenis.on("scroll", ScrollTrigger.update);

// GSAP ticker runs every frame (~60fps)
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});

// Disable lag smoothing for better sync
gsap.ticker.lagSmoothing(0);

// Select all cards
const cards = document.querySelectorAll(".sticky-cards .card");

const totalCards = cards.length;

// Divide scroll into equal segments
const segmentSize = 1 / totalCards;

// Card spacing and scaling values
const cardYOffset = 5;
const cardScaleStep = 0.075;

// Initial card setup (stack effect)
cards.forEach((card, i) => {
  gsap.set(card, {
    xPercent: -50,
    yPercent: -50 + i * cardYOffset,
    scale: 1 - i * cardScaleStep,
  });
});

// Scroll animation
ScrollTrigger.create({
  trigger: ".sticky-cards",
  start: "top top",
  end: `+=${window.innerHeight * 8}px`,
  pin: true,
  pinSpacing: true,
  scrub: 1,

  onUpdate: (self) => {
    const progress = self.progress;

    // Determine active card
    const activeIndex = Math.min(
      Math.floor(progress / segmentSize),
      totalCards - 1,
    );

    // Progress within current segment
    const segProgress = (progress - activeIndex * segmentSize) / segmentSize;

    cards.forEach((card, i) => {
      // Cards already passed
      if (i < activeIndex) {
        gsap.set(card, {
          yPercent: -250,
          rotationX: 35,
        });

        // Active card animation
      } else if (i === activeIndex) {
        gsap.set(card, {
          yPercent: gsap.utils.interpolate(-50, -200, segProgress),
          rotationX: gsap.utils.interpolate(0, 35, segProgress),
          scale: 1,
        });

        // Cards behind (stacked)
      } else {
        const behindIndex = i - activeIndex;

        const currentYOffset = (behindIndex - segProgress) * cardYOffset;

        const currentScale = 1 - (behindIndex - segProgress) * cardScaleStep;

        gsap.set(card, {
          yPercent: -50 + currentYOffset,
          rotationX: 0,
          scale: currentScale,
        });
      }
    });
  },
});
