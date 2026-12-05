type MaskIconProps = { src: string; size: number }

/** Icono SVG externo que toma el color del texto */
export function MaskIcon({ src, size }: MaskIconProps) {
  return (
    <span
      className="inline-block shrink-0 bg-current mask-contain mask-center mask-no-repeat forced-colors:bg-[CanvasText]"
      style={{ width: size, height: size, maskImage: `url(${src})` }}
      aria-hidden="true"
      data-icon={src}
    />
  )
}
