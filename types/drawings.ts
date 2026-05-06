export type DrawingTool =
  | 'cursor'
  | 'trend' | 'trendAngle' | 'arrow'
  | 'vline' | 'hline' | 'hray' | 'ray' | 'cross'
  | 'rect' | 'channel'
  | 'fib' | 'fibExt'
  | 'measure' | 'eraser';

export interface Anchor {
  time: number;  // unix seconds
  price: number;
}

export interface DrawingBase {
  id: string;
  tool: DrawingTool;
  anchors: Anchor[];
  color: string;
  width?: number;
  locked?: boolean;
  createdAt: number;
}

export type Drawing = DrawingBase;
