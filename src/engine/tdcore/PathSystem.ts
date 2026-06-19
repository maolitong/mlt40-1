import { Point } from '@/types';

export class PathSystem {
  private path: Point[] = [];
  private cellSize: number = 48;

  constructor(path: Point[], cellSize: number = 48) {
    this.path = path;
    this.cellSize = cellSize;
  }

  getPath(): Point[] {
    return this.path;
  }

  setPath(path: Point[]): void {
    this.path = path;
  }

  getCellSize(): number {
    return this.cellSize;
  }

  gridToWorld(gridPos: Point): Point {
    return {
      x: (gridPos.x + 0.5) * this.cellSize,
      y: (gridPos.y + 0.5) * this.cellSize,
    };
  }

  worldToGrid(worldPos: Point): Point {
    return {
      x: Math.floor(worldPos.x / this.cellSize),
      y: Math.floor(worldPos.y / this.cellSize),
    };
  }

  getPathWorldPoints(): Point[] {
    return this.path.map((p) => this.gridToWorld(p));
  }

  getPathLength(): number {
    const worldPoints = this.getPathWorldPoints();
    let total = 0;
    for (let i = 1; i < worldPoints.length; i++) {
      const dx = worldPoints[i].x - worldPoints[i - 1].x;
      const dy = worldPoints[i].y - worldPoints[i - 1].y;
      total += Math.sqrt(dx * dx + dy * dy);
    }
    return total;
  }

  getPositionAlongPath(progress: number): { position: Point; segmentIndex: number } {
    const worldPoints = this.getPathWorldPoints();
    if (worldPoints.length < 2) {
      return { position: worldPoints[0] || { x: 0, y: 0 }, segmentIndex: 0 };
    }

    const totalLength = this.getPathLength();
    let targetDistance = Math.max(0, Math.min(progress, 1)) * totalLength;
    let accumulated = 0;

    for (let i = 1; i < worldPoints.length; i++) {
      const dx = worldPoints[i].x - worldPoints[i - 1].x;
      const dy = worldPoints[i].y - worldPoints[i - 1].y;
      const segLen = Math.sqrt(dx * dx + dy * dy);

      if (accumulated + segLen >= targetDistance) {
        const t = segLen > 0 ? (targetDistance - accumulated) / segLen : 0;
        return {
          position: {
            x: worldPoints[i - 1].x + dx * t,
            y: worldPoints[i - 1].y + dy * t,
          },
          segmentIndex: i - 1,
        };
      }
      accumulated += segLen;
    }

    return {
      position: worldPoints[worldPoints.length - 1],
      segmentIndex: worldPoints.length - 2,
    };
  }

  isOnPath(gridPos: Point): boolean {
    for (let i = 1; i < this.path.length; i++) {
      const p1 = this.path[i - 1];
      const p2 = this.path[i];

      const minX = Math.min(p1.x, p2.x);
      const maxX = Math.max(p1.x, p2.x);
      const minY = Math.min(p1.y, p2.y);
      const maxY = Math.max(p1.y, p2.y);

      if (
        gridPos.x >= minX &&
        gridPos.x <= maxX &&
        gridPos.y >= minY &&
        gridPos.y <= maxY
      ) {
        if (p1.x === p2.x && gridPos.x === p1.x) return true;
        if (p1.y === p2.y && gridPos.y === p1.y) return true;
      }
    }
    return false;
  }

  getPathCells(): Set<string> {
    const cells = new Set<string>();
    for (let i = 1; i < this.path.length; i++) {
      const p1 = this.path[i - 1];
      const p2 = this.path[i];

      if (p1.x === p2.x) {
        const minY = Math.min(p1.y, p2.y);
        const maxY = Math.max(p1.y, p2.y);
        for (let y = minY; y <= maxY; y++) {
          cells.add(`${p1.x},${y}`);
        }
      } else {
        const minX = Math.min(p1.x, p2.x);
        const maxX = Math.max(p1.x, p2.x);
        for (let x = minX; x <= maxX; x++) {
          cells.add(`${x},${p1.y}`);
        }
      }
    }
    return cells;
  }

  isAtEnd(progress: number): boolean {
    return progress >= 1;
  }
}
