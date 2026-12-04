/* The contract between the footer shell (FooterStage.tsx) and the lantern
   scene, the picture that plays in the footer's stage: plain DOM, CSS and
   Web Animations, built and torn down by `mount`. It is not a React
   component, so it never re-renders the shell, and it ships as its own lazy
   chunk. The scene never reaches outside the element it is given. (The
   lantern is the only scene since round 21; the plumbing for others went in
   the final review, D5, and is in git history.) */

/** What the shell hands the scene when it mounts. */
export interface FooterSceneContext {
   /** True while the site's own motion preference is Reduced. The OS
       setting is never read. */
   reduced: boolean;
   /** Call once, when the first frame is ready to be seen (art decoded,
       actors placed). The shell keeps the stage hidden until then, and
       shows it anyway after a few seconds. */
   ready(): void;
}

/** What `mount` returns. Every call must be safe at any time, including
    before the scene's own assets have loaded and after `destroy`. */
export interface FooterSceneHandle {
   /** The motion preference changed. Reduced shows one composed still:
       no loops, no timers, nothing moving. */
   setReduced(reduced: boolean): void;
   /** False while the stage is off screen or not yet shown: every timer
       holds and no animation runs. */
   setVisible(visible: boolean): void;
   /** Removes every node, listener, timer, observer and animation the
       scene made. Called when the footer unmounts. */
   destroy(): void;
}

/** Builds the scene inside `stage`, an empty positioned element that already
    has its final size (read it from layout and watch it with a
    ResizeObserver; never assume a height). Returns at once: loading and
    decoding go on inside, and end with `ctx.ready()`. */
export type FooterSceneMount = (
   stage: HTMLElement,
   ctx: FooterSceneContext,
) => FooterSceneHandle;
