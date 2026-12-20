/**
 * Material Symbols icon names used across the site.
 *
 * The icon font is requested from Google Fonts with a `text=` parameter so only these glyphs
 * are downloaded. The full variable font is about 1.1 MB; this subset is a few kilobytes.
 *
 * When you add a new icon, add its name here — `npm test` fails if a name used in the code
 * is missing from this list.
 */
export const MATERIAL_ICON_NAMES = [
  "add", "ads_click", "apps", "arrow_downward", "arrow_forward", "arrow_upward", "auto_awesome", "bolt",
  "cake", "calculate", "calendar_month", "casino", "category", "check", "chevron_right", "clock", "close",
  "content_copy", "dark_mode", "devices", "download", "emoji_events", "favorite", "fullscreen", "handyman",
  "info", "light_mode", "lightbulb", "lock", "logout", "menu", "no_accounts", "play_arrow", "refresh",
  "search", "search_off", "sell", "share", "shield_lock", "shuffle", "sort_by_alpha", "straighten",
  "swap_horiz", "text_fields", "unfold_more", "users", "volume_off", "volume_up",
] as const;

export const MATERIAL_ICONS_TEXT = encodeURIComponent(MATERIAL_ICON_NAMES.join(" "));

export const MATERIAL_ICONS_CSS = `https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&text=${MATERIAL_ICONS_TEXT}&display=block`;
