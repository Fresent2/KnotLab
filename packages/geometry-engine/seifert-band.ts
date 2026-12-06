import type { Vec2 } from './embedding';

/** A local projection glyph, not a reconstructed embedded Seifert surface.
 * The two boundary rails have opposite orientations. With d=b-a and n the
 * left normal of length width, det(d+2εn, -d+2εn)=4ε det(d,n).
 * Thus the over/under choice has exactly the requested oriented crossing sign.
 */
export function seifertBandRails(a: Vec2, b: Vec2, width: number, sign: 1 | -1): {
  over: readonly [Vec2, Vec2]; under: readonly [Vec2, Vec2];
} {
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
  if(!Number.isFinite(length)||length<=0||!Number.isFinite(width)||width<=0)
    throw new Error('半扭带投影需要不同的端点及正宽度。');
  const nx=-dy/length*width,ny=dx/length*width;
  return {
    over: [[a[0]-sign*nx,a[1]-sign*ny],[b[0]+sign*nx,b[1]+sign*ny]],
    under: [[b[0]-sign*nx,b[1]-sign*ny],[a[0]+sign*nx,a[1]+sign*ny]],
  };
}
