import React from "react";
import { WALL_SHARE } from "./house";

/** Стіна, плінтус і підлога кімнати. Батьківський блок має бути relative */
export default function RoomBackdrop({ wall, floor }: { wall: string; floor: string }) {
  const wallHeight = `${WALL_SHARE * 100}%`;
  return (
    <>
      <div aria-hidden="true" className="absolute inset-x-0 top-0" style={{ height: wallHeight, background: wall }} />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0" style={{ top: wallHeight, background: floor }} />
      <div aria-hidden="true" className="absolute inset-x-0 h-[1.2cqw] min-h-1 -translate-y-full bg-black/20" style={{ top: wallHeight }} />
    </>
  );
}
