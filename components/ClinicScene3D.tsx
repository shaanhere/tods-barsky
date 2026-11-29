'use client';

import React, { useMemo, useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import {
  Environment,
  Lightformer,
  RoundedBox,
  ContactShadows,
  Float,
  Html,
} from '@react-three/drei';
import * as THREE from 'three';
import {
  ARCHITECTURAL_HOTSPOTS,
  SPECIALTY_CASES,
  type CameraZoneId,
  type Lang,
  type SpecialtyId,
} from '@/lib/clinicData';

export interface ClinicScene3DProps {
  lang: Lang;
  scrollProgress: number;
  activeZoneOverride: CameraZoneId | null;
  zoneRequestTick?: number;
  activeSpecialty: SpecialtyId;
  isCaseLabFocused: boolean;
  pure3dMode: boolean;
  isZoomed?: boolean;
  onZoomChange?: (zoomed: boolean) => void;
  activeHotspotId: string | null;
  onSelectHotspot: (id: string | null) => void;
  onOpenVideo: (youtubeId: string) => void;
  isMobile?: boolean;
}

/* -------------------------------------------------------------------------- */
/* Procedural PBR Architectural Textures (100% Local, Zero Broken URLs)       */
/* -------------------------------------------------------------------------- */

function useClinicTextures(isMobile = false) {
  return useMemo(() => {
    if (typeof document === 'undefined') {
      return {
        walnut: null,
        travertine: null,
        receptionArt: null,
        receptionScreen: null,
        plaqueTex: null,
        operatoryArts: [null, null] as (THREE.CanvasTexture | null)[],
        consultArts: [null, null, null, null, null] as (
          | THREE.CanvasTexture
          | null
        )[],
      };
    }

    const finalizeTex = (canvas: HTMLCanvasElement) => {
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = isMobile ? 2 : 8;
      tex.needsUpdate = true;
      return tex;
    };

    /** Creates an HTMLCanvasElement scaled down cleanly on mobile so max dimension <= 512px while keeping drawing coordinates untouched. */
    const makeCanvas = (logicalW: number, logicalH: number) => {
      const canvas = document.createElement('canvas');
      const maxDim = Math.max(logicalW, logicalH);
      const scale = isMobile && maxDim > 512 ? 512 / maxDim : isMobile && logicalW === 512 && logicalH === 512 ? 0.5 : 1;
      canvas.width = Math.round(logicalW * scale);
      canvas.height = Math.round(logicalH * scale);
      const ctx = canvas.getContext('2d')!;
      if (scale !== 1) {
        ctx.scale(scale, scale);
      }
      return { canvas, ctx };
    };

    // Helper: Symmetrical anatomical molar (crown + twin roots)
    const traceFullToothPath = (
      ctx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      s: number
    ) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 0.68 * s);
      ctx.bezierCurveTo(
        cx - 0.22 * s,
        cy - 0.88 * s,
        cx - 0.68 * s,
        cy - 0.84 * s,
        cx - 0.72 * s,
        cy - 0.42 * s
      );
      ctx.bezierCurveTo(
        cx - 0.76 * s,
        cy - 0.05 * s,
        cx - 0.52 * s,
        cy + 0.14 * s,
        cx - 0.46 * s,
        cy + 0.28 * s
      );
      ctx.bezierCurveTo(
        cx - 0.48 * s,
        cy + 0.56 * s,
        cx - 0.4 * s,
        cy + 0.86 * s,
        cx - 0.26 * s,
        cy + 0.92 * s
      );
      ctx.bezierCurveTo(
        cx - 0.15 * s,
        cy + 0.92 * s,
        cx - 0.1 * s,
        cy + 0.52 * s,
        cx,
        cy + 0.44 * s
      );
      ctx.bezierCurveTo(
        cx + 0.1 * s,
        cy + 0.52 * s,
        cx + 0.15 * s,
        cy + 0.92 * s,
        cx + 0.26 * s,
        cy + 0.92 * s
      );
      ctx.bezierCurveTo(
        cx + 0.4 * s,
        cy + 0.86 * s,
        cx + 0.48 * s,
        cy + 0.56 * s,
        cx + 0.46 * s,
        cy + 0.28 * s
      );
      ctx.bezierCurveTo(
        cx + 0.52 * s,
        cy + 0.14 * s,
        cx + 0.76 * s,
        cy - 0.05 * s,
        cx + 0.72 * s,
        cy - 0.42 * s
      );
      ctx.bezierCurveTo(
        cx + 0.68 * s,
        cy - 0.84 * s,
        cx + 0.22 * s,
        cy - 0.88 * s,
        cx,
        cy - 0.68 * s
      );
      ctx.closePath();
    };

    // Helper: Ceramic crown cap only (for implant & bridge diagrams)
    const traceCrownCapPath = (
      ctx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      wScale: number,
      hScale: number
    ) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 0.44 * hScale);
      ctx.bezierCurveTo(
        cx - 0.22 * wScale,
        cy - 0.62 * hScale,
        cx - 0.68 * wScale,
        cy - 0.56 * hScale,
        cx - 0.66 * wScale,
        cy - 0.08 * hScale
      );
      ctx.bezierCurveTo(
        cx - 0.64 * wScale,
        cy + 0.34 * hScale,
        cx - 0.45 * wScale,
        cy + 0.48 * hScale,
        cx - 0.36 * wScale,
        cy + 0.5 * hScale
      );
      ctx.quadraticCurveTo(cx, cy + 0.56 * hScale, cx + 0.36 * wScale, cy + 0.5 * hScale);
      ctx.bezierCurveTo(
        cx + 0.45 * wScale,
        cy + 0.48 * hScale,
        cx + 0.64 * wScale,
        cy + 0.34 * hScale,
        cx + 0.66 * wScale,
        cy - 0.08 * hScale
      );
      ctx.bezierCurveTo(
        cx + 0.68 * wScale,
        cy - 0.56 * hScale,
        cx + 0.22 * wScale,
        cy - 0.62 * hScale,
        cx,
        cy - 0.44 * hScale
      );
      ctx.closePath();
    };

    // Helper: Gallery frame mat + double gold border + header/footer captions
    const drawGalleryPlate = (
      ctx: CanvasRenderingContext2D,
      w: number,
      h: number,
      bgTop: string,
      bgBot: string,
      topTag: string,
      bottomTitle: string
    ) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, bgTop);
      grad.addColorStop(1, bgBot);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle ivory museum mat border
      const pad = Math.round(Math.min(w, h) * 0.055);
      ctx.strokeStyle = 'rgba(212, 180, 117, 0.72)';
      ctx.lineWidth = Math.max(2, Math.round(w * 0.006));
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

      ctx.strokeStyle = 'rgba(253, 230, 138, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(pad + 7, pad + 7, w - (pad + 7) * 2, h - (pad + 7) * 2);

      ctx.fillStyle = '#e7cf9b';
      ctx.font = `600 ${Math.max(11, Math.round(w * 0.032))}px Inter, Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(topTag, w / 2, pad + Math.max(22, Math.round(h * 0.065)));

      ctx.fillStyle = '#f8f3e6';
      ctx.font = `600 ${Math.max(13, Math.round(w * 0.042))}px Georgia, serif`;
      ctx.fillText(bottomTitle, w / 2, h - pad - Math.max(14, Math.round(h * 0.035)));
    };

    // Helper: Threaded titanium implant + gold abutment + crown assembly
    const drawExplodedImplant = (
      ctx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      scale: number
    ) => {
      // Subtle radial glow behind tooth
      const glow = ctx.createRadialGradient(cx, cy, scale * 0.08, cx, cy, scale * 0.95);
      glow.addColorStop(0, 'rgba(212, 180, 117, 0.24)');
      glow.addColorStop(1, 'rgba(212, 180, 117, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 0.95, 0, Math.PI * 2);
      ctx.fill();

      // Crown at top
      const crownGrad = ctx.createLinearGradient(
        cx - scale * 0.4,
        cy - scale * 0.85,
        cx + scale * 0.4,
        cy - scale * 0.15
      );
      crownGrad.addColorStop(0, '#ffffff');
      crownGrad.addColorStop(0.7, '#f5efe2');
      crownGrad.addColorStop(1, '#dfd4be');
      traceCrownCapPath(ctx, cx, cy - scale * 0.52, scale * 0.56, scale * 0.46);
      ctx.fillStyle = crownGrad;
      ctx.fill();
      ctx.strokeStyle = '#d4b475';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Gold custom abutment in middle
      const abutGrad = ctx.createLinearGradient(
        cx - scale * 0.2,
        cy,
        cx + scale * 0.2,
        cy
      );
      abutGrad.addColorStop(0, '#a88238');
      abutGrad.addColorStop(0.5, '#f6df9d');
      abutGrad.addColorStop(1, '#9d762f');
      ctx.fillStyle = abutGrad;
      ctx.beginPath();
      ctx.moveTo(cx - scale * 0.12, cy - scale * 0.18);
      ctx.lineTo(cx + scale * 0.12, cy - scale * 0.18);
      ctx.lineTo(cx + scale * 0.21, cy + scale * 0.04);
      ctx.lineTo(cx + scale * 0.14, cy + scale * 0.16);
      ctx.lineTo(cx - scale * 0.14, cy + scale * 0.16);
      ctx.lineTo(cx - scale * 0.21, cy + scale * 0.04);
      ctx.closePath();
      ctx.fill();

      // Threaded titanium implant fixture at bottom
      const impGrad = ctx.createLinearGradient(
        cx - scale * 0.18,
        cy,
        cx + scale * 0.18,
        cy
      );
      impGrad.addColorStop(0, '#6d7a88');
      impGrad.addColorStop(0.48, '#e2e8f0');
      impGrad.addColorStop(1, '#5b6775');
      ctx.fillStyle = impGrad;
      ctx.beginPath();
      ctx.moveTo(cx - scale * 0.16, cy + scale * 0.24);
      ctx.lineTo(cx + scale * 0.16, cy + scale * 0.24);
      ctx.lineTo(cx + scale * 0.1, cy + scale * 0.84);
      ctx.quadraticCurveTo(cx, cy + scale * 0.9, cx - scale * 0.1, cy + scale * 0.84);
      ctx.closePath();
      ctx.fill();

      // Crisp horizontal titanium screw threads
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2.2;
      for (let t = 0; t < 6; t++) {
        const ty = cy + scale * (0.31 + t * 0.085);
        const halfW = scale * (0.175 - t * 0.01);
        ctx.beginPath();
        ctx.moveTo(cx - halfW, ty);
        ctx.lineTo(cx + halfW, ty + scale * 0.018);
        ctx.stroke();
      }
    };

    // Helper: Anterior 8-tooth Golden-Ratio Smile Arc
    const drawSmileArcBlueprint = (
      ctx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      wSpan: number,
      hSpan: number
    ) => {
      // Blueprint grid & midline
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(cx, cy - hSpan * 0.68);
      ctx.lineTo(cx, cy + hSpan * 0.68);
      ctx.moveTo(cx - wSpan * 0.56, cy);
      ctx.lineTo(cx + wSpan * 0.56, cy);
      ctx.stroke();
      ctx.setLineDash([]);

      // 8 sculpted anterior maxillary teeth (Golden Ratio widths)
      const relWidths = [0.085, 0.105, 0.125, 0.16, 0.16, 0.125, 0.105, 0.085];
      const relHeights = [0.52, 0.64, 0.72, 0.82, 0.82, 0.72, 0.64, 0.52];
      const archLift = [0.16, 0.09, 0.04, 0.0, 0.0, 0.04, 0.09, 0.16];
      const totalRel = relWidths.reduce((a, b) => a + b, 0);
      let cursorX = cx - wSpan * 0.46;
      const usableW = wSpan * 0.92;

      for (let i = 0; i < 8; i++) {
        const tw = (relWidths[i] / totalRel) * usableW;
        const th = hSpan * relHeights[i];
        const tx = cursorX + tw * 0.5;
        const ty = cy - th * 0.46 + archLift[i] * hSpan * 0.35;

        const tGrad = ctx.createLinearGradient(tx, ty - th * 0.4, tx, ty + th * 0.5);
        tGrad.addColorStop(0, '#f3ead8');
        tGrad.addColorStop(0.45, '#ffffff');
        tGrad.addColorStop(1, '#ebe2cf');

        ctx.fillStyle = tGrad;
        ctx.strokeStyle = '#d4b475';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        const rTop = tw * 0.36;
        const rBot = tw * 0.28;
        ctx.roundRect(tx - tw * 0.46, ty - th * 0.42, tw * 0.92, th * 0.88, [
          rTop,
          rTop,
          rBot,
          rBot,
        ]);
        ctx.fill();
        ctx.stroke();

        cursorX += tw;
      }

      // Golden parabolic smile curve underneath incisal edges
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - wSpan * 0.5, cy - hSpan * 0.08);
      ctx.quadraticCurveTo(cx, cy + hSpan * 0.46, cx + wSpan * 0.5, cy - hSpan * 0.08);
      ctx.stroke();
    };

    /* 1. Walnut & Travertine Architectural Base Textures */
    const { canvas: wCanvas, ctx: wCtx } = makeCanvas(512, 512);
    wCtx.fillStyle = '#462f20';
    wCtx.fillRect(0, 0, 512, 512);

    const plankCols = 8;
    const plankW = 512 / plankCols;
    for (let c = 0; c < plankCols; c++) {
      const x = c * plankW;
      wCtx.fillStyle = c % 2 === 0 ? '#4d3423' : '#3d281a';
      wCtx.fillRect(x, 0, plankW - 1.5, 512);

      for (let g = 0; g < 26; g++) {
        wCtx.fillStyle =
          g % 2 === 0 ? 'rgba(98, 68, 46, 0.24)' : 'rgba(34, 20, 12, 0.22)';
        const gx = x + ((g * 7) % (plankW - 4));
        wCtx.fillRect(gx, 0, 1.5, 512);
      }
      const jointY = ((c * 137) % 380) + 60;
      wCtx.fillStyle = 'rgba(24, 14, 8, 0.55)';
      wCtx.fillRect(x, jointY, plankW, 2);
    }
    const walnut = finalizeTex(wCanvas);
    walnut.wrapS = THREE.RepeatWrapping;
    walnut.wrapT = THREE.RepeatWrapping;
    walnut.repeat.set(5, 14);

    const { canvas: tCanvas, ctx: tCtx } = makeCanvas(256, 256);
    tCtx.fillStyle = '#f3ede2';
    tCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 65; i++) {
      tCtx.fillStyle =
        i % 2 === 0 ? 'rgba(222, 211, 193, 0.28)' : 'rgba(255, 252, 246, 0.3)';
      tCtx.fillRect(0, (i * 19) % 256, 256, 2 + (i % 4));
    }
    const travertine = finalizeTex(tCanvas);
    travertine.wrapS = THREE.RepeatWrapping;
    travertine.wrapT = THREE.RepeatWrapping;
    travertine.repeat.set(3, 2);

    /* 2. Reception Left Wall Large Gold Frame — Anatomical Tooth & Golden Ratio Art */
    const { canvas: recArtCanvas, ctx: raCtx } = makeCanvas(512, 640);
    drawGalleryPlate(
      raCtx,
      512,
      640,
      '#102238',
      '#091322',
      'SUITE 116 · PROSTHODONTICS',
      'Architecture of a Smile'
    );
    // Golden geometric compass circles behind sculpted molar
    raCtx.strokeStyle = 'rgba(212, 180, 117, 0.35)';
    raCtx.lineWidth = 2;
    raCtx.beginPath();
    raCtx.arc(256, 315, 168, 0, Math.PI * 2);
    raCtx.stroke();
    raCtx.beginPath();
    raCtx.arc(256, 315, 132, 0, Math.PI * 2);
    raCtx.stroke();
    traceFullToothPath(raCtx, 256, 318, 148);
    const toothGrad = raCtx.createLinearGradient(160, 190, 350, 450);
    toothGrad.addColorStop(0, '#ffffff');
    toothGrad.addColorStop(0.65, '#f6efe0');
    toothGrad.addColorStop(1, '#d8c7a6');
    raCtx.fillStyle = toothGrad;
    raCtx.fill();
    raCtx.strokeStyle = '#e5c687';
    raCtx.lineWidth = 3.5;
    raCtx.stroke();
    const receptionArt = finalizeTex(recArtCanvas);

    /* 3. Reception Navy Wall Widescreen Broadcast & Dental Showcase Frame */
    const { canvas: screenCanvas, ctx: scCtx } = makeCanvas(1024, 400);
    const scGrad = scCtx.createLinearGradient(0, 0, 1024, 400);
    scGrad.addColorStop(0, '#0b192c');
    scGrad.addColorStop(0.55, '#132a46');
    scGrad.addColorStop(1, '#0d1e34');
    scCtx.fillStyle = scGrad;
    scCtx.fillRect(0, 0, 1024, 400);
    scCtx.strokeStyle = 'rgba(212, 180, 117, 0.55)';
    scCtx.lineWidth = 3;
    scCtx.strokeRect(16, 16, 992, 368);

    // Left text block
    scCtx.fillStyle = '#e5c687';
    scCtx.font = '600 18px Inter, Arial, sans-serif';
    scCtx.textAlign = 'left';
    scCtx.fillText('FEATURED BROADCAST · SUITE 116 SOUTH MIAMI', 54, 88);
    scCtx.fillStyle = '#ffffff';
    scCtx.font = '600 42px Georgia, serif';
    scCtx.fillText('Todd B. Barsky, DDS, FACP', 54, 148);
    scCtx.fillStyle = '#cbd5e1';
    scCtx.font = '500 21px Inter, Arial, sans-serif';
    scCtx.fillText('Board-Certified Prosthodontics · Implants & Porcelain Esthetics', 54, 192);

    // Smile arc & exploded implant showcase on right side of screen
    drawSmileArcBlueprint(scCtx, 310, 292, 410, 115);
    drawExplodedImplant(scCtx, 815, 202, 148);
    const receptionScreen = finalizeTex(screenCanvas);

    /* 4. Reception Gold Specialist Plaque */
    const { canvas: plqCanvas, ctx: pqCtx } = makeCanvas(512, 340);
    const pqGrad = pqCtx.createLinearGradient(0, 0, 512, 340);
    pqGrad.addColorStop(0, '#e3c788');
    pqGrad.addColorStop(0.5, '#c7a25c');
    pqGrad.addColorStop(1, '#9e7a36');
    pqCtx.fillStyle = pqGrad;
    pqCtx.fillRect(0, 0, 512, 340);
    pqCtx.strokeStyle = '#1e293b';
    pqCtx.lineWidth = 5;
    pqCtx.strokeRect(18, 18, 476, 304);
    traceFullToothPath(pqCtx, 256, 108, 48);
    pqCtx.fillStyle = '#17253b';
    pqCtx.fill();
    pqCtx.fillStyle = '#0f172a';
    pqCtx.textAlign = 'center';
    pqCtx.font = '700 30px Georgia, serif';
    pqCtx.fillText('TODD BARSKY, DDS, FACP', 256, 218);
    pqCtx.font = '600 18px Inter, Arial, sans-serif';
    pqCtx.fillText('SUITE 116 · PROSTHODONTICS', 256, 258);
    const plaqueTex = finalizeTex(plqCanvas);

    /* 5. Operatory Suite Right Wall — 2 Bespoke Dental Engineering Artworks */
    const { canvas: opCanvas1, ctx: op1Ctx } = makeCanvas(512, 640);
    drawGalleryPlate(
      op1Ctx,
      512,
      640,
      '#111f33',
      '#091220',
      'PROSTHODONTIC ENGINEERING',
      'Crown · Abutment · Implant'
    );
    drawExplodedImplant(op1Ctx, 256, 325, 190);

    const { canvas: opCanvas2, ctx: op2Ctx } = makeCanvas(512, 640);
    drawGalleryPlate(
      op2Ctx,
      512,
      640,
      '#13273d',
      '#0b1726',
      'GOLDEN PROPORTION · 1.618',
      'Porcelain Smile Design'
    );
    drawSmileArcBlueprint(op2Ctx, 256, 322, 370, 210);
    const operatoryArts = [finalizeTex(opCanvas1), finalizeTex(opCanvas2)];

    /* 6. Consultation Room Back Wall — 5 Dental & Prosthodontic Specialist Visuals */
    // Frame 0: Anatomical Molar Enamel & Pulp Cross-Section
    const cf0 = document.createElement('canvas');
    cf0.width = 512;
    cf0.height = 416;
    const c0 = cf0.getContext('2d')!;
    drawGalleryPlate(
      c0,
      512,
      416,
      '#12243a',
      '#0a1524',
      'ENAMEL & ROOT ANATOMY',
      'Structural Diagnostics'
    );
    traceFullToothPath(c0, 256, 212, 112);
    c0.fillStyle = '#fbf7ee';
    c0.fill();
    c0.strokeStyle = '#d4b475';
    c0.lineWidth = 3;
    c0.stroke();
    // Inner dentin/pulp chamber highlight
    traceFullToothPath(c0, 256, 224, 58);
    c0.fillStyle = 'rgba(217, 155, 82, 0.78)';
    c0.fill();

    // Frame 1: Golden-Ratio Anterior Smile Arc Blueprint
    const cf1 = document.createElement('canvas');
    cf1.width = 512;
    cf1.height = 416;
    const c1 = cf1.getContext('2d')!;
    drawGalleryPlate(
      c1,
      512,
      416,
      '#0f2842',
      '#091829',
      'ANTERIOR SMILE ARC',
      'Esthetic Veneer Blueprint'
    );
    drawSmileArcBlueprint(c1, 256, 216, 365, 165);

    // Frame 2: Full-Arch 14-Tooth Occlusal Dental Chart
    const cf2 = document.createElement('canvas');
    cf2.width = 512;
    cf2.height = 416;
    const c2 = cf2.getContext('2d')!;
    drawGalleryPlate(
      c2,
      512,
      416,
      '#152234',
      '#0b1320',
      'MAXILLARY OCCLUSAL ARCH',
      'Bite Force Harmony'
    );
    // Draw 14 teeth in a top-down U-shaped maxillary dental arch
    for (let i = 0; i < 14; i++) {
      const u = i / 13; // 0..1 across arch
      const angle = Math.PI * (0.92 - u * 0.84); // horseshoe arc
      const rx = 126;
      const ry = 108;
      const tx = 256 - Math.cos(angle) * rx;
      const ty = 268 - Math.sin(angle) * ry;
      const isMolar = i <= 2 || i >= 11;
      const rad = isMolar ? 18 : i <= 4 || i >= 9 ? 14 : 12;
      c2.fillStyle = '#faf5e8';
      c2.strokeStyle = '#d4b475';
      c2.lineWidth = 2;
      c2.beginPath();
      c2.arc(tx, ty, rad, 0, Math.PI * 2);
      c2.fill();
      c2.stroke();
      if (isMolar) {
        c2.strokeStyle = '#94a3b8';
        c2.lineWidth = 1.4;
        c2.beginPath();
        c2.moveTo(tx - 7, ty);
        c2.lineTo(tx + 7, ty);
        c2.moveTo(tx, ty - 7);
        c2.lineTo(tx, ty + 7);
        c2.stroke();
      }
    }

    // Frame 3: American Board of Prosthodontics Seal & Tooth Crest Diploma
    const cf3 = document.createElement('canvas');
    cf3.width = 512;
    cf3.height = 416;
    const c3 = cf3.getContext('2d')!;
    c3.fillStyle = '#132438';
    c3.fillRect(0, 0, 512, 416);
    c3.fillStyle = '#f8f2e4';
    c3.fillRect(34, 30, 444, 356);
    c3.strokeStyle = '#c59f59';
    c3.lineWidth = 4;
    c3.strokeRect(46, 42, 420, 332);
    c3.fillStyle = '#132438';
    c3.textAlign = 'center';
    c3.font = '700 18px Georgia, serif';
    c3.fillText('AMERICAN BOARD OF PROSTHODONTICS', 256, 88);
    c3.font = '600 14px Inter, Arial, sans-serif';
    c3.fillStyle = '#475569';
    c3.fillText('DIPLOMATE · TODD B. BARSKY, DDS, FACP', 256, 116);
    // Gold Seal Medallion with White Tooth Emblem
    c3.fillStyle = '#d4af37';
    c3.beginPath();
    c3.arc(256, 222, 68, 0, Math.PI * 2);
    c3.fill();
    c3.strokeStyle = '#132438';
    c3.lineWidth = 3;
    c3.stroke();
    traceFullToothPath(c3, 256, 222, 42);
    c3.fillStyle = '#ffffff';
    c3.fill();
    c3.fillStyle = '#1e293b';
    c3.font = '600 15px Georgia, serif';
    c3.fillText('FELLOW · AMERICAN COLLEGE OF PROSTHODONTISTS', 256, 338);

    // Frame 4: Dual Titanium Implant 3-Unit Ceramic Bridge Visual
    const cf4 = document.createElement('canvas');
    cf4.width = 512;
    cf4.height = 416;
    const c4 = cf4.getContext('2d')!;
    drawGalleryPlate(
      c4,
      512,
      416,
      '#122438',
      '#091422',
      'FULL-MOUTH RECONSTRUCTION',
      'Implant-Supported Ceramic Bridge'
    );
    // Left & Right Implants + 3 Connected Ceramic Crowns
    drawExplodedImplant(c4, 168, 224, 96);
    drawExplodedImplant(c4, 344, 224, 96);
    traceCrownCapPath(c4, 256, 174, 54, 44);
    c4.fillStyle = '#faf5e8';
    c4.fill();
    c4.strokeStyle = '#d4b475';
    c4.lineWidth = 2.2;
    c4.stroke();

    const consultArts = [
      finalizeTex(cf0),
      finalizeTex(cf1),
      finalizeTex(cf2),
      finalizeTex(cf3),
      finalizeTex(cf4),
    ];

    return {
      walnut,
      travertine,
      receptionArt,
      receptionScreen,
      plaqueTex,
      operatoryArts,
      consultArts,
    };
  }, [isMobile]);
}

/* -------------------------------------------------------------------------- */
/* Directly Draggable 3D Ceramic Tooth, Custom Abutment & Titanium Implant    */
/* -------------------------------------------------------------------------- */

function ProsthodonticHologram3D({
  activeSpecialty,
  lang,
  isCaseLabFocused,
  pure3dMode,
  isMobile,
  onSetDraggingItem,
}: {
  activeSpecialty: SpecialtyId;
  lang: Lang;
  isCaseLabFocused: boolean;
  pure3dMode: boolean;
  isMobile: boolean;
  onSetDraggingItem: (dragging: boolean) => void;
}) {
  const rootGroup = useRef<THREE.Group>(null);
  const crownRef = useRef<THREE.Group>(null);
  const abutmentRef = useRef<THREE.Mesh>(null);
  const implantRef = useRef<THREE.Group>(null);
  const veneerShellRef = useRef<THREE.Mesh>(null);
  const alignerShellRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  const [hovered, setHovered] = useState(false);
  const isDragging = useRef(false);
  const lastPointer = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const userRotOffset = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (hovered) {
      document.body.style.cursor = isDragging.current ? 'grabbing' : 'grab';
    } else if (!isDragging.current) {
      document.body.style.cursor = '';
    }
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  const specConfig = useMemo(
    () =>
      SPECIALTY_CASES.find((s) => s.id === activeSpecialty) ??
      SPECIALTY_CASES[0],
    [activeSpecialty]
  );

  const { crownGeo, implantBodyGeo, abutmentGeo, veneerGeo } = useMemo(() => {
    const crownPts = [
      new THREE.Vector2(0.0, -0.26),
      new THREE.Vector2(0.19, -0.25),
      new THREE.Vector2(0.26, -0.14),
      new THREE.Vector2(0.31, 0.04),
      new THREE.Vector2(0.3, 0.2),
      new THREE.Vector2(0.23, 0.31),
      new THREE.Vector2(0.11, 0.34),
      new THREE.Vector2(0.0, 0.27),
    ];
    const cGeo = new THREE.LatheGeometry(crownPts, 48);
    cGeo.computeVertexNormals();

    const abutPts = [
      new THREE.Vector2(0.0, -0.22),
      new THREE.Vector2(0.09, -0.22),
      new THREE.Vector2(0.11, -0.08),
      new THREE.Vector2(0.18, 0.02),
      new THREE.Vector2(0.14, 0.18),
      new THREE.Vector2(0.0, 0.18),
    ];
    const aGeo = new THREE.LatheGeometry(abutPts, 40);
    aGeo.computeVertexNormals();

    const impPts = [
      new THREE.Vector2(0.0, -0.44),
      new THREE.Vector2(0.065, -0.42),
      new THREE.Vector2(0.095, -0.26),
      new THREE.Vector2(0.115, -0.06),
      new THREE.Vector2(0.125, 0.12),
      new THREE.Vector2(0.0, 0.12),
    ];
    const iGeo = new THREE.LatheGeometry(impPts, 40);
    iGeo.computeVertexNormals();

    const vGeo = new THREE.CylinderGeometry(
      0.325,
      0.285,
      0.52,
      36,
      1,
      true,
      -Math.PI * 0.34,
      Math.PI * 0.68
    );
    vGeo.computeVertexNormals();

    return {
      crownGeo: cGeo,
      abutmentGeo: aGeo,
      implantBodyGeo: iGeo,
      veneerGeo: vGeo,
    };
  }, []);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    (
      e.target as Element & { setPointerCapture?: (id: number) => void }
    )?.setPointerCapture?.(e.pointerId);
    isDragging.current = true;
    onSetDraggingItem(true);
    lastPointer.current = { x: e.clientX, y: e.clientY };
    if (typeof document !== 'undefined') {
      document.body.style.cursor = 'grabbing';
    }
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!isDragging.current) return;
    e.stopPropagation();
    const dx = e.clientX - lastPointer.current.x;
    const dy = e.clientY - lastPointer.current.y;
    lastPointer.current = { x: e.clientX, y: e.clientY };
    userRotOffset.current.y += dx * 0.012;
    userRotOffset.current.x = THREE.MathUtils.clamp(
      userRotOffset.current.x + dy * 0.008,
      -0.65,
      0.65
    );
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (!isDragging.current) return;
    e.stopPropagation();
    isDragging.current = false;
    onSetDraggingItem(false);
    if (typeof document !== 'undefined') {
      document.body.style.cursor = hovered ? 'grab' : '';
    }
  };

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const speed = specConfig.hologramMode === 'calm' ? 0.32 : 0.55;

    if (rootGroup.current) {
      if (!isDragging.current) {
        userRotOffset.current.y += delta * speed;
        userRotOffset.current.x = THREE.MathUtils.lerp(
          userRotOffset.current.x,
          0,
          delta * 2.2
        );
      }
      rootGroup.current.rotation.y = userRotOffset.current.y;
      rootGroup.current.rotation.x = userRotOffset.current.x;
      rootGroup.current.position.y = Math.sin(t * 1.4) * 0.03;

      const targetScale = hovered ? 1.07 : 1.0;
      rootGroup.current.scale.setScalar(
        THREE.MathUtils.lerp(rootGroup.current.scale.x, targetScale, delta * 6)
      );
    }

    const mode = specConfig.hologramMode;
    const targetCrownY =
      mode === 'implant' ? 0.46 : mode === 'reconstruct' ? 0.35 : 0.22;
    const targetAbutY =
      mode === 'implant' ? 0.02 : mode === 'reconstruct' ? -0.02 : 0.0;
    const targetImpY =
      mode === 'implant' ? -0.36 : mode === 'reconstruct' ? -0.29 : -0.22;

    if (crownRef.current) {
      crownRef.current.position.y = THREE.MathUtils.lerp(
        crownRef.current.position.y,
        targetCrownY,
        delta * 4.5
      );
    }
    if (abutmentRef.current) {
      abutmentRef.current.position.y = THREE.MathUtils.lerp(
        abutmentRef.current.position.y,
        targetAbutY,
        delta * 4.5
      );
    }
    if (implantRef.current) {
      implantRef.current.position.y = THREE.MathUtils.lerp(
        implantRef.current.position.y,
        targetImpY,
        delta * 4.5
      );
    }

    if (veneerShellRef.current) {
      const vOffset = mode === 'veneer' ? 0.15 + Math.sin(t * 2) * 0.03 : 0.01;
      const vScale = mode === 'veneer' ? 1 : 0.001;
      veneerShellRef.current.position.z = THREE.MathUtils.lerp(
        veneerShellRef.current.position.z,
        vOffset,
        delta * 5
      );
      veneerShellRef.current.scale.setScalar(
        THREE.MathUtils.lerp(veneerShellRef.current.scale.x, vScale, delta * 6)
      );
    }

    if (alignerShellRef.current) {
      const aScale = mode === 'aligner' ? 1.1 : 0.001;
      alignerShellRef.current.scale.setScalar(
        THREE.MathUtils.lerp(alignerShellRef.current.scale.x, aScale, delta * 6)
      );
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.45;
      ring1Ref.current.rotation.x = Math.PI / 2.3 + Math.sin(t * 0.7) * 0.12;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.35;
      ring2Ref.current.rotation.y = Math.cos(t * 0.6) * 0.2;
    }
  });

  return (
    <group position={[1.72, 1.36, -4.15]}>
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <sphereGeometry args={[0.88, 16, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <group rotation={[0, -0.32, 0]}>
        <RoundedBox args={[1.45, 1.72, 0.035]} radius={0.05} smoothness={4}>
          {isMobile ? (
            <meshStandardMaterial
              color="#d8e8f8"
              transparent
              opacity={hovered ? 0.32 : 0.22}
              roughness={0.12}
              metalness={0.18}
            />
          ) : (
            <meshPhysicalMaterial
              color="#d8e8f8"
              transparent
              opacity={hovered ? 0.3 : 0.22}
              roughness={0.08}
              metalness={0.1}
              transmission={0.65}
              thickness={0.4}
            />
          )}
        </RoundedBox>
        <mesh position={[0, 0.85, 0.02]}>
          <boxGeometry args={[1.38, 0.018, 0.02]} />
          <meshStandardMaterial
            color="#d4b475"
            metalness={0.85}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[0, -0.85, 0.02]}>
          <boxGeometry args={[1.38, 0.018, 0.02]} />
          <meshStandardMaterial
            color="#d4b475"
            metalness={0.85}
            roughness={0.22}
          />
        </mesh>
      </group>

      <mesh ref={ring1Ref}>
        <torusGeometry args={[0.56, 0.006, 16, 72]} />
        <meshStandardMaterial
          color={specConfig.accentHex}
          emissive={specConfig.accentHex}
          emissiveIntensity={hovered ? 1.0 : 0.65}
          metalness={0.7}
          roughness={0.2}
        />
      </mesh>
      <mesh ref={ring2Ref} rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[0.46, 0.004, 16, 64]} />
        <meshStandardMaterial
          color="#f5eedc"
          emissive="#dcc18d"
          emissiveIntensity={0.35}
          transparent
          opacity={0.75}
        />
      </mesh>

      <group ref={rootGroup}>
        <group ref={crownRef} position={[0, 0.24, 0]}>
          <mesh geometry={crownGeo} castShadow>
            {isMobile ? (
              <meshStandardMaterial
                color="#fcf9f2"
                roughness={0.14}
                metalness={0.05}
              />
            ) : (
              <meshPhysicalMaterial
                color="#fcf9f2"
                roughness={0.13}
                metalness={0.02}
                transmission={0.34}
                thickness={1.1}
                ior={1.52}
                clearcoat={1}
                clearcoatRoughness={0.08}
              />
            )}
          </mesh>
          {[
            [0.11, 0.28, 0.1],
            [-0.11, 0.28, 0.1],
            [0.1, 0.27, -0.1],
            [-0.1, 0.27, -0.1],
          ].map(([cx, cy, cz], idx) => (
            <mesh key={idx} position={[cx, cy, cz]} scale={[1, 0.72, 1]}>
              <sphereGeometry args={[0.135, 24, 24]} />
              {isMobile ? (
                <meshStandardMaterial
                  color="#fdfbf6"
                  roughness={0.14}
                  metalness={0.05}
                />
              ) : (
                <meshPhysicalMaterial
                  color="#fdfbf6"
                  roughness={0.12}
                  transmission={0.32}
                  thickness={0.9}
                  clearcoat={1}
                  clearcoatRoughness={0.08}
                />
              )}
            </mesh>
          ))}

          <mesh
            ref={veneerShellRef}
            geometry={veneerGeo}
            position={[0, 0.04, 0.02]}
            scale={0.001}
          >
            {isMobile ? (
              <meshStandardMaterial
                color="#fffdf9"
                emissive="#f5eedc"
                emissiveIntensity={0.24}
                roughness={0.1}
                metalness={0.06}
              />
            ) : (
              <meshPhysicalMaterial
                color="#fffdf9"
                emissive="#f5eedc"
                emissiveIntensity={0.24}
                roughness={0.06}
                transmission={0.48}
                thickness={0.5}
                clearcoat={1}
              />
            )}
          </mesh>

          <mesh
            ref={alignerShellRef}
            geometry={crownGeo}
            position={[0, 0.02, 0]}
            scale={0.001}
          >
            {isMobile ? (
              <meshStandardMaterial
                color="#d1fae5"
                transparent
                opacity={0.45}
                roughness={0.08}
                metalness={0.1}
              />
            ) : (
              <meshPhysicalMaterial
                color="#d1fae5"
                transparent
                opacity={0.45}
                roughness={0.05}
                transmission={0.86}
                thickness={0.35}
                ior={1.48}
                clearcoat={1}
              />
            )}
          </mesh>
        </group>

        <mesh ref={abutmentRef} geometry={abutmentGeo} position={[0, 0, 0]}>
          <meshStandardMaterial
            color="#d4b475"
            metalness={0.9}
            roughness={0.18}
          />
        </mesh>

        <group ref={implantRef} position={[0, -0.24, 0]}>
          <mesh geometry={implantBodyGeo}>
            <meshStandardMaterial
              color="#9aa6b2"
              metalness={0.92}
              roughness={0.22}
            />
          </mesh>
          {[-0.34, -0.27, -0.2, -0.13, -0.06, 0.01, 0.07].map((ty, idx) => (
            <mesh
              key={idx}
              position={[0, ty, 0]}
              rotation={[Math.PI / 2 + 0.08, 0, 0]}
            >
              <torusGeometry args={[0.095 + idx * 0.004, 0.011, 12, 32]} />
              <meshStandardMaterial
                color="#b8c2cc"
                metalness={0.94}
                roughness={0.2}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* Constant Screen-Space Size Drag Hint (NO distanceFactor / NO transform) */}
      {(isCaseLabFocused || pure3dMode) && (
        <Html
          position={[0, -0.94, 0]}
          center
          zIndexRange={[12, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="whitespace-nowrap rounded-full border border-amber-200/30 bg-slate-950/90 px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-champagne-100 md:bg-slate-950/65 md:backdrop-blur-md">
            {lang === 'en'
              ? '↻ Drag 3D Implant to Inspect'
              : '↻ Arrastre el Implante 3D'}
          </div>
        </Html>
      )}

      <pointLight
        position={[0, -0.5, 0.3]}
        intensity={hovered ? 1.25 : 0.9}
        distance={2.8}
        color={specConfig.accentHex}
      />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Constant-Size Screen-Space 3D Hotspots (24px Crisp Dots, Zero Zoom Blowup) */
/* -------------------------------------------------------------------------- */

function ArchitecturalHotspots({
  lang,
  activeHotspotId,
  onSelectHotspot,
}: {
  lang: Lang;
  activeHotspotId: string | null;
  onSelectHotspot: (id: string | null) => void;
}) {
  return (
    <>
      {ARCHITECTURAL_HOTSPOTS.map((spot) => {
        const isOpen = activeHotspotId === spot.id;
        return (
          <Html
            key={spot.id}
            position={spot.position}
            center
            zIndexRange={[15, 0]}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectHotspot(isOpen ? null : spot.id);
              }}
              aria-label={lang === 'en' ? spot.titleEn : spot.titleEs}
              title={lang === 'en' ? spot.titleEn : spot.titleEs}
              className={`hotspot-ring relative flex h-6 w-6 items-center justify-center rounded-full border transition-transform ${
                isOpen
                  ? 'scale-110 border-amber-200 bg-champagne-400 text-slate-950 shadow-md'
                  : 'border-amber-200/80 bg-slate-950/90 text-champagne-200 md:bg-slate-950/70 md:backdrop-blur-sm hover:scale-110 hover:bg-champagne-400 hover:text-slate-950'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-current" />
            </button>
          </Html>
        );
      })}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Sculpted Curved Ergonomic Dental Chair                                     */
