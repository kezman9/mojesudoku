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
export const HOME_ICON = icon(<path d="m4 11 8-7 8 7v9h-5v-6H9v6H4z" />);
export const PREVIOUS_ICON = BACK_ICON;
export const NEXT_ICON = icon(<path d="m10 5 7 7-7 7" />);
export const CALENDAR_ICON = icon(<path d="M4 6h16v14H4zM4 11h16M8 3v5M16 3v5" />);
export const STATISTICS_ICON = icon(<path d="M4 20h16M7 16v-5M12 16V5M17 16V9" />);
export const SETTINGS_ICON = icon(
  <path d="M4 7h8M18 7h2M4 17h2M12 17h8M15 4.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM9 14.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z" />,
);
