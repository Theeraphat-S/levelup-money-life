import React, { forwardRef } from "react";
import { GLYPHS, type GlyphName } from "./glyphData";

/**
 * The app's static icon set (IconMCP outline icons, see glyphData.ts). IconMCP has no solid style,
 * so `weight` sets stroke width and how strongly the soft tint under the outline shows:
 * regular → plain outline, bold → thicker outline, duotone → soft tint (decorative),
 * fill → stronger tint and thicker outline (active or emphasised).
 * Export names are the ones the components used before, so call sites stay as they were.
 */
export type IconWeight = "thin" | "light" | "regular" | "bold" | "fill" | "duotone";

export interface IconProps extends Omit<React.SVGAttributes<SVGSVGElement>, "color"> {
  size?: number | string;
  weight?: IconWeight;
  color?: string;
}

export type AppIconComponent = React.ForwardRefExoticComponent<IconProps & React.RefAttributes<SVGSVGElement>>;

// Stroke in 16-unit grid units (1 = 1.5px at 24px) and tint opacity per weight.
const WEIGHT: Record<IconWeight, { stroke: number; tint: number }> = {
  thin: { stroke: 0.75, tint: 0 },
  light: { stroke: 0.85, tint: 0 },
  regular: { stroke: 1, tint: 0 },
  bold: { stroke: 1.35, tint: 0 },
  duotone: { stroke: 1, tint: 0.22 },
  fill: { stroke: 1.2, tint: 0.4 },
};

export function fromGlyph(glyph: GlyphName, name: string): AppIconComponent {
  const markup = { __html: GLYPHS[glyph] };
  const Icon = forwardRef<SVGSVGElement, IconProps>(
    ({ size = "1em", weight = "regular", color = "currentColor", style, ...rest }, ref) => {
      const w = WEIGHT[weight];
      return (
        <svg
          {...rest}
          ref={ref}
          xmlns="http://www.w3.org/2000/svg"
          width={size}
          height={size}
          viewBox="0 0 16 16"
          fill="none"
          color={color}
          stroke="currentColor"
          strokeWidth={w.stroke}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ ...style, "--icon-tint": w.tint } as React.CSSProperties}
          // Static markup generated from IconMCP at build time, never user input.
          dangerouslySetInnerHTML={markup}
        />
      );
    },
  );
  Icon.displayName = name;
  return Icon;
}