/* -------------------------------------------------------------------------- */

function SculptedDentalChair({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  const armCurve = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.25, -0.35),
      new THREE.Vector3(0, 0.42, -0.15),
      new THREE.Vector3(0, 0.4, 0.25),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.032, 16, false);
  }, []);

  const lightArmCurve = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.55, 0.1, -0.35),
      new THREE.Vector3(-0.62, 1.15, -0.3),
      new THREE.Vector3(-0.25, 1.65, -0.05),
      new THREE.Vector3(0.0, 1.52, 0.22),
    ]);
    return new THREE.TubeGeometry(curve, 32, 0.026, 16, false);
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.04, -0.05]} receiveShadow>
        <cylinderGeometry args={[0.38, 0.44, 0.08, 36]} />
        <meshPhysicalMaterial
          color="#f4f1ea"
          roughness={0.22}
          clearcoat={0.6}
        />
      </mesh>
      <mesh position={[0, 0.26, -0.08]} rotation={[0.18, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.2, 0.42, 32]} />
        <meshPhysicalMaterial
          color="#efebe2"
          roughness={0.25}
          clearcoat={0.5}
        />
      </mesh>

      <RoundedBox
        args={[0.58, 0.11, 0.68]}
        radius={0.052}
        smoothness={6}
        position={[0, 0.48, 0.12]}
        rotation={[-0.06, 0, 0]}
        castShadow
      >
        <meshPhysicalMaterial
          color="#c6b7a4"
          roughness={0.38}
          clearcoat={0.14}
          clearcoatRoughness={0.4}
        />
      </RoundedBox>

      <RoundedBox
        args={[0.52, 0.095, 0.56]}
        radius={0.045}
        smoothness={6}
        position={[0, 0.36, 0.66]}
        rotation={[0.38, 0, 0]}
        castShadow
      >
        <meshPhysicalMaterial
          color="#c6b7a4"
          roughness={0.38}
          clearcoat={0.14}
        />
      </RoundedBox>

      <RoundedBox
        args={[0.62, 0.72, 0.11]}
        radius={0.054}
        smoothness={6}
        position={[0, 0.78, -0.34]}
        rotation={[-0.52, 0, 0]}
        castShadow
      >
        <meshPhysicalMaterial
          color="#c6b7a4"
          roughness={0.38}
          clearcoat={0.14}
        />
      </RoundedBox>

      <RoundedBox
        args={[0.28, 0.22, 0.09]}
        radius={0.045}
        smoothness={6}
        position={[0, 1.15, -0.58]}
        rotation={[-0.42, 0, 0]}
        castShadow
      >
        <meshPhysicalMaterial
          color="#cfc2b0"
          roughness={0.35}
          clearcoat={0.18}
        />
      </RoundedBox>

      <mesh geometry={armCurve} position={[0.32, 0.3, 0]}>
        <meshStandardMaterial color="#dfd9ce" roughness={0.3} metalness={0.2} />
      </mesh>
      <mesh geometry={armCurve} position={[-0.32, 0.3, 0]}>
        <meshStandardMaterial color="#dfd9ce" roughness={0.3} metalness={0.2} />
      </mesh>

      <mesh geometry={lightArmCurve} position={[0, 0.35, 0]}>
        <meshStandardMaterial
          color="#f2efe9"
          roughness={0.22}
          metalness={0.18}
        />
      </mesh>
      <group position={[0, 1.84, 0.22]} rotation={[0.55, 0, 0]}>
        <RoundedBox args={[0.32, 0.06, 0.2]} radius={0.028} smoothness={4}>
          <meshStandardMaterial
            color="#f7f5f0"
            roughness={0.2}
            metalness={0.15}
          />
        </RoundedBox>
        <mesh position={[0, -0.032, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.24, 0.13]} />
          <meshBasicMaterial color="#fffaf0" />
        </mesh>
      </group>

      <group position={[-0.78, 0, -0.18]}>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.24, 0.26, 0.04, 24]} />
          <meshStandardMaterial
            color="#9aa3ad"
            metalness={0.85}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[0, 0.26, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.42, 16]} />
          <meshStandardMaterial
            color="#cbd5e1"
            metalness={0.9}
            roughness={0.18}
          />
        </mesh>
        <mesh position={[0, 0.48, 0]} scale={[1, 0.35, 1]}>
          <sphereGeometry args={[0.21, 28, 20]} />
          <meshPhysicalMaterial color="#c6b7a4" roughness={0.38} />
        </mesh>
      </group>
    </group>
  );
}

