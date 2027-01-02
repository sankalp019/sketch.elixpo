"use client"

import useSketchStore, { TOOLS } from '@/store/useSketchStore'
import ShapeSidebar, { ToolbarButton, Divider, LayerControls, SloppinessControl } from './ShapeSidebar'
import { EdgesControl, OpacityControl } from './AppearanceControls'
import { useState, useCallback } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { BACKGROUND_SWATCHES, getStrokeSwatches, getThemeInk } from '@elixpo/lixsketch/src/utils/themeColors.js'
import useUIStore from '@/store/useUIStore'

const FILLS = [
  { value: 'hachure', label: 'sidebar.fill.hachure' },
  { value: 'solid', label: 'sidebar.fill.solid' },
  { value: 'dots', label: 'sidebar.fill.dots' },
  { value: 'cross-hatch', label: 'sidebar.fill.cross' },
  { value: 'transparent', label: 'sidebar.fill.none' },
]

function ColorGrid({ colors, selected, onSelect, label = 'Colour' }) {
  return (
    <div className="grid grid-cols-4 gap-1.5">
      {colors.map((c) => {
        const isTrans = c === 'transparent'
        return (
          <button
            key={c}
            onClick={() =
            type="button"
            aria-label={`${label} ${c === 'transparent' ? 'transparent' : c}`}
            aria-pressed={selected === c}> onSelect(c)}
            className={`w-7 h-7 rounded-md border-[1.5px] transition-all duration-100 ${
              selected === c ? 'border-accent scale-110' : 'border-border-light hover:border-text-dim'
            }`}
            style={!isTrans ? { backgroundColor: c } : undefined}
          >
            {isTrans && (
              <svg aria-hidden="true" className="w-full h-full text-text-dim" viewBox="0 0 20 20">
                <line x1="4" y1="16" x2="16" y2="4" stroke="currentColor" strokeWidth="2" />
              </svg>
            )}
          </button>
        )
      })}
    </div>
  )
}

