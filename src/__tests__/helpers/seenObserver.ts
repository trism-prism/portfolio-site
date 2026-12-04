/* An IntersectionObserver that reports every observed element in view at
   once, for components that wait to be seen (setup.ts's stub never fires). */

export class SeenObserver {
   constructor(private readonly callback: IntersectionObserverCallback) {}
   observe(target: Element) {
      queueMicrotask(() =>
         this.callback(
            [
               {
                  target,
                  isIntersecting: true,
                  intersectionRatio: 1,
               } as IntersectionObserverEntry,
            ],
            this as unknown as IntersectionObserver,
         ),
      );
   }
   unobserve() {}
   disconnect() {}
   takeRecords() {
      return [];
   }
}
