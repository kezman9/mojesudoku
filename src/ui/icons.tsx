import type { ReactNode } from 'react';

const icon = (content: ReactNode) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    {content}
  </svg>
);

export const UNDO_ICON = icon(<path d="M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3" />);
export const ERASE_ICON = icon(<path d="m14 4 6 6-9 9H7l-4-4zM9 9l6 6M11 19h9" />);
export const NOTES_ICON = icon(<path d="m4 20 1-5L16 4l4 4L9 19zM14 6l4 4" />);
export const HINT_ICON = icon(
  <path d="M9 17c0-3-3-4-3-8a6 6 0 0 1 12 0c0 4-3 5-3 8zM10 21h4" />,
);
export const BACK_ICON = icon(<path d="m14 5-7 7 7 7" />);
