// Descriptions verified against the archive images; no event or venue is inferred.
const descriptions: Record<string, string> = {
  "bumblebee-party-studio.jpg": "Бамблби рядом с Капитаном Америкой",
  "optimus-prime-bright-room.jpg": "Оптимус Прайм рядом с Человеком-пауком",
  "iron-man-superman-bright.jpg": "Железный человек поднимает светящуюся ладонь рядом с Суперменом",
  "0ed831177d524aafaef6add9b7631821.webp": "Дед Мороз и Снегурочка в полный рост, с раскрытыми руками возле зеркала",
  "b3976bd50aa042a689f17d4e6d83be58.webp": "Дед Мороз поднимает варежку, Снегурочка позирует рядом возле зеркала",
};

// Archive photo from slider_photo_4.jpg; a replacement upload receives a new file name.
export function isLeonardoCupPhoto(url: string): boolean {
  return url.split(/[?#]/, 1)[0].endsWith("/uploads/characters/ninja-turtle/f3abbdabee544497922da8a43e6387aa.webp");
}

export function archivePhotoDescription(url: string, fallback: string): string {
  if (isLeonardoCupPhoto(url)) return "Леонардо рядом с детьми и стенкой из разноцветных стаканчиков";
  return descriptions[url.split("/").pop() || ""] || fallback;
}
