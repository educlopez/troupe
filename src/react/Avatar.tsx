"use client";

import type { CSSProperties, ReactElement } from "react";
import { BotAvatar } from "../engines/bot";
import { ShaderFace } from "../engines/shader-face";
import { ShaderAvatar } from "../engines/shader";
import { FaunaAvatar } from "../engines/fauna";
import { resolvePhotoSrc } from "../media";
import { DEFAULT_PALETTE, type Appearance, type TroupeMember } from "../types";

export type AvatarProps = {
  member?: TroupeMember;
  seed?: string;
  appearance?: Appearance;
  size?: number;
  square?: boolean;
  className?: string;
  style?: CSSProperties;
  alt?: string;
  /** Overrides the member palette. Shaders and fauna read it. */
  palette?: readonly string[];
};

function resolve(
  props: AvatarProps,
): { seed: string; appearance: Appearance; label: string; palette?: readonly string[] } {
  const member = props.member;
  const seed = props.seed ?? member?.name ?? "troupe";
  const appearance = props.appearance ?? member?.appearance;
  if (!appearance) {
    throw new Error("troupe: Avatar needs a member or an appearance");
  }
  return {
    seed,
    appearance,
    label: props.alt ?? member?.name ?? seed,
    palette: props.palette ?? member?.palette,
  };
}

export function Avatar(props: AvatarProps): ReactElement {
  const { seed, appearance, label, palette } = resolve(props);
  const size = props.size ?? 40;
  const colors = palette ?? DEFAULT_PALETTE;

  if (appearance.engine === "shader") {
    return (
      <span className={props.className} style={props.style}>
        {appearance.face ? (
          <ShaderFace
            seed={seed}
            variant={appearance.variant}
            animated={appearance.animated}
            size={size}
            palette={colors}
            feeling={appearance.feeling}
            square={props.square}
            title={label}
          />
        ) : (
          <ShaderAvatar
            seed={seed}
            variant={appearance.variant}
            animated={appearance.animated}
            size={size}
            palette={colors}
            square={props.square}
            title={label}
          />
        )}
      </span>
    );
  }

  if (appearance.engine === "bot") {
    return (
      <span className={props.className} style={props.style}>
        <BotAvatar
          seed={seed}
          body={appearance.body}
          material={appearance.material}
          feeling={appearance.feeling}
          animated={appearance.animated}
          color={appearance.color}
          followPointer={appearance.followPointer}
          size={size}
          title={label}
        />
      </span>
    );
  }

  if (appearance.engine === "fauna") {
    return (
      <span className={props.className} style={props.style}>
        <FaunaAvatar
          seed={seed}
          species={appearance.species}
          size={size}
          palette={colors}
          square={props.square}
          title={label}
        />
      </span>
    );
  }

  const src = resolvePhotoSrc(appearance.src);

  return (
    <img
      src={src}
      alt={label}
      width={size}
      height={size}
      className={props.className}
      style={{
        width: size,
        height: size,
        borderRadius: props.square ? 0 : "50%",
        objectFit: "cover",
        ...props.style,
      }}
    />
  );
}