export const Airplane = fromGlyph("plane", "Airplane");
export const AirplaneTilt = Airplane;
export const Archive = fromGlyph("archive", "Archive");
export const ArrowCounterClockwise = fromGlyph("rotate-ccw", "ArrowCounterClockwise");
export const ArrowDown = fromGlyph("arrow-down", "ArrowDown");
export const ArrowRight = fromGlyph("arrow-right", "ArrowRight");
export const ArrowUp = fromGlyph("arrow-up", "ArrowUp");
export const ArrowUUpLeft = fromGlyph("undo", "ArrowUUpLeft");
export const ArrowsClockwise = fromGlyph("refresh", "ArrowsClockwise");
export const ArrowsLeftRight = fromGlyph("swap-horizontal", "ArrowsLeftRight");
export const Baby = fromGlyph("baby", "Baby");
export const Bank = fromGlyph("bank", "Bank");
export const Barbell = fromGlyph("barbell", "Barbell");
export const BellRinging = fromGlyph("bell-ring", "BellRinging");
export const BookOpen = fromGlyph("book-open", "BookOpen");
export const Buildings = fromGlyph("office-block", "Buildings");
export const Bus = fromGlyph("bus", "Bus");
export const Calculator = fromGlyph("calculator", "Calculator");
export const CalendarBlank = fromGlyph("calendar", "CalendarBlank");
export const CalendarDots = fromGlyph("calendar-days", "CalendarDots");
export const Car = fromGlyph("car", "Car");
export const CaretDown = fromGlyph("chevron-down", "CaretDown");
export const CaretLeft = fromGlyph("chevron-left", "CaretLeft");
export const CaretRight = fromGlyph("chevron-right", "CaretRight");
export const ChartBar = fromGlyph("bar-chart", "ChartBar");
export const ChartLineUp = fromGlyph("line-chart", "ChartLineUp");
export const ChartPie = fromGlyph("pie-chart", "ChartPie");
export const Check = fromGlyph("check", "Check");
export const CheckCircle = fromGlyph("circle-check", "CheckCircle");
export const Circle = fromGlyph("circle", "Circle");
export const Coffee = fromGlyph("coffee", "Coffee");
export const Coins = fromGlyph("coin-stack", "Coins");
export const Command = fromGlyph("command", "Command");
export const CreditCard = fromGlyph("credit-card", "CreditCard");
export const CurrencyCircleDollar = fromGlyph("dollar-circle", "CurrencyCircleDollar");
export const Database = fromGlyph("database", "Database");
export const Desktop = fromGlyph("monitor", "Desktop");
export const DeviceMobile = fromGlyph("smartphone", "DeviceMobile");
export const Eye = fromGlyph("eye", "Eye");
export const EyeSlash = fromGlyph("eye-off", "EyeSlash");
export const FileCode = fromGlyph("file-code", "FileCode");
export const FileCsv = fromGlyph("file-spreadsheet", "FileCsv");
export const FilmSlate = fromGlyph("clapperboard", "FilmSlate");
export const Fire = fromGlyph("flame", "Fire");
export const Flame = Fire;
export const ForkKnife = fromGlyph("utensils", "ForkKnife");
export const Funnel = fromGlyph("filter", "Funnel");
export const GameController = fromGlyph("game-controller", "GameController");
export const GearSix = fromGlyph("settings", "GearSix");
export const Gift = fromGlyph("gift", "Gift");
export const GraduationCap = fromGlyph("graduation-cap", "GraduationCap");
export const HeartStraight = fromGlyph("heart", "HeartStraight");
export const Heartbeat = fromGlyph("heart-pulse", "Heartbeat");
export const House = fromGlyph("home", "House");
export const Info = fromGlyph("info", "Info");
export const Laptop = fromGlyph("laptop", "Laptop");
export const Lightbulb = fromGlyph("lightbulb", "Lightbulb");
export const LightbulbFilament = Lightbulb;
export const Lightning = fromGlyph("bolt", "Lightning");
export const ListChecks = fromGlyph("doc-checklist", "ListChecks");
export const Lock = fromGlyph("lock", "Lock");
export const MagicWand = fromGlyph("magic-wand", "MagicWand");
export const MagnifyingGlass = fromGlyph("search", "MagnifyingGlass");
export const Money = fromGlyph("banknote", "Money");
export const Moon = fromGlyph("moon", "Moon");
export const PawPrint = fromGlyph("paw", "PawPrint");
export const PencilSimple = fromGlyph("edit", "PencilSimple");
export const PiggyBank = fromGlyph("piggy-bank", "PiggyBank");
export const Plus = fromGlyph("plus", "Plus");
export const Question = fromGlyph("help", "Question");
export const Receipt = fromGlyph("receipt", "Receipt");
export const Scales = fromGlyph("scale", "Scales");
export const ShieldCheck = fromGlyph("shield-check", "ShieldCheck");
export const ShoppingBag = fromGlyph("bag", "ShoppingBag");
export const Sparkle = fromGlyph("sparkles", "Sparkle");
export const Star = fromGlyph("star", "Star");
export const Sun = fromGlyph("sun", "Sun");
export const TShirt = fromGlyph("t-shirt", "TShirt");
export const Tag = fromGlyph("tag", "Tag");
export const Target = fromGlyph("target", "Target");
export const Toolbox = fromGlyph("toolbox", "Toolbox");
export const Trash = fromGlyph("trash", "Trash");
export const TreeEvergreen = fromGlyph("tree-pine", "TreeEvergreen");
export const TrendDown = fromGlyph("trending-down", "TrendDown");
export const TrendUp = fromGlyph("trending-up", "TrendUp");
export const Trophy = fromGlyph("trophy", "Trophy");
export const UploadSimple = fromGlyph("upload", "UploadSimple");
export const Wallet = fromGlyph("wallet", "Wallet");
export const Warning = fromGlyph("alert", "Warning");
export const WarningCircle = fromGlyph("alert-circle", "WarningCircle");
export const Wrench = fromGlyph("wrench", "Wrench");
export const X = fromGlyph("close", "X");
