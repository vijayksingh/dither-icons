import {createElement, useContext, type SVGProps} from 'react';
import {ColorMaterial, Raised} from './color/Raised';
import {disc, roundRect} from './motions/solid-geometry';

// A path, circle or rect that is part of a drawing: one ink as it is, a raised piece in color.
type ShapeProps = SVGProps<SVGElement> & {'data-part'?: string};
function useMaterialShape(tag: 'path' | 'circle' | 'rect', props: ShapeProps) {
  const look = useContext(ColorMaterial);
  const original = createElement(tag, props);
  if (!look) return original;
  // Definition geometry and occlusion fields are never visible material.
  const field = props.fill === 'black' || props.fill === 'white' || props.stroke === 'black' || props.stroke === 'white';
  const width = Number(props.strokeWidth ?? 1);
  // Fills here are light and shade on a part, and fine marks have no room for a wall. Both stay flat.
  if (field || props.fill !== 'none' || !props.stroke || props.strokeDasharray || width < .9) return original;
  const d = tag === 'path' ? String(props.d) : tag === 'circle' ? disc(Number(props.cx), Number(props.cy), Number(props.r))
    : roundRect(Number(props.x), Number(props.y), Number(props.width), Number(props.height), Number(props.rx ?? .01));
  return <Raised d={d} {...look.inkOf(d)} part={props['data-part']} stroke={width}/>;
}

export function MaterialPath(props: SVGProps<SVGPathElement> & {'data-part'?: string}) {
  return useMaterialShape('path', props as ShapeProps);
}
export function MaterialCircle(props: SVGProps<SVGCircleElement> & {'data-part'?: string}) {
  return useMaterialShape('circle', props as ShapeProps);
}
export function MaterialRect(props: SVGProps<SVGRectElement> & {'data-part'?: string}) {
  return useMaterialShape('rect', props as ShapeProps);
}

/**
 * The black shape in a mask that cuts a part back where another covers it. One ink needs a gap there to tell the two
 * apart. In color the covering part is solid, so the cut stops short of its edge and the part below runs on under it.
 */
export function Cut({as, ...props}: {as: 'path' | 'circle' | 'rect'} & SVGProps<SVGElement> & {'data-part'?: string}) {
  const colored = useContext(ColorMaterial);
  return createElement(as, colored ? {...props, stroke: 'white', strokeWidth: .6, strokeLinejoin: 'round'} : props);
}
