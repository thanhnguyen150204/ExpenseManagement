import {
  MdOutlineShoppingBag,
  MdOutlineFastfood,
  MdOutlineHomeWork,
  MdOutlineAttachMoney,
  MdOutlineMoneyOff,
} from "react-icons/md";
import { IoCarOutline } from "react-icons/io5";
import { RiHealthBookLine } from "react-icons/ri";
import { BsGraphUpArrow, BsGraphDownArrow } from "react-icons/bs";

const ICON_MAP = {
  MdOutlineShoppingBag: <MdOutlineShoppingBag />,
  MdOutlineFastfood: <MdOutlineFastfood />,
  MdOutlineHomeWork: <MdOutlineHomeWork />,
  IoCarOutline: <IoCarOutline />,
  RiHealthBookLine: <RiHealthBookLine />,
  BsGraphUpArrow: <BsGraphUpArrow />,
  BsGraphDownArrow: <BsGraphDownArrow />,
  MdOutlineAttachMoney: <MdOutlineAttachMoney />,
  MdOutlineMoneyOff: <MdOutlineMoneyOff />,
};

export const getIcon = (iconStr, fallbackType = "expense") => {
  if (!iconStr) {
    return fallbackType === "income" ? <BsGraphUpArrow /> : <MdOutlineMoneyOff />;
  }

  // Check if it's an emoji (non-ASCII or starts with emoji range)
  const isEmoji = /\p{Emoji}/u.test(iconStr) && !/^[A-Z]/.test(iconStr);
  if (isEmoji) {
    return <span style={{ fontSize: "1.1em", lineHeight: 1 }}>{iconStr}</span>;
  }

  // Try React Icon map
  if (ICON_MAP[iconStr]) return ICON_MAP[iconStr];

  // Final fallback
  return fallbackType === "income" ? <BsGraphUpArrow /> : <MdOutlineMoneyOff />;
};

export const getCategoryStyles = (colorHex) => {
  if (!colorHex || typeof colorHex !== "string")
    return { bg: "bg-gray-100", text: "text-gray-500" };

  const hex = colorHex.toUpperCase();

  const colorMap = {
    "#10B981": { bg: "bg-green-100", text: "text-green-600" },
    "#EF4444": { bg: "bg-red-100", text: "text-red-500" },
    "#3B82F6": { bg: "bg-blue-100", text: "text-blue-500" },
    "#F59E0B": { bg: "bg-yellow-100", text: "text-yellow-600" },
    "#8B5CF6": { bg: "bg-purple-100", text: "text-purple-500" },
    "#F97316": { bg: "bg-orange-100", text: "text-orange-500" },
  };

  if (colorMap[hex]) return colorMap[hex];

  return {
    inlineBg: `${hex}20`,
    inlineText: hex,
  };
};
