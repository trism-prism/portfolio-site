import portrait from "@assets/portrait/portrait.webp";

/* The portrait (answer 1): Tristan's photo, never pixelated, mounted still in
   the octagonal stone frame (cut 24) with a 1 px slate edge, a cyan glint
   along its inner top rim, corner ticks, and a soft vignette over the outer
   15 % into the abyss, so it sits in the night without dulling skin tones.
   Decorative: the greeting beside it names him. */
const AboutPortrait = () => (
   <div className="lh-plate lh-disc lh-ticks lh-portrait" aria-hidden="true">
      <div className="lh-disc-view">
         <img
            src={portrait}
            alt=""
            width={256}
            height={256}
            draggable={false}
         />
      </div>
   </div>
);

export default AboutPortrait;
