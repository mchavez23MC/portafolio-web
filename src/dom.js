export const $ = (selector, parent = document) => parent.querySelector(selector);
export const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));

export const tour = $('#tour');
export const quick = $('#quick');
export const contact = $('#contact');
export const motion = matchMedia('(prefers-reduced-motion: reduce)');
export const isPaused = () => document.body.classList.contains('paused');
