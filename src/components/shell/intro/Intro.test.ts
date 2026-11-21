// @vitest-environment jsdom
// Mounts <Intro> under React StrictMode (as `next dev` does: every effect runs, cleans up and runs again) with fake timers.
import { StrictMode, act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const html = () => document.documentElement;
const overlay = () => document.querySelector('.intro-overlay');
let root: Root | null = null;
let host: HTMLElement;

async function advance(ms: number) {
  for (let done = 0; done < ms; done += 50) await act(async () => void vi.advanceTimersByTime(Math.min(50, ms - done)));
}

/** A fresh page load: the module is re-evaluated (so the one-shot decision is forgotten) but sessionStorage stays. */
async function load(url = '/') {
  await act(async () => root?.unmount());
  root = null;
  vi.resetModules();
  history.replaceState(null, '', url);
  const { Intro } = await import('./Intro');
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root!.render(createElement(StrictMode, null, createElement(Intro))));
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date'] });
  sessionStorage.clear();
  delete html().dataset.intro;
  delete html().dataset.introArrive;
  html().dataset.motion = 'full';
});
afterEach(async () => {
  await act(async () => root?.unmount());
  root = null;
  host?.remove();
  vi.useRealTimers();
});

describe('Intro under StrictMode', () => {
  it('plays through and finishes: overlay and data-intro are removed, the session flag is set', async () => {
    html().dataset.intro = 'on'; // what the head boot script sets before first paint
    await load();
    expect(overlay()).not.toBeNull();
    expect(html().dataset.intro).toBe('on');
    expect(sessionStorage.getItem('tm-intro')).toBe('1');

    await advance(2200);
    expect(overlay()).not.toBeNull();
    expect(document.querySelector('[data-intro-moth]')?.childElementCount).toBeGreaterThan(0); // the clock is running: the moth has emerged
    expect(html().dataset.intro).toBe('on');

    await advance(1700); // 3.9 s: beat 9
    expect(html().dataset.intro).toBe('landing');

    await advance(600);
    expect(overlay()).toBeNull();
    expect(html().dataset.intro).toBeUndefined();
    expect(html().dataset.introArrive).toBeUndefined();
  });

  it('?intro forces it, strips the parameter, and still plays through under StrictMode', async () => {
    sessionStorage.setItem('tm-intro', '1');
    await load('/?intro');
    expect(location.search).toBe('');
    expect(overlay()).not.toBeNull();
    await advance(4600);
    expect(overlay()).toBeNull();
    expect(html().dataset.intro).toBeUndefined();
  });

  it('skip by the button works mid-way, through landing, within 0.35 s', async () => {
    await load();
    await advance(1000);
    await act(async () => (document.querySelector('.intro-skip') as HTMLButtonElement).click());
    expect(html().dataset.intro).toBe('landing');
    await advance(350);
    expect(overlay()).toBeNull();
    expect(html().dataset.intro).toBeUndefined();
  });

  it('skip by a key works too', async () => {
    await load();
    await advance(1000);
    await act(async () => void window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' })));
    await advance(350);
    expect(overlay()).toBeNull();
    expect(html().dataset.intro).toBeUndefined();
  });

  it('a second page load in the same session renders nothing and lifts the boot hold', async () => {
    await load();
    await advance(4600);
    expect(overlay()).toBeNull();
    html().dataset.intro = 'on'; // a boot script that has not seen the flag change would still have set it
    await load(); // module reset, sessionStorage kept
    expect(overlay()).toBeNull();
    expect(html().dataset.intro).toBeUndefined();
  });

  it('Reduced motion, a hash and ?project= render nothing', async () => {
    html().dataset.motion = 'reduced';
    await load();
    expect(overlay()).toBeNull();
    html().dataset.motion = 'full';
    await load('/#about');
    expect(overlay()).toBeNull();
    await load('/?project=kiln');
    expect(overlay()).toBeNull();
    expect(sessionStorage.getItem('tm-intro')).toBeNull();
  });
});
