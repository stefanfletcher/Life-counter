// Small line icons used across the app.
const s = (body) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const ICONS = {
  menu: s('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  dice: s('<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/>'),
  close: s('<path d="M6 6l12 12M18 6L6 18"/>'),
  rotate: s('<path d="M12 4v13"/><path d="M7 12l5 5 5-5"/>'),
  back: s('<path d="M15 5l-7 7 7 7"/>'),
  partner: s('<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 19c1-3 3-4 5-4s4 1 5 4M11 19c1-3 3-4 5-4s4 1 5 4"/>'),
  crown: s('<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>'),
};
