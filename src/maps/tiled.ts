import Phaser from 'phaser';

type TiledObject = {
  id: number;
  name: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  point?: boolean;
  properties?: Array<{ name: string; type: string; value: unknown }>;
};

export function getObjectLayerObjects(map: Phaser.Tilemaps.Tilemap, layerName: string): TiledObject[] {
  const layer = map.getObjectLayer(layerName);
  if (!layer || !Array.isArray(layer.objects)) return [];
  return layer.objects as unknown as TiledObject[];
}

export function filterObjectsByType(
  objects: TiledObject[],
  type: string
): TiledObject[] {
  return objects.filter((obj) => obj.type === type);
}

export function findObjectByName(
  map: Phaser.Tilemaps.Tilemap,
  layerName: string,
  objectName: string
): TiledObject | undefined {
  const layer = map.getObjectLayer(layerName);
  if (!layer || !Array.isArray(layer.objects)) return undefined;

  return layer.objects.find((obj) => obj.name === objectName) as TiledObject | undefined;
}

export function objectToWorldPoint(obj: { x: number; y: number; width?: number; height?: number }):
  | Phaser.Math.Vector2
  | undefined {
  if (typeof obj.x !== 'number' || typeof obj.y !== 'number') return undefined;

  // Tiled object x/y for rectangles is top-left; for points it is the point.
  // To support both, if it has width/height we center it.
  const w = typeof obj.width === 'number' ? obj.width : 0;
  const h = typeof obj.height === 'number' ? obj.height : 0;

  return new Phaser.Math.Vector2(obj.x + w / 2, obj.y + h / 2);
}