function OrchidArrangement({
  position,
}: {
  position: [number, number, number];
}) {
  const stemCurve = useMemo(() => {
    return new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.14, 0),
        new THREE.Vector3(0.03, 0.34, 0.02),
        new THREE.Vector3(-0.02, 0.5, 0.05),
        new THREE.Vector3(-0.08, 0.58, 0.08),
      ]),
      20,
      0.008,
      10,
      false
    );
  }, []);

  return (
    <group position={position}>
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.09, 0.065, 0.18, 24]} />
        <meshPhysicalMaterial
          color="#f7f3eb"
          roughness={0.18}
          clearcoat={0.7}
        />
      </mesh>
      <mesh geometry={stemCurve}>
        <meshStandardMaterial color="#3f6244" roughness={0.6} />
      </mesh>
      {[
        [-0.03, 0.51, 0.06],
        [-0.06, 0.56, 0.08],
        [-0.09, 0.59, 0.09],
      ].map(([bx, by, bz], i) => (
        <mesh key={i} position={[bx, by, bz]} scale={[1.2, 0.9, 0.5]}>
          <sphereGeometry args={[0.032, 16, 16]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Full 3-Zone Architectural Interior Walkthrough                             */
/* -------------------------------------------------------------------------- */

function Suite116Architecture({
  activeSpecialty,
  lang,
  scrollProgress,
  isCaseLabFocused,
  pure3dMode,
  isMobile,
  activeHotspotId,
  onSelectHotspot,
  onOpenVideo,
  onSetDraggingItem,
}: {
  activeSpecialty: SpecialtyId;
  lang: Lang;
  scrollProgress: number;
  isCaseLabFocused: boolean;
  pure3dMode: boolean;
  isMobile: boolean;
  activeHotspotId: string | null;
  onSelectHotspot: (id: string | null) => void;
  onOpenVideo: (youtubeId: string) => void;
  onSetDraggingItem: (dragging: boolean) => void;
}) {
  const {
    walnut,
    travertine,
    receptionArt,
    receptionScreen,
    plaqueTex,
    operatoryArts,
    consultArts,
  } = useClinicTextures(isMobile);
  const isCalm = activeSpecialty === 'sedation';

  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, -4.5]}
        receiveShadow
        onClick={() => onSelectHotspot(null)}
      >
        <planeGeometry args={[12, 26]} />
        <meshStandardMaterial
          map={walnut}
          color="#694b36"
          roughness={0.36}
          metalness={0.05}
        />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.05, -4.5]}>
        <planeGeometry args={[12, 26]} />
        <meshStandardMaterial color="#f6f2ea" roughness={0.85} />
      </mesh>
      {[3.8, 0.8, -3.6, -7.2, -11.4].map((cz, idx) => (
        <mesh
          key={idx}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0.3, 3.03, cz]}
        >
          <planeGeometry args={[1.8, 1.3]} />
          <meshBasicMaterial color={isCalm ? '#ffedd5' : '#fffaf0'} />
        </mesh>
      ))}

      <mesh position={[-4.2, 1.52, -4.5]} receiveShadow>
        <boxGeometry args={[0.2, 3.1, 26]} />
        <meshStandardMaterial
          map={travertine}
          color="#efe9dd"
          roughness={0.78}
        />
      </mesh>
      <mesh position={[4.2, 1.52, -4.5]} receiveShadow>
        <boxGeometry args={[0.2, 3.1, 26]} />
        <meshStandardMaterial
          map={travertine}
          color="#efe9dd"
          roughness={0.78}
        />
      </mesh>

      <mesh position={[-4.08, 0.06, -4.5]}>
        <boxGeometry args={[0.04, 0.12, 26]} />
        <meshStandardMaterial color="#fbf9f5" roughness={0.4} />
      </mesh>
      <mesh position={[4.08, 0.06, -4.5]}>
        <boxGeometry args={[0.04, 0.12, 26]} />
        <meshStandardMaterial color="#fbf9f5" roughness={0.4} />
      </mesh>

      {/* ZONE 1: South Miami Boutique Reception & Glass Entry */}
      <group position={[0, 0, 2.2]}>
        <RoundedBox
          args={[3.9, 2.85, 0.24]}
          radius={0.04}
          smoothness={4}
          position={[1.55, 1.44, -0.9]}
          receiveShadow
        >
          <meshStandardMaterial color="#182e4c" roughness={0.55} />
        </RoundedBox>

        {/* White Framed Reception Dental Showcase Screen on Navy Wall with Clickable CBS Feature Cue */}
        <RoundedBox
          args={[1.95, 0.86, 0.28]}
          radius={0.02}
          smoothness={3}
          position={[1.55, 1.58, -0.89]}
        >
          <meshStandardMaterial color="#fbf9f5" roughness={0.3} />
        </RoundedBox>
        <mesh
          position={[1.55, 1.58, -0.735]}
          onClick={(e) => {
            e.stopPropagation();
            onOpenVideo('-6y7QPxJXUQ');
          }}
        >
          <planeGeometry args={[1.78, 0.7]} />
          <meshStandardMaterial
            map={receptionScreen}
            emissive="#10233b"
            emissiveIntensity={0.32}
            roughness={0.22}
          />
        </mesh>

        {/* Constant Screen-Space Reception Wall Screen Cue (Visible in Reception Zone or Pure 3D Tour) */}
        {(scrollProgress < 0.22 || pure3dMode) && (
          <Html position={[1.55, 1.26, -0.71]} center zIndexRange={[14, 0]}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenVideo('-6y7QPxJXUQ');
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-200/50 bg-slate-950/90 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-champagne-100 shadow-md transition hover:scale-105 hover:border-amber-200 hover:bg-champagne-400 hover:text-slate-950 md:bg-slate-950/75 md:backdrop-blur-md"
            >
              <span>▶</span>
              <span>
                {lang === 'en'
                  ? 'CBS Sunday Morning · Watch Dr. Barsky'
                  : 'CBS Sunday Morning · Ver al Dr. Barsky'}
              </span>
            </button>
          </Html>
        )}

        <group position={[-0.08, 1.62, -0.77]}>
          <RoundedBox args={[0.52, 0.34, 0.03]} radius={0.01}>
            <meshStandardMaterial
              color="#d4b475"
              metalness={0.86}
              roughness={0.24}
            />
          </RoundedBox>
          <mesh position={[0, 0, 0.017]}>
            <planeGeometry args={[0.49, 0.31]} />
            <meshStandardMaterial
              map={plaqueTex}
              metalness={0.55}
              roughness={0.3}
            />
          </mesh>
        </group>

        <group position={[1.55, 0, 0.35]}>
          <RoundedBox
            args={[2.35, 1.04, 0.68]}
            radius={0.06}
            smoothness={5}
            position={[0, 0.52, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              map={travertine}
              color="#f6f1e7"
              roughness={0.28}
            />
          </RoundedBox>
          <mesh position={[0, 0.06, 0]}>
            <boxGeometry args={[2.22, 0.12, 0.58]} />
            <meshStandardMaterial color="#251d1a" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.92, 0.345]}>
            <boxGeometry args={[2.1, 0.022, 0.015]} />
            <meshStandardMaterial
              color="#d4b475"
              metalness={0.88}
              roughness={0.2}
            />
          </mesh>
          <OrchidArrangement position={[0.78, 1.04, 0.05]} />
        </group>

        {[1.65, 2.65].map((lz, idx) => (
          <group
            key={idx}
            position={[3.35, 0, lz]}
            rotation={[0, -Math.PI / 2, 0]}
          >
            <RoundedBox
              args={[0.72, 0.36, 0.68]}
              radius={0.07}
              smoothness={5}
              position={[0, 0.32, 0]}
              castShadow
            >
              <meshStandardMaterial color="#9aa0a8" roughness={0.68} />
            </RoundedBox>
            <RoundedBox
              args={[0.72, 0.52, 0.14]}
              radius={0.06}
              smoothness={5}
              position={[0, 0.64, -0.27]}
              rotation={[-0.12, 0, 0]}
              castShadow
            >
              <meshStandardMaterial color="#a3a9b2" roughness={0.65} />
            </RoundedBox>
          </group>
        ))}

        <group position={[-4.06, 1.65, 1.1]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <boxGeometry args={[1.18, 1.48, 0.04]} />
            <meshStandardMaterial
              color="#cbb07a"
              metalness={0.75}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0, 0, 0.024]}>
            <planeGeometry args={[1.06, 1.36]} />
            <meshStandardMaterial map={receptionArt} roughness={0.38} />
          </mesh>
        </group>

        <group position={[-2.65, 1.45, -0.9]}>
          <mesh>
            <boxGeometry args={[1.25, 2.75, 0.06]} />
            {isMobile ? (
              <meshStandardMaterial
                color="#eef5f9"
                transparent
                opacity={0.34}
                roughness={0.18}
                metalness={0.12}
              />
            ) : (
              <meshPhysicalMaterial
                color="#eef5f9"
                roughness={0.15}
                transmission={0.76}
                thickness={0.3}
              />
            )}
          </mesh>
        </group>
      </group>

      {/* ZONE 2: Prosthodontic Precision Suite & Smile Lab */}
      <group position={[0, 0, -4.2]}>
        <group position={[0.45, 0, -2.15]}>
          <RoundedBox
            args={[3.3, 0.88, 0.62]}
            radius={0.02}
            position={[0, 0.44, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color="#241c19" roughness={0.45} />
          </RoundedBox>
          <RoundedBox
            args={[3.36, 0.05, 0.66]}
            radius={0.012}
            position={[0, 0.89, 0]}
          >
            <meshPhysicalMaterial
              color="#f9f7f2"
              roughness={0.15}
              clearcoat={0.6}
            />
          </RoundedBox>
          <RoundedBox
            args={[3.3, 0.78, 0.38]}
            radius={0.02}
            position={[0, 2.15, -0.11]}
            castShadow
          >
            <meshStandardMaterial color="#28201c" roughness={0.44} />
          </RoundedBox>
          {[-1.1, -0.38, 0.38, 1.1].map((hx, idx) => (
            <mesh key={idx} position={[hx, 1.9, 0.09]}>
              <cylinderGeometry args={[0.008, 0.008, 0.16, 12]} />
              <meshStandardMaterial
                color="#d4d8dd"
                metalness={0.9}
                roughness={0.2}
              />
            </mesh>
          ))}
        </group>

        {[2.75, 3.55].map((az, idx) => (
          <group
            key={idx}
            position={[4.06, 1.72, -az + 2.5]}
            rotation={[0, -Math.PI / 2, 0]}
          >
            <mesh>
              <boxGeometry args={[0.66, 0.82, 0.03]} />
              <meshStandardMaterial
                color="#cbb07a"
                metalness={0.7}
                roughness={0.3}
              />
            </mesh>
            <mesh position={[0, 0, 0.018]}>
              <planeGeometry args={[0.56, 0.72]} />
              <meshStandardMaterial
                map={operatoryArts[idx]}
                roughness={0.36}
              />
            </mesh>
          </group>
        ))}

        <SculptedDentalChair position={[0.35, 0, 0.15]} rotationY={0.28} />

        <group position={[-2.95, 0, -0.65]}>
          <RoundedBox
            args={[1.8, 2.75, 0.08]}
            radius={0.02}
            position={[0, 1.38, 1.15]}
          >
            {isMobile ? (
              <meshStandardMaterial
                color="#edf4f8"
                transparent
                opacity={0.36}
                roughness={0.18}
                metalness={0.12}
              />
            ) : (
              <meshPhysicalMaterial
                color="#edf4f8"
                roughness={0.14}
                transmission={0.74}
                thickness={0.25}
              />
            )}
          </RoundedBox>
          <RoundedBox
            args={[0.42, 2.1, 1.35]}
            radius={0.02}
            position={[-0.85, 1.08, 0]}
          >
            <meshStandardMaterial color="#231c19" roughness={0.48} />
          </RoundedBox>
          {[0.65, 1.05, 1.45, 1.85].map((sy, idx) => (
            <group key={idx} position={[-0.75, sy, 0]}>
              <mesh>
                <boxGeometry args={[0.28, 0.025, 1.2]} />
                <meshStandardMaterial
                  color="#f5eedc"
                  emissive="#fff3d6"
                  emissiveIntensity={0.25}
                />
              </mesh>
              {[-0.36, 0, 0.36].map((mz, mIdx) => (
                <mesh
                  key={mz + mIdx}
                  position={[0.04, 0.05, mz]}
                  rotation={[Math.PI / 2, 0, Math.PI / 2]}
                >
                  <torusGeometry args={[0.065, 0.024, 12, 20, Math.PI]} />
                  <meshStandardMaterial color="#fbf8f1" roughness={0.25} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      </group>

      <ProsthodonticHologram3D
        activeSpecialty={activeSpecialty}
        lang={lang}
        isCaseLabFocused={isCaseLabFocused}
        pure3dMode={pure3dMode}
        isMobile={isMobile}
        onSetDraggingItem={onSetDraggingItem}
      />

      {/* ZONE 3: Private Consultation & Smile Design Lounge */}
      <group position={[0, 0, -11.2]}>
        <mesh position={[0, 1.52, -2.85]} receiveShadow>
          <boxGeometry args={[8.4, 3.1, 0.2]} />
          <meshStandardMaterial
            map={travertine}
            color="#eee7da"
            roughness={0.75}
          />
        </mesh>
        <group position={[-1.45, 1.55, -2.73]}>
          {/* Architectural walnut window casing & mullions around frosted botanical garden window */}
          <mesh position={[0, 0, -0.008]}>
            <boxGeometry args={[2.62, 2.37, 0.03]} />
            <meshStandardMaterial color="#3c2b1f" roughness={0.45} />
          </mesh>
          <mesh>
            <planeGeometry args={[2.5, 2.25]} />
            <meshBasicMaterial color="#d4e7cf" />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[2.5, 2.25]} />
            <meshPhysicalMaterial
              color="#fffcf5"
              transparent
              opacity={0.38}
              roughness={0.35}
            />
          </mesh>
          {/* Slim bronze window mullions */}
          <mesh position={[-0.42, 0, 0.026]}>
            <boxGeometry args={[0.03, 2.25, 0.018]} />
            <meshStandardMaterial color="#4a3728" roughness={0.4} />
          </mesh>
          <mesh position={[0.42, 0, 0.026]}>
            <boxGeometry args={[0.03, 2.25, 0.018]} />
            <meshStandardMaterial color="#4a3728" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.25, 0.026]}>
            <boxGeometry args={[2.5, 0.028, 0.018]} />
            <meshStandardMaterial color="#4a3728" roughness={0.4} />
          </mesh>
          <Float speed={1.2} rotationIntensity={0.04} floatIntensity={0.05}>
            <group position={[-0.4, -0.3, 0.005]}>
              <mesh position={[0, 0.2, 0]} scale={[1.4, 2.1, 0.2]}>
                <sphereGeometry args={[0.38, 16, 16]} />
                <meshBasicMaterial color="#5d8760" />
              </mesh>
              <mesh position={[0.75, 0.4, 0]} scale={[1.2, 1.8, 0.2]}>
                <sphereGeometry args={[0.34, 16, 16]} />
                <meshBasicMaterial color="#709b72" />
              </mesh>
            </group>
          </Float>
        </group>

        {[
          [0.95, 1.95],
          [1.62, 1.95],
          [2.29, 1.95],
          [1.28, 1.32],
          [1.95, 1.32],
        ].map(([dx, dy], idx) => (
          <group key={idx} position={[dx, dy, -2.73]}>
            <mesh>
              <boxGeometry args={[0.52, 0.44, 0.028]} />
              <meshStandardMaterial
                color="#cbb07a"
                metalness={0.75}
                roughness={0.26}
              />
            </mesh>
            <mesh position={[0, 0, 0.016]}>
              <planeGeometry args={[0.45, 0.37]} />
              <meshStandardMaterial
                map={consultArts[idx]}
                roughness={0.35}
              />
            </mesh>
          </group>
        ))}

        <group position={[0.45, 0, -0.85]} rotation={[0, -0.22, 0]}>
          <RoundedBox
            args={[2.15, 0.055, 0.88]}
            radius={0.024}
            smoothness={5}
            position={[0, 0.76, 0]}
            castShadow
          >
            <meshPhysicalMaterial
              color="#fbfaf7"
              roughness={0.1}
              clearcoat={0.9}
            />
          </RoundedBox>
          {[-0.88, 0.88].map((lx, i) => (
            <RoundedBox
              key={i}
              args={[0.07, 0.74, 0.72]}
              radius={0.015}
              position={[lx, 0.37, 0]}
            >
              <meshStandardMaterial
                color="#d6d3cd"
                metalness={0.55}
                roughness={0.3}
              />
            </RoundedBox>
          ))}
          <OrchidArrangement position={[-0.72, 0.79, -0.18]} />
        </group>

        {[-0.15, 0.82].map((cx, idx) => (
          <group
            key={idx}
            position={[cx, 0, 0.25]}
            rotation={[0, Math.PI - 0.22, 0]}
          >
            <RoundedBox
              args={[0.58, 0.09, 0.54]}
              radius={0.04}
              position={[0, 0.44, 0]}
              castShadow
            >
              <meshStandardMaterial color="#3b424c" roughness={0.65} />
            </RoundedBox>
            <RoundedBox
              args={[0.58, 0.44, 0.09]}
              radius={0.04}
              position={[0, 0.68, -0.23]}
              rotation={[-0.14, 0, 0]}
              castShadow
            >
              <meshStandardMaterial color="#3b424c" roughness={0.65} />
            </RoundedBox>
            {[-0.28, 0.28].map((ax, aIdx) => (
              <RoundedBox
                key={aIdx}
                args={[0.045, 0.035, 0.46]}
                radius={0.012}
                position={[ax, 0.58, -0.02]}
              >
                <meshStandardMaterial color="#5c3d28" roughness={0.4} />
              </RoundedBox>
            ))}
          </group>
        ))}
      </group>

      {/* Constant 24px Screen-Space 3D Hotspots (Tooltip rendered in fixed bottom-right toast) */}
      <ArchitecturalHotspots
        lang={lang}
        activeHotspotId={activeHotspotId}
        onSelectHotspot={onSelectHotspot}
      />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Interactive Camera Rig                                                     */
/* -------------------------------------------------------------------------- */

const ZONE_WAYPOINTS: Record<
  CameraZoneId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  reception: {
    pos: [-1.45, 1.56, 5.25],
    target: [1.55, 1.34, 1.85],
  },
  suite: {
    pos: [-1.35, 1.6, -1.55],
    target: [1.38, 1.28, -4.15],
  },
  lab: {
    pos: [0.85, 1.58, -2.15],
    target: [-2.85, 1.32, -4.75],
  },
  consultation: {
    pos: [1.45, 1.56, -7.85],
    target: [-0.55, 1.28, -11.85],
  },
};

/* Interior-centered Pure 3D Tour waypoints for natural 360° room exploration */
const PURE_3D_WAYPOINTS: Record<
  CameraZoneId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  reception: {
    pos: [-1.15, 1.56, 4.35],
    target: [0.85, 1.34, 2.15],
  },
  suite: {
    pos: [-1.35, 1.58, -1.85],
    target: [0.65, 1.28, -4.05],
  },
  lab: {
    pos: [0.95, 1.56, -2.55],
    target: [-1.95, 1.32, -4.55],
  },
  consultation: {
    pos: [1.25, 1.56, -8.35],
    target: [-0.25, 1.28, -11.35],
  },
};

function clampInsideSuite116(pt: THREE.Vector3, isCamera: boolean) {
  pt.x = THREE.MathUtils.clamp(pt.x, -3.72, 3.72);
  pt.y = THREE.MathUtils.clamp(pt.y, isCamera ? 0.72 : 0.35, isCamera ? 2.48 : 2.55);
  pt.z = THREE.MathUtils.clamp(pt.z, -13.45, 6.15);

  if (!isCamera) return;

  // Keep camera smoothly clear of interior partition walls while leaving hallway openings walkable
  // 1. Reception navy partition wall (world z ~ 1.30, x = -0.45..3.55)
  if (pt.x > -0.52 && pt.x < 3.68 && pt.z > 0.96 && pt.z < 1.64) {
    const distFront = 1.64 - pt.z;
    const distBack = pt.z - 0.96;
    const distHall = pt.x - -0.52;
    if (distHall < distFront && distHall < distBack) {
      pt.x = -0.52;
    } else if (distFront <= distBack) {
      pt.z = 1.64;
    } else {
      pt.z = 0.96;
    }
  }

  // 2. Reception glass entry partition (world z ~ 1.30, x = -3.30..-2.00)
  if (pt.x > -3.38 && pt.x < -1.94 && pt.z > 1.06 && pt.z < 1.54) {
    pt.z = 1.54 - pt.z <= pt.z - 1.06 ? 1.54 : 1.06;
  }

  // 3. Prosthodontic suite cabinetry partition (world z ~ -6.35, x = -1.20..2.10)
  if (pt.x > -1.32 && pt.x < 2.22 && pt.z > -6.78 && pt.z < -5.92) {
    pt.z = -5.92 - pt.z <= pt.z - -6.78 ? -5.92 : -6.78;
  }
}

function CameraRig({
  scrollProgress,
  activeZoneOverride,
  activeSpecialty,
  isCaseLabFocused,
  pure3dMode,
  isZoomed = false,
  onZoomChange,
  activeHotspotId,
  isDraggingItem,
}: ClinicScene3DProps & {
  isDraggingItem: boolean;
}) {
  const { camera, scene, size, gl } = useThree();
  const currentPos = useRef(new THREE.Vector3(-1.45, 1.56, 5.25));
  const currentTarget = useRef(new THREE.Vector3(1.55, 1.34, 1.85));

  const mouseNorm = useRef({ x: 0, y: 0 });
  const isCanvasDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const pointerDownPos = useRef({ x: 0, y: 0, time: 0 });
  const lastTapRef = useRef({ x: 0, y: 0, time: 0 });
  const lastZoomTriggerTimeRef = useRef(0);
  const dragLookOffset = useRef({ yaw: 0, pitch: 0 });

  const scrollProgressRef = useRef(scrollProgress);
  scrollProgressRef.current = scrollProgress;
  const prevScrollRef = useRef(scrollProgress);

  const zoomStateRef = useRef({
    active: false,
    pos: new THREE.Vector3(-1.15, 1.56, 3.5),
    target: new THREE.Vector3(1.2, 1.4, 1.5),
    startScroll: 0,
  });

  const raycasterRef = useRef(new THREE.Raycaster());
  const ndcVecRef = useRef(new THREE.Vector2());
  const lookDirVec = useRef(new THREE.Vector3());

  const isMobile = size.width < 768;

  // Keep internal zoomStateRef synced when parent resets isZoomed (e.g. Esc or Reset Zoom pill)
  useEffect(() => {
    if (!isZoomed && zoomStateRef.current.active) {
      zoomStateRef.current.active = false;
    }
  }, [isZoomed]);

  // Smooth Catmull-Rom 3D walkthrough spline curves built per active specialty
  const { posSpline, targetSpline } = useMemo(() => {
    const spec =
      SPECIALTY_CASES.find((s) => s.id === activeSpecialty) ??
      SPECIALTY_CASES[0];

    const pCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(...ZONE_WAYPOINTS.reception.pos),
        new THREE.Vector3(...spec.cameraOffset.pos),
        new THREE.Vector3(0.85, 1.58, -2.25),
        new THREE.Vector3(1.45, 1.56, -7.85),
        new THREE.Vector3(-0.85, 1.6, -8.55),
        new THREE.Vector3(1.35, 1.6, -7.55),
      ],
      false,
      'catmullrom',
      0.45
    );

    const tCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(...ZONE_WAYPOINTS.reception.target),
        new THREE.Vector3(...spec.cameraOffset.target),
        new THREE.Vector3(-2.65, 1.32, -4.65),
        new THREE.Vector3(-0.65, 1.32, -11.85),
        new THREE.Vector3(1.45, 1.58, -13.85),
        new THREE.Vector3(0.35, 1.42, -12.65),
      ],
      false,
      'catmullrom',
      0.45
    );

    return { posSpline: pCurve, targetSpline: tCurve };
  }, [activeSpecialty]);

  // Double-tap / Double-click raycast zoom toggle
  const triggerDoubleTapZoom = useMemo(
    () => (clientX: number, clientY: number) => {
      const now =
        typeof performance !== 'undefined' ? performance.now() : Date.now();
      // Prevent duplicate firing from touch double-tap + native dblclick
      if (now - lastZoomTriggerTimeRef.current < 360) return;
      lastZoomTriggerTimeRef.current = now;

      if (zoomStateRef.current.active) {
        zoomStateRef.current.active = false;
        onZoomChange?.(false);
        return;
      }

      const rect = gl.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      ndcVecRef.current.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );

      raycasterRef.current.setFromCamera(ndcVecRef.current, camera);
      const hits = raycasterRef.current.intersectObjects(scene.children, true);

      let hitPoint: THREE.Vector3 | null = null;
      for (const h of hits) {
        const mesh = h.object as THREE.Mesh;
        const mat = Array.isArray(mesh.material)
          ? mesh.material[0]
          : mesh.material;
        if (mat && 'opacity' in mat && mat.transparent && mat.opacity === 0) {
          continue;
        }
        if (h.distance > 0.35 && h.distance < 18) {
          hitPoint = h.point.clone();
          break;
        }
      }

      if (!hitPoint) {
        hitPoint = new THREE.Vector3();
        raycasterRef.current.ray.at(3.2, hitPoint);
      }

      clampInsideSuite116(hitPoint, false);

      const zoomPos = currentPos.current.clone().lerp(hitPoint, 0.38);
      // Keep at least 0.85m viewing distance from the surface
      const toCam = zoomPos.clone().sub(hitPoint);
      if (toCam.length() < 0.85 && toCam.length() > 0.001) {
        toCam.setLength(0.85);
        zoomPos.copy(hitPoint).add(toCam);
      }
      clampInsideSuite116(zoomPos, true);

      zoomStateRef.current.pos.copy(zoomPos);
      zoomStateRef.current.target.copy(hitPoint);
      zoomStateRef.current.startScroll = scrollProgressRef.current;
      zoomStateRef.current.active = true;
      dragLookOffset.current.yaw = 0;
      dragLookOffset.current.pitch = 0;
      onZoomChange?.(true);
    },
    [camera, gl, onZoomChange, scene]
  );

  useEffect(() => {
    const dom = gl.domElement;

    const onMove = (ev: PointerEvent) => {
      mouseNorm.current.x = (ev.clientX / window.innerWidth) * 2 - 1;
      mouseNorm.current.y = -(ev.clientY / window.innerHeight) * 2 + 1;

      if (isCanvasDragging.current && !isDraggingItem) {
        const dx = ev.clientX - dragStart.current.x;
        const dy = ev.clientY - dragStart.current.y;
        dragStart.current = { x: ev.clientX, y: ev.clientY };

        const maxYaw = pure3dMode ? 2.35 : 0.65;
        const maxPitch = pure3dMode ? 0.52 : 0.35;
        const speed = zoomStateRef.current.active ? 0.0018 : 0.0034;

        dragLookOffset.current.yaw = THREE.MathUtils.clamp(
          dragLookOffset.current.yaw - dx * speed,
          -maxYaw,
          maxYaw
        );
        dragLookOffset.current.pitch = THREE.MathUtils.clamp(
          dragLookOffset.current.pitch + dy * (speed * 0.75),
          -maxPitch,
          maxPitch
        );
      }
    };

    const onDown = (ev: PointerEvent) => {
      if (isDraggingItem) return;
      isCanvasDragging.current = true;
      dragStart.current = { x: ev.clientX, y: ev.clientY };
      pointerDownPos.current = {
        x: ev.clientX,
        y: ev.clientY,
        time:
          typeof performance !== 'undefined' ? performance.now() : Date.now(),
      };
    };

    const onUp = (ev: PointerEvent) => {
      const wasDragging = isCanvasDragging.current;
      isCanvasDragging.current = false;
      if (!wasDragging || isDraggingItem) return;

      // Detect touch / pen double-tap (< 320ms & < 36px drift)
      if (ev.pointerType !== 'mouse') {
        const now =
          typeof performance !== 'undefined' ? performance.now() : Date.now();
        const moveDist = Math.hypot(
          ev.clientX - pointerDownPos.current.x,
          ev.clientY - pointerDownPos.current.y
        );
        const pressDur = now - pointerDownPos.current.time;

        if (moveDist < 14 && pressDur < 300) {
          const tapGap = now - lastTapRef.current.time;
          const tapDist = Math.hypot(
            ev.clientX - lastTapRef.current.x,
            ev.clientY - lastTapRef.current.y
          );
          if (tapGap > 40 && tapGap < 340 && tapDist < 36) {
            lastTapRef.current = { x: 0, y: 0, time: 0 };
            triggerDoubleTapZoom(ev.clientX, ev.clientY);
            return;
          }
          lastTapRef.current = { x: ev.clientX, y: ev.clientY, time: now };
        }
      }
    };

    const onDblClick = (ev: MouseEvent) => {
      if (isDraggingItem) return;
      triggerDoubleTapZoom(ev.clientX, ev.clientY);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    dom.addEventListener('dblclick', onDblClick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      dom.removeEventListener('dblclick', onDblClick);
    };
  }, [gl, pure3dMode, isDraggingItem, triggerDoubleTapZoom]);

  useFrame((_, delta) => {
    const p = THREE.MathUtils.clamp(scrollProgress, 0, 1);
    const scrollDelta = Math.abs(p - prevScrollRef.current);
    prevScrollRef.current = p;

    // Automatically ease out of double-tap zoom if user resumes scrolling the tour
    if (
      zoomStateRef.current.active &&
      Math.abs(p - zoomStateRef.current.startScroll) > 0.012
    ) {
      zoomStateRef.current.active = false;
      onZoomChange?.(false);
    }

    // In normal mode, ease drag-look back when released; in Pure 3D Mode, hold look while stationary and gently align forward while scrolling
    if (!isCanvasDragging.current) {
      if (!pure3dMode) {
        dragLookOffset.current.yaw = THREE.MathUtils.lerp(
          dragLookOffset.current.yaw,
          0,
          delta * 1.8
        );
        dragLookOffset.current.pitch = THREE.MathUtils.lerp(
          dragLookOffset.current.pitch,
          0,
          delta * 1.8
        );
      } else if (scrollDelta > 0.0004) {
        const alignRate = Math.min(1, scrollDelta * 14 + delta * 1.2);
        dragLookOffset.current.yaw = THREE.MathUtils.lerp(
          dragLookOffset.current.yaw,
          0,
          alignRate
        );
        dragLookOffset.current.pitch = THREE.MathUtils.lerp(
          dragLookOffset.current.pitch,
          0,
          alignRate
        );
      }
    }

    const desiredPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();

    const activeSpot = activeHotspotId
      ? ARCHITECTURAL_HOTSPOTS.find((h) => h.id === activeHotspotId)
      : null;

    if (zoomStateRef.current.active) {
      desiredPos.copy(zoomStateRef.current.pos);
      desiredTarget.copy(zoomStateRef.current.target);
    } else if (activeSpot) {
      desiredPos.set(...activeSpot.camPos);
      desiredTarget.set(...activeSpot.camTarget);
    } else if (activeZoneOverride) {
      const wp = pure3dMode
        ? PURE_3D_WAYPOINTS[activeZoneOverride]
        : ZONE_WAYPOINTS[activeZoneOverride];
      desiredPos.set(...wp.pos);
      desiredTarget.set(...wp.target);
    } else if (isCaseLabFocused && !pure3dMode) {
      const spec =
        SPECIALTY_CASES.find((s) => s.id === activeSpecialty) ??
        SPECIALTY_CASES[0];
      desiredPos.set(...spec.cameraOffset.pos);
      desiredTarget.set(...spec.cameraOffset.target);
    } else {
      // Silky Catmull-Rom spline walkthrough driven by smooth page scroll!
      posSpline.getPointAt(p, desiredPos);
      targetSpline.getPointAt(p, desiredTarget);
    }

    if (!zoomStateRef.current.active) {
      if (isMobile) {
        desiredPos.x *= 0.45;
        desiredPos.z += 0.55;
        desiredTarget.x *= 0.5;
      } else {
        desiredPos.x += mouseNorm.current.x * 0.14;
        desiredPos.y += mouseNorm.current.y * 0.08;
      }
    }

    // Apply spherical panoramic yaw/pitch rotation to look vector (supports wide 360° look without distortion)
    if (
      Math.abs(dragLookOffset.current.yaw) > 0.0005 ||
      Math.abs(dragLookOffset.current.pitch) > 0.0005
    ) {
      lookDirVec.current.subVectors(desiredTarget, desiredPos);
      const horizLen = Math.max(
        0.5,
        Math.hypot(lookDirVec.current.x, lookDirVec.current.z)
      );
      const baseAngle = Math.atan2(lookDirVec.current.x, lookDirVec.current.z);
      const newAngle = baseAngle + dragLookOffset.current.yaw;
      lookDirVec.current.x = Math.sin(newAngle) * horizLen;
      lookDirVec.current.z = Math.cos(newAngle) * horizLen;
      lookDirVec.current.y += dragLookOffset.current.pitch * horizLen * 0.65;
      desiredTarget.copy(desiredPos).add(lookDirVec.current);
    }

    clampInsideSuite116(desiredPos, true);

    const damp = 1 - Math.exp(-4.4 * delta);
    currentPos.current.lerp(desiredPos, damp);
    currentTarget.current.lerp(desiredTarget, damp);

    // Smooth optical FOV zoom (44° tour <-> 24° double-tap detail zoom)
    const perspCam = camera as THREE.PerspectiveCamera;
    const targetFov = zoomStateRef.current.active ? 24 : 44;
    if (Math.abs(perspCam.fov - targetFov) > 0.02) {
      perspCam.fov = THREE.MathUtils.lerp(perspCam.fov, targetFov, damp);
      perspCam.updateProjectionMatrix();
    } else if (perspCam.fov !== targetFov) {
      perspCam.fov = targetFov;
      perspCam.updateProjectionMatrix();
    }

    camera.position.copy(currentPos.current);
    camera.lookAt(currentTarget.current);
  });

  return null;
}

