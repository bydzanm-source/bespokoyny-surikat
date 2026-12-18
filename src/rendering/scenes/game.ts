// @ts-nocheck - заглушка для скопированного кода
export const itemById = () => undefined;
export const toAsset = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`;

export const sprite = (outfit = "plain", mood = "calm") => toAsset(`cave_${outfit}_${["plain", "astronomer"].includes(outfit) ? mood : "calm"}.webp`);