export default function RectangleSidebar() {
  const { t } = useTranslation()
  const activeTool = useSketchStore((s) => s.activeTool)
  const selectedShapeSidebar = useSketchStore((s) => s.selectedShapeSidebar)
  const resolvedTheme = useUIStore((s) => s.resolvedTheme)
  const [strokeColor, setStrokeColor] = useState(null)
  const displayedStrokeColor = strokeColor ?? getThemeInk(resolvedTheme)
  const [bgColor, setBgColor] = useState('transparent')
  const [thickness, setThickness] = useState(2)
  const [lineStyle, setLineStyle] = useState('solid')
  const [fillStyle, setFillStyle] = useState('hachure')
  const [roughness, setRoughness] = useState(1.5)

  const update = useCallback((changes, localSetters) => {
    Object.entries(localSetters).forEach(([, fn]) => fn())
    if (window.updateSelectedRectStyle) window.updateSelectedRectStyle(changes)
  }, [])

  const updateStroke = useCallback((v) => { setStrokeColor(v); if (window.updateSelectedRectStyle) window.updateSelectedRectStyle({ stroke: v }) }, [])
  const updateBg = useCallback((v) => { setBgColor(v); if (window.updateSelectedRectStyle) window.updateSelectedRectStyle({ fill: v }) }, [])
  const updateThickness = useCallback((v) => { setThickness(v); if (window.updateSelectedRectStyle) window.updateSelectedRectStyle({ strokeWidth: v }) }, [])
  const updateStyle = useCallback((v) => { setLineStyle(v); if (window.updateSelectedRectStyle) window.updateSelectedRectStyle({ outlineStyle: v }) }, [])
  const updateFill = useCallback((v) => { setFillStyle(v); if (window.updateSelectedRectStyle) window.updateSelectedRectStyle({ fillStyle: v }) }, [])

  const updateRoughness = useCallback((v) => { setRoughness(v); if (window.updateSelectedRectStyle) window.updateSelectedRectStyle({ roughness: v }) }, [])

  return (
    <ShapeSidebar visible={activeTool === TOOLS.RECTANGLE || selectedShapeSidebar === 'rectangle'}>
      {/* Stroke color */}
      <ToolbarButton
        tooltip={t('sidebar.strokeColor')}
        preview={<span className="w-4 h-4 rounded-md border border-border-light" style={{ backgroundColor: displayedStrokeColor }} />}
      >
        <p className="text-xs text-text-muted uppercase tracking-wider mb-2">{t('sidebar.sectionHeader.stroke')}</p>
        <ColorGrid colors={getStrokeSwatches(resolvedTheme)} selected={displayedStrokeColor} onSelect={updateStroke} label="Stroke colour" />
      </ToolbarButton>

      <Divider />

      {/* Background */}
      <ToolbarButton
        tooltip={t('sidebar.fillColor')}
        preview={
          <span className="w-4 h-4 rounded-md border border-border-light" style={{ backgroundColor: bgColor === 'transparent' ? 'transparent' : bgColor }}>
            {bgColor === 'transparent' && (
              <svg aria-hidden="true" className="w-full h-full text-text-dim" viewBox="0 0 16 16"><line x1="2" y1="14" x2="14" y2="2" stroke="currentColor" strokeWidth="1.5" /></svg>
            )}
          </span>
        }
      >
        <p className="text-xs text-text-muted uppercase tracking-wider mb-2">{t('sidebar.sectionHeader.background')}</p>
        <ColorGrid colors={BACKGROUND_SWATCHES} selected={bgColor} onSelect={updateBg} label="Fill colour" />
      </ToolbarButton>

      <Divider />

      {/* Thickness */}
      <ToolbarButton icon="bxs-edit-alt" tooltip={t('sidebar.strokeWidth')}>
        <p className="text-xs text-text-muted uppercase tracking-wider mb-2">{t('sidebar.sectionHeader.width')}</p>
        <div className="flex items-center gap-1">
          {[1, 2, 4, 7].map((w) => (
            <button
              key={w}
              onClick={() =
              type="button"
              aria-label={`Stroke width ${w}px`}
              aria-pressed={thickness === w}> updateThickness(w)}
              className={`w-9 h-8 flex items-center justify-center rounded-lg transition-all duration-100 ${
                thickness === w ? 'bg-accent/15 text-accent' : 'text-text-muted hover:bg-surface-hover'
              }`}
            >
              <div aria-hidden="true" className="w-5 rounded-full bg-current" style={{ height: Math.max(1, w) }} />
            </button>
          ))}
        </div>
      </ToolbarButton>

      <Divider />

      {/* Stroke style */}
      <ToolbarButton icon="bxs-minus-circle" tooltip="Stroke style">
        <p className="text-xs text-text-muted uppercase tracking-wider mb-2">{t('sidebar.style')}</p>
        <div className="flex items-center gap-1">
          {[
            { v: 'solid', d: '' },
            { v: 'dashed', d: '6 4' },
            { v: 'dotted', d: '2 3' },
          ].map((s) => (
            <button
              key={s.v}
              onClick={() =
              type="button"
              aria-label={`Stroke style ${s.v}`}
              aria-pressed={lineStyle === s.v}> updateStyle(s.v)}
              className={`w-11 h-8 flex items-center justify-center rounded-lg transition-all duration-100 ${
                lineStyle === s.v ? 'bg-accent/15' : 'hover:bg-surface-hover'
              }`}
            >
              <svg aria-hidden="true" width="28" height="4" viewBox="0 0 28 4">
                <line x1="0" y1="2" x2="28" y2="2" stroke="currentColor" strokeWidth="2" strokeDasharray={s.d} strokeLinecap="round" />
              </svg>
            </button>
          ))}
        </div>
      </ToolbarButton>

      <Divider />

      {/* Fill pattern */}
      <ToolbarButton icon="bxs-brush" tooltip="Fill style">
        <p className="text-xs text-text-muted uppercase tracking-wider mb-2">{t('sidebar.sectionHeader.fill')}</p>
        <div className="flex flex-col gap-0.5">
          {FILLS.map((f) => (
            <button
              key={f.value}
              onClick={() =
              type="button"
              aria-label={`Fill style ${t(f.label)}`}
              aria-pressed={fillStyle === f.value}> updateFill(f.value)}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-all duration-100 ${
                fillStyle === f.value ? 'bg-accent text-white' : 'text-text-secondary hover:bg-surface-hover'
              }`}
            >
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-current" />
              {t(f.label)}
            </button>
          ))}
        </div>
      </ToolbarButton>

      <Divider />
      <SloppinessControl value={roughness} onChange={updateRoughness} />

      <Divider />
      <EdgesControl onDefaultChange={(edges) => window.updateSelectedRectStyle?.({ edges })} />
      <Divider />
      <OpacityControl />
      <Divider />
      <LayerControls />
    </ShapeSidebar>
  )
}