export default function ClinicScene3D(props: ClinicScene3DProps) {
  const [isDraggingItem, setIsDraggingItem] = useState(false);
  const isCalm = props.activeSpecialty === 'sedation';
  const mob = props.isMobile ?? false;

  return (
    <div className="pointer-events-auto fixed inset-0 z-0 h-screen w-screen touch-pan-y">
      <Canvas
        shadows
        dpr={mob ? 1 : [1, 2]}
        style={{ touchAction: 'pan-y' }}
        camera={{ position: [-1.45, 1.56, 5.25], fov: 44, near: 0.1, far: 45 }}
        gl={{ antialias: !mob, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#ede6da']} />
        <fog attach="fog" args={['#ebe3d4', 12, 27]} />

        <ambientLight intensity={isCalm ? 0.56 : 0.72} color="#fff8ed" />
        <hemisphereLight
          intensity={0.58}
          color="#fffaf0"
          groundColor="#6d523d"
        />
        <directionalLight
          position={[-4.5, 6.2, 4.5]}
          intensity={isCalm ? 1.0 : 1.38}
          color="#fff2d6"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        <pointLight
          position={[1.8, 2.6, 2.2]}
          intensity={0.85}
          distance={8}
          color="#ffefd2"
        />
        <pointLight
          position={[0.6, 2.65, -4.0]}
          intensity={isCalm ? 0.78 : 1.08}
          distance={8}
          color={isCalm ? '#fed7aa' : '#fff9f0'}
        />
        <pointLight
          position={[0.2, 2.6, -11.0]}
          intensity={0.98}
          distance={8}
          color="#fff4dc"
        />

        <Environment resolution={256}>
          <group rotation={[-Math.PI / 4, 0, 0]}>
            <Lightformer
              intensity={2.2}
              rotation-x={Math.PI / 2}
              position={[0, 4, -2]}
              scale={[8, 8, 1]}
              color="#fff9ee"
            />
            <Lightformer
              intensity={1.4}
              rotation-y={Math.PI / 2}
              position={[-5, 2, -2]}
              scale={[10, 3, 1]}
              color="#ffe9c7"
            />
            <Lightformer
              intensity={1.1}
              rotation-y={-Math.PI / 2}
              position={[5, 2, -2]}
              scale={[10, 3, 1]}
              color="#e0f2fe"
            />
          </group>
        </Environment>

        <Suite116Architecture
          activeSpecialty={props.activeSpecialty}
          lang={props.lang}
          scrollProgress={props.scrollProgress}
          isCaseLabFocused={props.isCaseLabFocused}
          pure3dMode={props.pure3dMode}
          isMobile={mob}
          activeHotspotId={props.activeHotspotId}
          onSelectHotspot={props.onSelectHotspot}
          onOpenVideo={props.onOpenVideo}
          onSetDraggingItem={setIsDraggingItem}
        />

        <ContactShadows
          position={[0, 0.005, -4.2]}
          opacity={0.34}
          scale={18}
          blur={2.2}
          far={4}
          resolution={mob ? 256 : 512}
          color="#26170c"
          frames={mob ? 1 : undefined}
        />

        <CameraRig {...props} isDraggingItem={isDraggingItem} />
      </Canvas>
    </div>
  );
}
