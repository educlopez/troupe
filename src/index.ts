export { Avatar, type AvatarProps } from "./react/Avatar";
export {
  animals,
  BOT_VARIANTS,
  bots,
  botStyles,
  SHADER_VARIANTS,
  cast,
  effects,
  shaderStyles,
  people,
  troupe,
} from "./catalog";
export { BotAvatar } from "./engines/bot";
export { ShaderAvatar } from "./engines/shader";
export { FaunaAvatar } from "./engines/fauna";
export { hashCode, pickFrom, pickIndex } from "./hash";
export {
  animalPhoto,
  DEFAULT_ASSET_BASE,
  getAssetBase,
  peoplePhoto,
  resolvePhotoSrc,
  setAssetBase,
} from "./media";
export { get, memberSrc, pick, query, type Query } from "./query";
export {
  DEFAULT_PALETTE,
  type Appearance,
  type BotAppearance,
  type BotFeeling,
  type BotMaterialName,
  type BotVariant,
  type ShaderAppearance,
  type ShaderVariant,
  type FaunaAppearance,
  type FaunaSpecies,
  type Gender,
  type Kind,
  type PhotoAppearance,
  type TroupeMember,
} from "./types";
