// Globe with real coastlines (Natural Earth via world-atlas), painted on a canvas texture.
import React, { useMemo } from "react";
import * as THREE from "three";
import { feature } from "topojson-client";
import { geoEquirectangular, geoPath } from "d3-geo";
import land110 from "world-atlas/land-110m.json";
import { V3 } from "../kit/util";

export const ll2v = (lat: number, lon: number, r = 1): V3 => { const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180; return [-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th)]; };

export const Globe: React.FC<{ p?: V3; s?: number; rot?: V3; ocean?: string; land?: string }> = ({ p = [0, 0, 0], s = 1, rot = [0, 0, 0], ocean = "#12406b", land = "#5aa05a" }) => {
  const tex = useMemo(() => {
    const TW = 2048, TH = 1024; const c = document.createElement("canvas"); c.width = TW; c.height = TH; const ctx = c.getContext("2d")!;
    ctx.fillStyle = ocean; ctx.fillRect(0, 0, TW, TH);
    const geo: any = feature(land110 as any, (land110 as any).objects.land);
    const proj = geoEquirectangular().scale(TW / (2 * Math.PI)).translate([TW / 2, TH / 2]);
    ctx.fillStyle = land; ctx.strokeStyle = "#d8f0c8"; ctx.lineWidth = 1.4; ctx.beginPath(); geoPath(proj, ctx)(geo); ctx.fill(); ctx.stroke();
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.needsUpdate = true; return t;
  }, [ocean, land]);
  return (
    <group position={p} scale={s} rotation={rot}>
      <mesh><sphereGeometry args={[1, 64, 48]} /><meshStandardMaterial map={tex} roughness={0.8} /></mesh>
      <mesh scale={1.05}><sphereGeometry args={[1, 40, 30]} /><meshBasicMaterial color="#6fb8ff" transparent opacity={0.12} side={THREE.BackSide} depthWrite={false} /></mesh>
    </group>
  );
};
