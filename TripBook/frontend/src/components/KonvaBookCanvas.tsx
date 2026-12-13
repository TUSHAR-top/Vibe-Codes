'use client';

import { useEffect, useRef, useState } from 'react';
import { Group, Image as KonvaImage, Layer, Line, Rect, Stage, Text, Transformer } from 'react-konva';
import type Konva from 'konva';
import { assetUrl } from '@/lib/api';
import { useBookEditorStore } from '@/store/useBookEditorStore';
import type { BookPage, PhotoSlot, TextAreaElement } from '../../../shared/types';

function useLoadedImage(url?: string | null) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    if (!url) {
      setImg(null);
      return;
    }
    const image = new window.Image();
    image.crossOrigin = 'anonymous';
    image.src = assetUrl(url);
    image.onload = () => setImg(image);
    image.onerror = () => setImg(null);
  }, [url]);
  return img;
}

interface SlotNodeProps {
  slot: PhotoSlot;
  isSelected: boolean;
  snapToGrid: boolean;
  onSelect: () => void;
  onChange: (patch: Partial<PhotoSlot>) => void;
  onGuides: (guides: { x?: number; y?: number }) => void;
}

function PhotoSlotNode({ slot, isSelected, snapToGrid, onSelect, onChange, onGuides }: SlotNodeProps) {
  const groupRef = useRef<Konva.Group>(null);
  const trRef = useRef<Konva.Transformer>(null);
  const image = useLoadedImage(slot.photoUrl);

  useEffect(() => {
    if (isSelected && trRef.current && groupRef.current) {
      trRef.current.nodes([groupRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  const snap = (val: number) => (snapToGrid ? Math.round(val / 16) * 16 : val);
  const scale = slot.scale ?? 1;

  // Compute cover-fit dimensions inside slot
  let imgW = slot.width;
  let imgH = slot.height;
  let imgX = 0;
  let imgY = 0;
  if (image) {
    const srcAspect = image.width / Math.max(image.height, 1);
    const dstAspect = slot.width / Math.max(slot.height, 1);
    if (srcAspect > dstAspect) {
      imgH = slot.height * scale;
      imgW = imgH * srcAspect;
    } else {
      imgW = slot.width * scale;
      imgH = imgW / srcAspect;
    }
    const cx = slot.cropX ?? 0.5;
    const cy = slot.cropY ?? 0.5;
    imgX = (slot.width - imgW) * cx;
    imgY = (slot.height - imgH) * cy;
  }

  return (
    <>
      <Group
        ref={groupRef}
        x={slot.x}
        y={slot.y}
        width={slot.width}
        height={slot.height}
        rotation={slot.rotation || 0}
        draggable
        onClick={onSelect}
        onTap={onSelect}
        onDragMove={(e) => {
          const cx = e.target.x() + slot.width / 2;
          const cy = e.target.y() + slot.height / 2;
          const nextGuides: { x?: number; y?: number } = {};
          if (Math.abs(cx - 400) < 8) nextGuides.x = 400;
          if (Math.abs(cy - 300) < 8) nextGuides.y = 300;
          onGuides(nextGuides);
        }}
        onDragEnd={(e) => {
          onGuides({});
          onChange({ x: snap(e.target.x()), y: snap(e.target.y()) });
        }}
        onTransformEnd={() => {
          const node = groupRef.current;
          if (!node) return;
          const sx = node.scaleX();
          const sy = node.scaleY();
          node.scaleX(1);
          node.scaleY(1);
          onChange({
            x: snap(node.x()),
            y: snap(node.y()),
            width: Math.max(40, Math.round(slot.width * sx)),
            height: Math.max(40, Math.round(slot.height * sy)),
            rotation: Math.round(node.rotation()),
          });
        }}
        clipFunc={(ctx) => {
          ctx.rect(0, 0, slot.width, slot.height);
        }}
      >
        <Rect width={slot.width} height={slot.height} fill="#E2E8F0" stroke={isSelected ? '#2563EB' : '#CBD5E1'} strokeWidth={isSelected ? 2 : 1} />
        {image ? (
          <KonvaImage image={image} x={imgX} y={imgY} width={imgW} height={imgH} />
        ) : (
          <Text
            text="Drop or Replace Photo"
            x={0}
            y={slot.height / 2 - 8}
            width={slot.width}
            align="center"
            fontSize={12}
            fill="#64748B"
          />
        )}
      </Group>
      {isSelected && <Transformer ref={trRef} rotateEnabled enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']} />}
    </>
  );
}

interface TextNodeProps {
  ta: TextAreaElement;
  isSelected: boolean;
  snapToGrid: boolean;
  onSelect: () => void;
  onChange: (patch: Partial<TextAreaElement>) => void;
}

function TextAreaNode({ ta, isSelected, snapToGrid, onSelect, onChange }: TextNodeProps) {
  const textRef = useRef<Konva.Text>(null);
  const trRef = useRef<Konva.Transformer>(null);

  useEffect(() => {
    if (isSelected && trRef.current && textRef.current) {
      trRef.current.nodes([textRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  const snap = (val: number) => (snapToGrid ? Math.round(val / 16) * 16 : val);

  return (
    <>
      <Text
        ref={textRef}
        x={ta.x}
        y={ta.y}
        width={ta.width}
        text={ta.text}
        fontSize={ta.fontSize}
        fontStyle={ta.fontWeight === 'bold' ? 'bold' : 'normal'}
        fill={ta.color}
        align={ta.align || 'left'}
        draggable
        onClick={onSelect}
        onTap={onSelect}
        onDragEnd={(e) => onChange({ x: snap(e.target.x()), y: snap(e.target.y()) })}
        onTransformEnd={() => {
          const node = textRef.current;
          if (!node) return;
          const sx = node.scaleX();
          node.scaleX(1);
          node.scaleY(1);
          onChange({ x: snap(node.x()), y: snap(node.y()), width: Math.max(60, Math.round(ta.width * sx)) });
        }}
      />
      {isSelected && <Transformer ref={trRef} enabledAnchors={['middle-left', 'middle-right']} rotateEnabled={false} />}
    </>
  );
}

export function KonvaBookCanvas({ page }: { page: BookPage }) {
  const {
    selectedElementId,
    selectElement,
    snapToGrid,
    zoom,
    updatePhotoSlot,
    updateTextArea,
  } = useBookEditorStore();

  const [guides, setGuides] = useState<{ x?: number; y?: number }>({});

  return (
    <div
      className="inline-block rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-white"
      style={{ width: 800 * zoom, height: 600 * zoom }}
    >
      <Stage
        width={800 * zoom}
        height={600 * zoom}
        scaleX={zoom}
        scaleY={zoom}
        onMouseDown={(e) => {
          if (e.target === e.target.getStage() || e.target.name() === 'page-bg') {
            selectElement(null, null);
          }
        }}
      >
        <Layer>
          <Rect name="page-bg" x={0} y={0} width={800} height={600} fill={page.background || '#FFFFFF'} />

          {/* Subtle grid when snap enabled */}
          {snapToGrid &&
            Array.from({ length: 12 }).map((_, i) => (
              <Line
                key={`gx-${i}`}
                points={[(i + 1) * 64, 0, (i + 1) * 64, 600]}
                stroke="#94A3B8"
                strokeWidth={0.35}
                opacity={0.22}
                listening={false}
              />
            ))}

          {/* Decorations */}
          {page.decorations?.map((dec, idx) => {
            if (dec.type === 'frame') {
              return (
                <Rect
                  key={idx}
                  x={dec.x}
                  y={dec.y}
                  width={dec.width}
                  height={dec.height}
                  stroke={dec.color}
                  strokeWidth={1.5}
                  listening={false}
                />
              );
            }
            if (dec.type === 'map_placeholder') {
              return (
                <Group key={idx} x={dec.x} y={dec.y} listening={false}>
                  <Rect width={dec.width} height={dec.height} fill="#EFF6FF" stroke={dec.color} strokeWidth={1.5} cornerRadius={12} />
                  <Text
                    text={`Map: ${dec.label || 'Destination'}\n(Interactive GPS Layer Ready)`}
                    x={16}
                    y={dec.height / 2 - 18}
                    width={dec.width - 32}
                    align="center"
                    fontSize={14}
                    fontStyle="bold"
                    fill={dec.color}
                  />
                </Group>
              );
            }
            return (
              <Rect
                key={idx}
                x={dec.x}
                y={dec.y}
                width={dec.width}
                height={Math.max(dec.height, 2)}
                fill={dec.color}
                listening={false}
              />
            );
          })}

          {/* Photo Slots */}
          {page.photoSlots.map((slot) => (
            <PhotoSlotNode
              key={slot.id}
              slot={slot}
              isSelected={selectedElementId === slot.id}
              snapToGrid={snapToGrid}
              onSelect={() => selectElement(slot.id, 'photo')}
              onChange={(patch) => updatePhotoSlot(slot.id, patch)}
              onGuides={setGuides}
            />
          ))}

          {/* Text Areas */}
          {page.textAreas.map((ta) => (
            <TextAreaNode
              key={ta.id}
              ta={ta}
              isSelected={selectedElementId === ta.id}
              snapToGrid={snapToGrid}
              onSelect={() => selectElement(ta.id, 'text')}
              onChange={(patch) => updateTextArea(ta.id, patch)}
            />
          ))}

          {/* Alignment Guides */}
          {guides.x !== undefined && (
            <Line points={[guides.x, 0, guides.x, 600]} stroke="#2563EB" strokeWidth={1} dash={[4, 4]} listening={false} />
          )}
          {guides.y !== undefined && (
            <Line points={[0, guides.y, 800, guides.y]} stroke="#2563EB" strokeWidth={1} dash={[4, 4]} listening={false} />
          )}
        </Layer>
      </Stage>
    </div>
  );
}
