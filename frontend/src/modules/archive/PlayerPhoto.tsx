import { useEffect, useState } from "react";
import type { PlayerPhotoData } from "./types";

export function PlayerPhoto({
  name,
  photo,
  priority = false,
}: {
  name: string;
  photo?: PlayerPhotoData;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [photo?.url]);
  return (
    <span className="player-photo">
      {photo && !failed ? (
        <img
          src={photo.url}
          alt={name}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <span aria-hidden="true">
          {name
            .split(" ")
            .map((word) => word[0])
            .slice(0, 2)
            .join("")}
        </span>
      )}
    </span>
  );
}
