import React from "react";
import { fromGlyph, type AppIconComponent, type IconProps } from "./index";
import { resolveIconKey, type IconKey } from "../../utils/iconKeys";

export { ICON_KEYS, PICKER_ICON_KEYS, SAVINGS_GOAL_ICON_KEYS, isIconKey, normalizeIconKey, resolveIconKey, type IconKey } from "../../utils/iconKeys";

/**
 * Icons that are stored as data (presets, categories, savings goals, achievements) are saved as these
 * library-free keys. Older data holds emoji or Phosphor component names; `resolveIconKey` maps them here.
 */
export const ICONS: Record<IconKey, AppIconComponent> = {
  coffee: fromGlyph("coffee", "coffee"),
  meal: fromGlyph("utensils", "meal"),
  drink: fromGlyph("milk", "drink"),
  snack: fromGlyph("cake", "snack"),
  groceries: fromGlyph("cart", "groceries"),
  shopping: fromGlyph("bag", "shopping"),
  clothing: fromGlyph("t-shirt", "clothing"),
  transit: fromGlyph("bus", "transit"),
  car: fromGlyph("car", "car"),
  ride: fromGlyph("taxi", "ride"),
  fuel: fromGlyph("fuel", "fuel"),
  airplane: fromGlyph("plane", "airplane"),
  home: fromGlyph("home", "home"),
  utilities: fromGlyph("bolt", "utilities"),
  wifi: fromGlyph("wifi", "wifi"),
  mobile: fromGlyph("smartphone", "mobile"),
  receipt: fromGlyph("receipt", "receipt"),
  health: fromGlyph("heart-pulse", "health"),
  fitness: fromGlyph("barbell", "fitness"),
  "personal-care": fromGlyph("droplet", "personal-care"),
  learning: fromGlyph("book-open", "learning"),
  education: fromGlyph("graduation-cap", "education"),
  game: fromGlyph("game-controller", "game"),
  movie: fromGlyph("clapperboard", "movie"),
  pet: fromGlyph("paw", "pet"),
  baby: fromGlyph("baby", "baby"),
  gift: fromGlyph("gift", "gift"),
  card: fromGlyph("credit-card", "card"),
  money: fromGlyph("banknote", "money"),
  coins: fromGlyph("coin-stack", "coins"),
  wallet: fromGlyph("wallet", "wallet"),
  savings: fromGlyph("piggy-bank", "savings"),
  shield: fromGlyph("shield-check", "shield"),
  device: fromGlyph("monitor", "device"),
  premium: fromGlyph("diamond", "premium"),
  tools: fromGlyph("wrench", "tools"),
  tag: fromGlyph("tag", "tag"),
  note: fromGlyph("note", "note"),
  question: fromGlyph("help", "question"),
};

/**
 * Renders a stored icon value. Unknown values that are not plain names (e.g. an emoji a user
 * entered long ago) are shown as text so nothing silently disappears.
 */
export const AppIcon: React.FC<IconProps & { name: string | null | undefined; fallback?: IconKey }> = ({
  name,
  fallback = "tag",
  ...props
}) => {
  const key = resolveIconKey(name);
  if (!key && name && !/^[A-Za-z-]+$/.test(name)) {
    return (
      <span aria-hidden className={props.className} style={{ fontSize: props.size, lineHeight: 1 }}>
        {name}
      </span>
    );
  }
  const Icon = ICONS[key ?? fallback];
  return <Icon {...props} />;
};
