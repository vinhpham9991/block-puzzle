import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, Play, CheckCircle2, Info, LayoutGrid, X, ChevronRight, ChevronLeft } from 'lucide-react';

// --- Types ---

type ShapeType = 
  | 'U' | 'U_UP' | 'U_DOWN' | 'U_LEFT' | 'U_RIGHT'
  | 'T' | 'T_UP' | 'T_DOWN' | 'T_LEFT' | 'T_RIGHT'
  | 'L' | 'L_UP' | 'L_DOWN' | 'L_LEFT' | 'L_RIGHT'
  | 'I' | 'I2_V' | 'I2_H' | 'I3' | 'I3_V' | 'I3_H' | 'I4' | 'I4_V' | 'I4_H'
  | 'Dot' | 'Cross' 
  | 'L3' | 'L3_1' | 'L3_2' | 'L3_3' | 'L3_4'
  | 'L4_V1' | 'L4_V2' | 'L4_V3' | 'L4_V4' | 'S2x2';

interface Point {
  x: number;
  y: number;
}

interface Block {
  id: string;
  type: ShapeType;
  color: string;
  cells: Point[]; // Relative to top-left
  x: number; // Grid X
  y: number; // Grid Y
  isMatched?: boolean;
}

interface Level {
  id: number;
  gridWidth: number;
  gridHeight: number;
  targetSize?: number; 
  targetSizes?: number[];
  blocks: Block[];
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  createHoles?: boolean;
  initialHoles?: string[];
  noMerge?: boolean;
  multiColor?: boolean;
}

// --- Constants ---

const SHAPES: Record<ShapeType, Point[]> = {
  'L': [{x:0, y:0}, {x:0, y:1}, {x:0, y:2}, {x:1, y:2}],
  'L_UP': [{x:0, y:0}, {x:0, y:1}, {x:0, y:2}, {x:1, y:2}],
  'L_DOWN': [{x:1, y:0}, {x:1, y:1}, {x:1, y:2}, {x:0, y:0}],
  'L_LEFT': [{x:0, y:0}, {x:1, y:0}, {x:2, y:0}, {x:2, y:1}],
  'L_RIGHT': [{x:0, y:1}, {x:1, y:1}, {x:2, y:1}, {x:0, y:0}],
  'T': [{x:0, y:0}, {x:1, y:0}, {x:2, y:0}, {x:1, y:1}],
  'T_UP': [{x:0, y:0}, {x:1, y:0}, {x:2, y:0}, {x:1, y:1}],
  'T_DOWN': [{x:1, y:0}, {x:0, y:1}, {x:1, y:1}, {x:2, y:1}],
  'T_LEFT': [{x:1, y:0}, {x:1, y:1}, {x:1, y:2}, {x:0, y:1}],
  'T_RIGHT': [{x:0, y:0}, {x:0, y:1}, {x:0, y:2}, {x:1, y:1}],
  'U': [{x:0, y:0}, {x:1, y:0}, {x:2, y:0}, {x:0, y:1}, {x:2, y:1}],
  'U_UP': [{x:0, y:0}, {x:1, y:0}, {x:2, y:0}, {x:0, y:1}, {x:2, y:1}],
  'U_DOWN': [{x:0, y:0}, {x:2, y:0}, {x:0, y:1}, {x:1, y:1}, {x:2, y:1}],
  'U_LEFT': [{x:0, y:0}, {x:1, y:0}, {x:1, y:1}, {x:1, y:2}, {x:0, y:2}],
  'U_RIGHT': [{x:0, y:0}, {x:1, y:0}, {x:0, y:1}, {x:0, y:2}, {x:1, y:2}],
  'I': [{x:0, y:0}, {x:0, y:1}],
  'I2_V': [{x:0, y:0}, {x:0, y:1}],
  'I2_H': [{x:0, y:0}, {x:1, y:0}],
  'I3': [{x:0, y:0}, {x:0, y:1}, {x:0, y:2}],
  'I3_V': [{x:0, y:0}, {x:0, y:1}, {x:0, y:2}],
  'I3_H': [{x:0, y:0}, {x:1, y:0}, {x:2, y:0}],
  'I4': [{x:0, y:0}, {x:0, y:1}, {x:0, y:2}, {x:0, y:3}],
  'I4_V': [{x:0, y:0}, {x:0, y:1}, {x:0, y:2}, {x:0, y:3}],
  'I4_H': [{x:0, y:0}, {x:1, y:0}, {x:2, y:0}, {x:3, y:0}],
  'Dot': [{x:0, y:0}],
  'Cross': [{x:1, y:0}, {x:0, y:1}, {x:1, y:1}, {x:2, y:1}, {x:1, y:2}],
  'L3': [{x:0, y:0}, {x:1, y:0}, {x:1, y:1}],
  'L3_1': [{x:0, y:0}, {x:1, y:0}, {x:1, y:1}],
  'L3_2': [{x:0, y:1}, {x:1, y:1}, {x:1, y:0}],
  'L3_3': [{x:1, y:1}, {x:0, y:1}, {x:0, y:0}],
  'L3_4': [{x:1, y:0}, {x:0, y:0}, {x:0, y:1}],
  'L4_V1': [{x:0, y:0}, {x:1, y:0}, {x:0, y:1}, {x:0, y:2}],
  'L4_V2': [{x:0, y:2}, {x:1, y:2}, {x:1, y:1}, {x:1, y:0}],
  'L4_V3': [{x:0, y:0}, {x:1, y:0}, {x:1, y:1}, {x:1, y:2}],
  'L4_V4': [{x:1, y:0}, {x:0, y:0}, {x:0, y:1}, {x:0, y:2}],
  'S2x2': [{x:0, y:0}, {x:1, y:0}, {x:0, y:1}, {x:1, y:1}],
};

const COLORS = {
  red: '#EF4444',
  blue: '#3B82F6',
  green: '#10B981',
  yellow: '#F59E0B',
  purple: '#8B5CF6',
  orange: '#F97316',
  cyan: '#06B6D4',
  pink: '#EC4899',
  obstacle: '#94A3B8',
};

const LEVELS: Level[] = [
  {
    id: 1,
    gridWidth: 4,
    gridHeight: 4,
    targetSize: 2,
    difficulty: 'Easy',
    blocks: [
      { id: 'l1-1', type: 'I', color: COLORS.blue, cells: SHAPES.I, x: 0, y: 1 },
      { id: 'l1-2', type: 'I', color: COLORS.blue, cells: SHAPES.I, x: 2, y: 1 },
    ],
  },
  {
    id: 2,
    gridWidth: 4,
    gridHeight: 4,
    targetSize: 2,
    difficulty: 'Easy',
    blocks: [
      { id: 'l2-1', type: 'Dot', color: COLORS.blue, cells: SHAPES.Dot, x: 0, y: 1 },
      { id: 'l2-2', type: 'Dot', color: COLORS.blue, cells: SHAPES.Dot, x: 0, y: 2 },
      { id: 'l2-3', type: 'I', color: COLORS.blue, cells: SHAPES.I, x: 3, y: 1 },
    ],
  },
  {
    id: 3,
    gridWidth: 4,
    gridHeight: 4,
    targetSize: 2,
    difficulty: 'Medium',
    blocks: [
      { id: 'l3-1', type: 'I', color: COLORS.blue, cells: SHAPES.I, x: 0, y: 1 },
      { id: 'l3-2', type: 'L3_2', color: COLORS.purple, cells: SHAPES.L3_2, x: 1, y: 0 },
      { id: 'l3-3', type: 'I', color: COLORS.blue, cells: SHAPES.I, x: 3, y: 1 },
      { id: 'l3-4', type: 'Dot', color: COLORS.purple, cells: SHAPES.Dot, x: 3, y: 3 },
    ],
  },
  {
    id: 4,
    gridWidth: 4,
    gridHeight: 4,
    targetSize: 3,
    difficulty: 'Medium',
    blocks: [
      { id: 'l4-1', type: 'U', color: COLORS.red, cells: SHAPES.U, x: 0, y: 1 },
      { id: 'l4-2', type: 'Dot', color: COLORS.red, cells: SHAPES.Dot, x: 3, y: 0 },
      { id: 'l4-3', type: 'I3_H', color: COLORS.red, cells: SHAPES.I3_H, x: 1, y: 3 },
    ],
  },
  {
    id: 5,
    gridWidth: 5,
    gridHeight: 4,
    targetSizes: [2, 3],
    difficulty: 'Hard',
    blocks: [
      { id: 'l5-p1', type: 'L3_3', color: COLORS.purple, cells: SHAPES.L3_3, x: 0, y: 0 },
      { id: 'l5-r1', type: 'Dot', color: COLORS.red, cells: SHAPES.Dot, x: 1, y: 0 },
      { id: 'l5-p2', type: 'I3_H', color: COLORS.purple, cells: SHAPES.I3_H, x: 2, y: 1 },
      { id: 'l5-p3', type: 'L3', color: COLORS.purple, cells: SHAPES.L3, x: 0, y: 2 },
      { id: 'l5-r2', type: 'I', color: COLORS.red, cells: SHAPES.I, x: 4, y: 2 },
      { id: 'l5-r3', type: 'Dot', color: COLORS.red, cells: SHAPES.Dot, x: 3, y: 3 },
    ],
  },
  {
    id: 6,
    gridWidth: 5,
    gridHeight: 5,
    targetSizes: [3],
    difficulty: 'Hard',
    blocks: [
      { id: 'l6-o1', type: 'L3_1', color: COLORS.orange, cells: SHAPES.L3_1, x: 0, y: 0 },
      { id: 'l6-o2', type: 'I3_H', color: COLORS.orange, cells: SHAPES.I3_H, x: 2, y: 0 },
      { id: 'l6-o3', type: 'L3_3', color: COLORS.orange, cells: SHAPES.L3_3, x: 0, y: 3 },
      { id: 'l6-b1', type: 'Dot', color: COLORS.blue, cells: SHAPES.Dot, x: 0, y: 1 },
      { id: 'l6-b2', type: 'Dot', color: COLORS.blue, cells: SHAPES.Dot, x: 2, y: 1 },
      { id: 'l6-b3', type: 'T_UP', color: COLORS.blue, cells: SHAPES.T_UP, x: 0, y: 2 },
      { id: 'l6-b4', type: 'I3_H', color: COLORS.blue, cells: SHAPES.I3_H, x: 2, y: 4 },
    ],
  },
  {
    id: 7,
    gridWidth: 6,
    gridHeight: 6,
    targetSizes: [4],
    difficulty: 'Medium',
    blocks: [
      { id: 'l7-1', type: 'I4', color: COLORS.green, cells: SHAPES.I4, x: 0, y: 1 },
      { id: 'l7-2', type: 'L4_V1', color: COLORS.green, cells: SHAPES.L4_V1, x: 1, y: 0 },
      { id: 'l7-3', type: 'I', color: COLORS.green, cells: SHAPES.I, x: 5, y: 1 },
      { id: 'l7-4', type: 'L4_V2', color: COLORS.green, cells: SHAPES.L4_V2, x: 3, y: 3 },
      { id: 'l7-5', type: 'I', color: COLORS.green, cells: SHAPES.I, x: 5, y: 3 },
    ],
  },
  {
    id: 8,
    gridWidth: 6,
    gridHeight: 6,
    targetSizes: [3],
    difficulty: 'Hard',
    blocks: [
      { id: 'l8-1', type: 'U', color: COLORS.red, cells: SHAPES.U, x: 0, y: 0 },
      { id: 'l8-2', type: 'L3_3', color: COLORS.green, cells: SHAPES.L3_3, x: 1, y: 1 },
      { id: 'l8-3', type: 'I3', color: COLORS.green, cells: SHAPES.I3, x: 3, y: 2 },
      { id: 'l8-4', type: 'L3', color: COLORS.green, cells: SHAPES.L3, x: 4, y: 3 },
      { id: 'l8-5', type: 'T_DOWN', color: COLORS.red, cells: SHAPES.T_DOWN, x: 3, y: 4 },
    ],
  },
  {
    id: 9,
    gridWidth: 6,
    gridHeight: 6,
    targetSizes: [2],
    difficulty: 'Hard',
    blocks: [
      // Top Left Area
      { id: 'l9-1', type: 'L3_4', color: COLORS.purple, cells: SHAPES.L3_4, x: 0, y: 0 },
      { id: 'l9-2', type: 'Dot', color: COLORS.green, cells: SHAPES.Dot, x: 1, y: 1 },
      
      // Top Right Area
      { id: 'l9-5', type: 'L3_1', color: COLORS.green, cells: SHAPES.L3_1, x: 4, y: 0 },
      { id: 'l9-4', type: 'Dot', color: COLORS.purple, cells: SHAPES.Dot, x: 4, y: 1 },
      
      // Bottom Left Area
      { id: 'l9-6', type: 'L3_3', color: COLORS.green, cells: SHAPES.L3_3, x: 0, y: 4 },
      { id: 'l9-7', type: 'Dot', color: COLORS.purple, cells: SHAPES.Dot, x: 1, y: 4 },
      
      // Bottom Right Area
      { id: 'l9-10', type: 'L3_2', color: COLORS.purple, cells: SHAPES.L3_2, x: 4, y: 4 },
      { id: 'l9-9', type: 'Dot', color: COLORS.green, cells: SHAPES.Dot, x: 4, y: 4 },
      
      // Middle Bars (Red/Pink)
      { id: 'l9-3', type: 'I2_H', color: COLORS.red, cells: SHAPES.I2_H, x: 2, y: 1 },
      { id: 'l9-8', type: 'I2_H', color: COLORS.red, cells: SHAPES.I2_H, x: 2, y: 4 },
    ],
  },
  {
    id: 10,
    gridWidth: 6,
    gridHeight: 6,
    targetSizes: [2, 3],
    difficulty: 'Hard',
    blocks: [
      { id: 'l10-1', type: 'U', color: COLORS.green, cells: SHAPES.U, x: 3, y: 0 },
      { id: 'l10-2', type: 'T_DOWN', color: COLORS.orange, cells: SHAPES.T_DOWN, x: 3, y: 1 },
      { id: 'l10-3', type: 'I2_H', color: COLORS.red, cells: SHAPES.I2_H, x: 1, y: 2 },
      { id: 'l10-4', type: 'U', color: COLORS.orange, cells: SHAPES.U, x: 0, y: 3 },
      { id: 'l10-5', type: 'I2_H', color: COLORS.red, cells: SHAPES.I2_H, x: 3, y: 3 },
      { id: 'l10-6', type: 'T_DOWN', color: COLORS.green, cells: SHAPES.T_DOWN, x: 0, y: 4 },
    ],
  },
  {
    id: 11,
    gridWidth: 7,
    gridHeight: 7,
    targetSizes: [3],
    difficulty: 'Hard',
    createHoles: true,
    blocks: [
      { id: 'l11-b1', type: 'U', color: COLORS.blue, cells: SHAPES.U, x: 0, y: 0 },
      { id: 'l11-b2', type: 'I3_H', color: COLORS.blue, cells: SHAPES.I3_H, x: 2, y: 2 },
      { id: 'l11-b3', type: 'Dot', color: COLORS.blue, cells: SHAPES.Dot, x: 5, y: 0 },
      { id: 'l11-r1', type: 'L3_1', color: COLORS.red, cells: SHAPES.L3_1, x: 4, y: 4 },
      { id: 'l11-r2', type: 'L3_2', color: COLORS.red, cells: SHAPES.L3_2, x: 0, y: 4 },
      { id: 'l11-r3', type: 'Dot', color: COLORS.red, cells: SHAPES.Dot, x: 6, y: 6 },
      { id: 'l11-r4', type: 'Dot', color: COLORS.red, cells: SHAPES.Dot, x: 6, y: 5 },
      { id: 'l11-r5', type: 'Dot', color: COLORS.red, cells: SHAPES.Dot, x: 5, y: 6 },
    ],
  },
  {
    id: 12,
    gridWidth: 8,
    gridHeight: 8,
    targetSizes: [4],
    difficulty: 'Hard',
    blocks: [
      { id: 'l12-1', type: 'I4_H', color: COLORS.purple, cells: SHAPES.I4_H, x: 4, y: 0 },
      { id: 'l12-2', type: 'I4_H', color: COLORS.purple, cells: SHAPES.I4_H, x: 0, y: 4 },
      { id: 'l12-3', type: 'I4_H', color: COLORS.purple, cells: SHAPES.I4_H, x: 1, y: 5 },
      { id: 'l12-4', type: 'I4_H', color: COLORS.purple, cells: SHAPES.I4_H, x: 4, y: 7 },
      { id: 'l12-obs1', type: 'Dot', color: COLORS.obstacle, cells: SHAPES.Dot, x: 4, y: 4 },
      { id: 'l12-obs2', type: 'Dot', color: COLORS.obstacle, cells: SHAPES.Dot, x: 5, y: 5 },
    ],
  },
];

// --- Helper Components ---

interface BlockComponentProps {
  block: Block;
  cellSize: number;
  isDragging: boolean;
  dragPos: Point | null;
  onPointerDown: (e: React.PointerEvent, block: Block) => void;
}

const BlockComponent: React.FC<BlockComponentProps> = ({ 
  block, 
  cellSize, 
  isDragging, 
  dragPos, 
  onPointerDown 
}) => {
  const isObstacle = block.color === COLORS.obstacle;
  const x = isDragging && dragPos ? dragPos.x : block.x * cellSize;
  const y = isDragging && dragPos ? dragPos.y : block.y * cellSize;

  return (
    <motion.div
      onPointerDown={(e) => onPointerDown(e, block)}
      animate={{
        x,
        y,
        opacity: block.isMatched ? 0 : 1,
        scale: block.isMatched ? 0.8 : (isDragging ? 1.05 : 1),
        zIndex: isDragging ? 50 : 10,
      }}
      transition={{
        type: isDragging ? 'tween' : 'spring',
        duration: isDragging ? 0 : 0.4,
        stiffness: 400,
        damping: 30,
        mass: 0.8,
      }}
      className={`absolute ${isDragging ? 'cursor-grabbing' : (isObstacle ? 'cursor-not-allowed' : 'cursor-grab')} ${block.isMatched ? 'pointer-events-none' : ''}`}
      style={{ touchAction: 'none' }}
    >
      {block.cells.map((cell, i) => {
        const hasTop = block.cells.some(c => c.x === cell.x && c.y === cell.y - 1);
        const hasBottom = block.cells.some(c => c.x === cell.x && c.y === cell.y + 1);
        const hasLeft = block.cells.some(c => c.x === cell.x - 1 && c.y === cell.y);
        const hasRight = block.cells.some(c => c.x === cell.x + 1 && c.y === cell.y);

        return (
          <div
            key={i}
            className="absolute shadow-sm"
            style={{
              width: cellSize,
              height: cellSize,
              left: cell.x * cellSize,
              top: cell.y * cellSize,
              backgroundColor: block.color,
              borderTopLeftRadius: hasTop || hasLeft ? 0 : '12px',
              borderTopRightRadius: hasTop || hasRight ? 0 : '12px',
              borderBottomLeftRadius: hasBottom || hasLeft ? 0 : '12px',
              borderBottomRightRadius: hasBottom || hasRight ? 0 : '12px',
              border: `1px solid rgba(0,0,0,0.1)`,
            }}
          >
            {isObstacle && (
              <div className="absolute inset-0 flex items-center justify-center opacity-20">
                <div className="w-2 h-2 bg-black rounded-full" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent pointer-events-none" />
          </div>
        );
      })}
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [currentLevelIdx, setCurrentLevelIdx] = React.useState(0);
  const [blocks, setBlocks] = React.useState<Block[]>([]);
  const [holes, setHoles] = React.useState<Set<string>>(new Set());
  const [draggingId, setDraggingId] = React.useState<string | null>(null);
  const [dragOffset, setDragOffset] = React.useState({ x: 0, y: 0 });
  const [dragPos, setDragPos] = React.useState<Point | null>(null);
  const [intendedGridPos, setIntendedGridPos] = React.useState<Point | null>(null);
  const [gameStatus, setGameStatus] = React.useState<'playing' | 'won' | 'completed'>('playing');
  const [showLevelSelect, setShowLevelSelect] = React.useState(false);
  const [mergingSquares, setMergingSquares] = React.useState<{id: string, x: number, y: number, size: number, color: string}[]>([]);
  const [moves, setMoves] = React.useState(0);
  const [matchedSquaresCount, setMatchedSquaresCount] = React.useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = React.useState(false);
  const stopAutoPlayRef = React.useRef(false);
  const [dragStartPos, setDragStartPos] = React.useState<Point | null>(null);

  const level = LEVELS[currentLevelIdx];
  const cellSize = 50;
  const boardRef = React.useRef<HTMLDivElement>(null);
  const blocksRef = React.useRef<Block[]>([]);
  const levelRef = React.useRef<Level>(level);

  React.useEffect(() => {
    const lvl = LEVELS[currentLevelIdx];
    const initialBlocks = lvl.blocks.map(b => ({ ...b }));
    setBlocks(initialBlocks);
    blocksRef.current = initialBlocks;
    levelRef.current = lvl;
    setHoles(new Set(lvl.initialHoles || []));
    setGameStatus('playing');
    setDraggingId(null);
    setDragPos(null);
    setIntendedGridPos(null);
    setMergingSquares([]);
    setMoves(0);
    setMatchedSquaresCount(0);
    setIsAutoPlaying(false);
    setDragStartPos(null);
  }, [currentLevelIdx]);

  // Sync blocksRef whenever blocks state changes
  React.useEffect(() => {
    blocksRef.current = blocks;
  }, [blocks]);

  const getBlockingInfo = (block: Block, nextX: number, nextY: number, allBlocks: Block[]) => {
    // Grid bounds
    for (const cell of block.cells) {
      const absX = nextX + cell.x;
      const absY = nextY + cell.y;
      if (absX < 0 || absX >= level.gridWidth || absY < 0 || absY >= level.gridHeight) return 'wall';
      if (holes.has(`${absX},${absY}`)) return 'hole';
    }

    // Other blocks
    for (const other of allBlocks) {
      if (other.id === block.id || other.isMatched) continue;
      for (const bCell of block.cells) {
        const bAbsX = nextX + bCell.x;
        const bAbsY = nextY + bCell.y;
        for (const oCell of other.cells) {
          const oAbsX = other.x + oCell.x;
          const oAbsY = other.y + oCell.y;
          if (bAbsX === oAbsX && bAbsY === oAbsY) return other.id;
        }
      }
    }
    return null;
  };

  React.useEffect(() => {
    if (!draggingId) return;

    const handleMove = (e: PointerEvent) => {
      if (!boardRef.current) return;
      const currentBlocks = blocksRef.current;
      const currentLevel = levelRef.current;
      const block = currentBlocks.find(b => b.id === draggingId);
      if (!block) return;

      const boardRect = boardRef.current.getBoundingClientRect();
      const desiredX = e.clientX - boardRect.left - dragOffset.x;
      const desiredY = e.clientY - boardRect.top - dragOffset.y;

      const targetGridX = Math.round(desiredX / cellSize);
      const targetGridY = Math.round(desiredY / cellSize);

      let currentGridX = block.x;
      let currentGridY = block.y;

      // Step-by-step grid movement for logical position
      const stepX = targetGridX > currentGridX ? 1 : -1;
      while (currentGridX !== targetGridX) {
        if (getBlockingInfo(block, currentGridX + stepX, currentGridY, currentBlocks) === null) {
          currentGridX += stepX;
        } else break;
      }

      const stepY = targetGridY > currentGridY ? 1 : -1;
      while (currentGridY !== targetGridY) {
        if (getBlockingInfo(block, currentGridX, currentGridY + stepY, currentBlocks) === null) {
          currentGridY += stepY;
        } else break;
      }

      const tetherX = currentGridX * cellSize;
      const tetherY = currentGridY * cellSize;
      const pullX = (desiredX - tetherX) * 0.3;
      const pullY = (desiredY - tetherY) * 0.3;

      setDragPos({ x: tetherX + pullX, y: tetherY + pullY });
      setIntendedGridPos({ x: currentGridX, y: currentGridY });
      
      if (currentGridX !== block.x || currentGridY !== block.y) {
        const nextBlocks = currentBlocks.map(b => 
          b.id === draggingId ? { ...b, x: currentGridX, y: currentGridY } : b
        );
        setBlocks(nextBlocks);
        blocksRef.current = nextBlocks;
      }
    };

    const handleUp = () => {
      if (draggingId && dragStartPos) {
        const block = blocksRef.current.find(b => b.id === draggingId);
        if (block && (block.x !== dragStartPos.x || block.y !== dragStartPos.y)) {
          setMoves(prev => prev + 1);
        }
      }
      setDraggingId(null);
      setDragPos(null);
      setIntendedGridPos(null);
      setDragStartPos(null);
      checkMatches();
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [draggingId, dragOffset]);

  const handlePointerDown = (e: React.PointerEvent, block: Block) => {
    if (gameStatus !== 'playing' || block.isMatched || block.color === COLORS.obstacle || isAutoPlaying) return;
    
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setDraggingId(block.id);
    setDragStartPos({ x: block.x, y: block.y });
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setDragPos({
      x: block.x * cellSize,
      y: block.y * cellSize
    });
  };

  const checkMatches = () => {
    const currentBlocks = blocksRef.current;
    const colorGroups: Record<string, Block[]> = {};
    
    if (level.multiColor) {
      // For multiColor levels, we can match squares of any color combination
      colorGroups['mixed'] = currentBlocks.filter(b => b.color !== COLORS.obstacle && !b.isMatched);
    } else {
      currentBlocks.forEach(b => {
        if (b.color === COLORS.obstacle || b.isMatched) return;
        if (!colorGroups[b.color]) colorGroups[b.color] = [];
        colorGroups[b.color].push(b);
      });
    }

    const allMatchedIds = new Set<string>();
    const newMergingSquares: {id: string, x: number, y: number, size: number, color: string}[] = [];

    for (const [color, group] of Object.entries(colorGroups)) {
      const totalCells = group.reduce((sum, b) => sum + b.cells.length, 0);
      
      const sizesToCheck = new Set<number>();
      if (level.targetSizes) {
        level.targetSizes.forEach(s => sizesToCheck.add(s));
      } else if (level.targetSize) {
        sizesToCheck.add(level.targetSize);
      }
      
      const sqrtTotal = Math.sqrt(totalCells);
      if (Number.isInteger(sqrtTotal)) sizesToCheck.add(sqrtTotal);
      
      const sortedSizes = Array.from(sizesToCheck).filter(s => s >= 2).sort((a, b) => b - a);

      for (const S of sortedSizes) {
        for (let y = 0; y <= level.gridHeight - S; y++) {
          for (let x = 0; x <= level.gridWidth - S; x++) {
            // Skip if this area overlaps with already matched blocks in this call
            const blocksInSquare = group.filter(b => 
              !allMatchedIds.has(b.id) && 
              b.cells.some(c => {
                const absX = b.x + c.x;
                const absY = b.y + c.y;
                return absX >= x && absX < x + S && absY >= y && absY < y + S;
              })
            );

            if (blocksInSquare.length === 0) continue;

          const coveredCells = new Set<string>();
          let allBlocksEntirelyInside = true;
          const matchedIdsForThisSquare = new Set<string>();

          for (const b of blocksInSquare) {
            let blockEntirelyInside = true;
            for (const c of b.cells) {
              const absX = b.x + c.x;
              const absY = b.y + c.y;
              if (absX >= x && absX < x + S && absY >= y && absY < y + S) {
                coveredCells.add(`${absX},${absY}`);
              } else {
                blockEntirelyInside = false;
              }
            }
            if (blockEntirelyInside) {
              matchedIdsForThisSquare.add(b.id);
            } else {
              allBlocksEntirelyInside = false;
            }
          }

            if (coveredCells.size === S * S && allBlocksEntirelyInside) {
              // Match found for this square!
              matchedIdsForThisSquare.forEach(id => allMatchedIds.add(id));
              // Use the color of the first block if it's a mixed square
              const squareColor = color === 'mixed' ? blocksInSquare[0].color : color;
              newMergingSquares.push({ id: `${color}-${x}-${y}`, x, y, size: S, color: squareColor });
            }
        }
      }
    }
  }

    if (allMatchedIds.size > 0) {
      // Mark blocks as matched
      const matchedBlocks = currentBlocks.map(b => allMatchedIds.has(b.id) ? { ...b, isMatched: true } : b);
      setBlocks(matchedBlocks);
      blocksRef.current = matchedBlocks;
      setMergingSquares(newMergingSquares);
      setMatchedSquaresCount(prev => prev + newMergingSquares.length);

      setTimeout(() => {
        setBlocks(prev => {
          const updated = prev.filter(b => !allMatchedIds.has(b.id));
          blocksRef.current = updated;
          if (!updated.some(b => b.color !== COLORS.obstacle)) {
            setGameStatus('won');
          }
          return updated;
        });
        
        if (level.createHoles) {
          setHoles(prev => {
            const next = new Set(prev);
            newMergingSquares.forEach(sq => {
              for (let sy = 0; sy < sq.size; sy++) {
                for (let sx = 0; sx < sq.size; sx++) {
                  next.add(`${sq.x + sx},${sq.y + sy}`);
                }
              }
            });
            return next;
          });
        }
        setMergingSquares([]);
      }, 800);
      return true;
    }
    return false;
  };

  const nextLevel = () => {
    if (currentLevelIdx === LEVELS.length - 1) {
      setGameStatus('completed');
    } else {
      setCurrentLevelIdx(prev => prev + 1);
    }
  };

  const resetLevel = () => {
    const lvl = LEVELS[currentLevelIdx];
    setBlocks(lvl.blocks.map(b => ({ ...b })));
    setHoles(new Set(lvl.initialHoles || []));
    setGameStatus('playing');
    setMergingSquares([]);
  };

  const backtrackSolve = (blocksToPlace: Block[], index: number, targetCells: Set<string>, placements: {id: string, x: number, y: number}[]): {id: string, x: number, y: number}[] | null => {
    if (targetCells.size === 0) return placements;
    if (index === blocksToPlace.length) return null;

    const block = blocksToPlace[index];
    
    // Option 1: Try placing the current block
    let minX = 100, minY = 100, maxX = -1, maxY = -1;
    targetCells.forEach(key => {
      const [x, y] = key.split(',').map(Number);
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    });

    const bMinX = Math.min(...block.cells.map(c => c.x));
    const bMaxX = Math.max(...block.cells.map(c => c.x));
    const bMinY = Math.min(...block.cells.map(c => c.y));
    const bMaxY = Math.max(...block.cells.map(c => c.y));

    for (let y = minY - bMinY; y <= maxY - bMaxY; y++) {
      for (let x = minX - bMinX; x <= maxX - bMaxX; x++) {
        let canPlace = true;
        const currentBlockCells: string[] = [];
        for (const cell of block.cells) {
          const absX = x + cell.x;
          const absY = y + cell.y;
          const key = `${absX},${absY}`;
          if (!targetCells.has(key)) {
            canPlace = false;
            break;
          }
          currentBlockCells.push(key);
        }

        if (canPlace) {
          let overlaps = false;
          for (const p of placements) {
            const otherBlock = blocksToPlace.find(b => b.id === p.id);
            if (!otherBlock) continue;
            for (const c1 of block.cells) {
              for (const c2 of otherBlock.cells) {
                if (x + c1.x === p.x + c2.x && y + c1.y === p.y + c2.y) {
                  overlaps = true;
                  break;
                }
              }
              if (overlaps) break;
            }
            if (overlaps) break;
          }
          
          if (!overlaps) {
            const nextTarget = new Set(targetCells);
            currentBlockCells.forEach(key => nextTarget.delete(key));
            const result = backtrackSolve(blocksToPlace, index + 1, nextTarget, [...placements, { id: block.id, x, y }]);
            if (result) return result;
          }
        }
      }
    }

    // Option 2: Skip the current block
    return backtrackSolve(blocksToPlace, index + 1, targetCells, placements);
  };

  const isMoveLegalInState = (block: Block, nx: number, ny: number, statePos: Record<string, Point>, allBlocks: Block[]) => {
    // Boundary and hole check
    for (const cell of block.cells) {
      const ax = nx + cell.x;
      const ay = ny + cell.y;
      if (ax < 0 || ax >= level.gridWidth || ay < 0 || ay >= level.gridHeight) return false;
      if (holes.has(`${ax},${ay}`)) return false;
    }

    // Collision check with other blocks in this state
    for (const otherId in statePos) {
      if (otherId === block.id) continue;
      const otherBlock = allBlocks.find(b => b.id === otherId)!;
      const otherP = statePos[otherId];
      
      // Quick bounding box check to skip detailed cell checks
      const b1 = { x1: nx, y1: ny, x2: nx + 3, y2: ny + 3 }; // Blocks are max 4x4
      const b2 = { x1: otherP.x, y1: otherP.y, x2: otherP.x + 3, y2: otherP.y + 3 };
      if (b1.x1 > b2.x2 || b1.x2 < b2.x1 || b1.y1 > b2.y2 || b1.y2 < b2.y1) {
        continue;
      }

      for (const c1 of block.cells) {
        for (const c2 of otherBlock.cells) {
          if (nx + c1.x === otherP.x + c2.x && ny + c1.y === otherP.y + c2.y) {
            return false;
          }
        }
      }
    }
    return true;
  };

  const findAllTargetAreasForColor = (color: string, currentBlocks: Block[]) => {
    const group = currentBlocks.filter(b => b.color === color && !b.isMatched);
    if (group.length === 0) return [];

    const totalCells = group.reduce((sum, b) => sum + b.cells.length, 0);
    
    const sizesToCheck = new Set<number>();
    if (level.targetSize) sizesToCheck.add(level.targetSize);
    const sqrtTotal = Math.sqrt(totalCells);
    if (Number.isInteger(sqrtTotal)) sizesToCheck.add(sqrtTotal);
    
    const sortedSizes = Array.from(sizesToCheck).filter(s => s >= 2 && s * s <= totalCells).sort((a, b) => b - a);
    if (sortedSizes.length === 0) return [];

    const permanentObstacles = new Set<string>();
    currentBlocks.forEach(b => {
      if (b.color === COLORS.obstacle || b.isMatched) {
        b.cells.forEach(c => permanentObstacles.add(`${b.x + c.x},${b.y + c.y}`));
      }
    });
    holes.forEach(h => permanentObstacles.add(h));

    const targetAreas: { cells: Point[], size: number }[] = [];

    for (const S of sortedSizes) {
      for (let sy = 0; sy <= level.gridHeight - S; sy++) {
        for (let sx = 0; sx <= level.gridWidth - S; sx++) {
          let areaClear = true;
          const areaCells: Point[] = [];
          for (let y = sy; y < sy + S; y++) {
            for (let x = sx; x < sx + S; x++) {
              if (permanentObstacles.has(`${x},${y}`)) {
                areaClear = false;
                break;
              }
              areaCells.push({ x, y });
            }
            if (!areaClear) break;
          }
          if (areaClear) {
            targetAreas.push({ cells: areaCells, size: S });
          }
        }
      }
      if (targetAreas.length > 0) break;
    }
    return targetAreas;
  };

  const solveForColor = async (targetColor: string, currentBlocks: Block[]) => {
    const targetAreas = findAllTargetAreasForColor(targetColor, currentBlocks);
    if (targetAreas.length === 0) return null;

    const activeBlocks = currentBlocks.filter(b => !b.isMatched);
    const targetColorBlocks = activeBlocks.filter(b => b.color === targetColor);
    const blockIds = activeBlocks.map(b => b.id);
    
    const getBoardKey = (bPos: Record<string, Point>) => {
      let key = "";
      for (let i = 0; i < blockIds.length; i++) {
        const p = bPos[blockIds[i]];
        key += `${p.x},${p.y}|`;
      }
      return key;
    };

    const initialPos: Record<string, Point> = {};
    activeBlocks.forEach(b => {
      initialPos[b.id] = { x: b.x, y: b.y };
    });

    const getHeuristic = (pos: Record<string, Point>) => {
      let minTotalDist = Infinity;
      for (const area of targetAreas) {
        const blockDistances = targetColorBlocks.map(block => {
          const p = pos[block.id];
          let dist = 0;
          for (const cell of block.cells) {
            const ax = p.x + cell.x;
            const ay = p.y + cell.y;
            let minCellDist = Infinity;
            for (const targetCell of area.cells) {
              const d = Math.abs(ax - targetCell.x) + Math.abs(ay - targetCell.y);
              if (d < minCellDist) minCellDist = d;
            }
            dist += minCellDist;
          }
          return { id: block.id, dist, cells: block.cells.length };
        });

        blockDistances.sort((a, b) => a.dist - b.dist);

        let areaDist = 0;
        let cellsCovered = 0;
        const targetCellsNeeded = area.size * area.size;
        
        for (const b of blockDistances) {
          areaDist += b.dist;
          cellsCovered += b.cells;
          if (cellsCovered >= targetCellsNeeded) break;
        }
        
        if (areaDist < minTotalDist) minTotalDist = areaDist;
      }
      return minTotalDist;
    };

    const initialH = getHeuristic(initialPos);
    const buckets: Record<number, { pos: Record<string, Point>, moves: {blockId: string, to: Point}[], h: number }[]> = {};
    buckets[initialH] = [{ pos: initialPos, moves: [], h: initialH }];
    
    const visited = new Set<string>();
    visited.add(getBoardKey(initialPos));

    let nodesProcessed = 0;
    const MAX_NODES = 80000; 
    let minH = initialH;
    let queueSize = 1;

    const checkGoal = (pos: Record<string, Point>) => {
      // Check if any target area is filled by target color blocks
      for (const area of targetAreas) {
        const cellsInArea = new Set<string>();
        for (const block of targetColorBlocks) {
          const p = pos[block.id];
          for (const cell of block.cells) {
            const ax = p.x + cell.x;
            const ay = p.y + cell.y;
            if (area.cells.some(tc => tc.x === ax && tc.y === ay)) {
              cellsInArea.add(`${ax},${ay}`);
            }
          }
        }
        if (cellsInArea.size === area.size * area.size) return true;
      }
      return false;
    };

    while (queueSize > 0 && nodesProcessed < MAX_NODES) {
      if (stopAutoPlayRef.current) return null;
      
      if (nodesProcessed % 500 === 0 && nodesProcessed > 0) {
        await new Promise(resolve => setTimeout(resolve, 0));
      }

      while (!buckets[minH] || buckets[minH].length === 0) {
        minH++;
        if (minH > 2000) return null; 
      }

      const { pos, moves, h } = buckets[minH].pop()!;
      queueSize--;
      nodesProcessed++;

      if (h === 0 || checkGoal(pos)) return moves;

      const grid = new Array(level.gridWidth * level.gridHeight).fill(null);
      for (const bId of blockIds) {
        const b = activeBlocks.find(block => block.id === bId)!;
        const p = pos[bId];
        for (const cell of b.cells) {
          grid[(p.y + cell.y) * level.gridWidth + (p.x + cell.x)] = bId;
        }
      }

      for (const blockId of blockIds) {
        const block = activeBlocks.find(b => b.id === blockId)!;
        const currentP = pos[blockId];

        const directions = [{dx:1, dy:0}, {dx:-1, dy:0}, {dx:0, dy:1}, {dx:0, dy:-1}];
        for (const {dx, dy} of directions) {
          const nx = currentP.x + dx;
          const ny = currentP.y + dy;

          let canMove = true;
          for (const cell of block.cells) {
            const ax = nx + cell.x;
            const ay = ny + cell.y;
            if (ax < 0 || ax >= level.gridWidth || ay < 0 || ay >= level.gridHeight || holes.has(`${ax},${ay}`)) {
              canMove = false;
              break;
            }
            const occupant = grid[ay * level.gridWidth + ax];
            if (occupant && occupant !== blockId) {
              canMove = false;
              break;
            }
          }

          if (canMove) {
            const nextPos = { ...pos, [blockId]: { x: nx, y: ny } };
            const key = getBoardKey(nextPos);
            if (!visited.has(key)) {
              visited.add(key);
              const nextH = getHeuristic(nextPos);
              if (!buckets[nextH]) buckets[nextH] = [];
              buckets[nextH].push({ 
                pos: nextPos, 
                moves: [...moves, { blockId, to: { x: nx, y: ny } }],
                h: nextH
              });
              queueSize++;
              if (nextH < minH) minH = nextH;
            }
          }
        }
      }
    }
    return null;
  };

  const autoPlay = async () => {
    if (isAutoPlaying || gameStatus !== 'playing') return;
    setIsAutoPlaying(true);
    stopAutoPlayRef.current = false;

    const colors: string[] = Array.from(new Set(blocks.filter(b => b.color !== COLORS.obstacle && !b.isMatched).map(b => b.color)));
    
    if (colors.length === 0) {
      setIsAutoPlaying(false);
      return;
    }

    // Evaluate all colors and find the first one that has a solution (including moving obstacles)
    for (const targetColor of colors) {
      if (stopAutoPlayRef.current) break;
      const moveSequence = await solveForColor(targetColor, blocksRef.current);

      if (moveSequence && moveSequence.length > 0) {
        // Execute the planned sequence
        for (const move of moveSequence) {
          if (stopAutoPlayRef.current) break;
          const nextBlocks = blocksRef.current.map(b => 
            b.id === move.blockId ? { ...b, x: move.to.x, y: move.to.y } : b
          );
          setBlocks(nextBlocks);
          blocksRef.current = nextBlocks;
          setMoves(m => m + 1);
          
          // Check for matches after each move to stop early if a square is formed
          if (checkMatches()) {
            await new Promise(r => setTimeout(r, 850)); // Wait for match animation
            break; 
          }
          
          await new Promise(r => setTimeout(r, 100)); // Fast animation for planned moves
        }
        
        // Target achieved or match found, stop this cycle
        break; 
      }
    }

    setIsAutoPlaying(false);
  };

  const stopAutoPlay = () => {
    stopAutoPlayRef.current = true;
    setIsAutoPlaying(false);
  };

  const targetSizes = React.useMemo(() => {
    const sizes = new Set<number>();
    if (level.targetSizes) {
      level.targetSizes.forEach(s => sizes.add(s));
    } else if (level.targetSize) {
      sizes.add(level.targetSize);
    }
    
    const counts: Record<string, number> = {};
    level.blocks.forEach(b => {
      if (b.color === COLORS.obstacle) return;
      counts[b.color] = (counts[b.color] || 0) + b.cells.length;
    });
    Object.values(counts).forEach(c => {
      const s = Math.sqrt(c);
      if (Number.isInteger(s) && s >= 2) sizes.add(s);
    });
    
    return Array.from(sizes).sort((a, b) => a - b);
  }, [level]);

  const totalSquaresTarget = React.useMemo(() => {
    const counts: Record<string, number> = {};
    level.blocks.forEach(b => {
      if (b.color === COLORS.obstacle) return;
      counts[b.color] = (counts[b.color] || 0) + b.cells.length;
    });
    
    let total = 0;
    Object.values(counts).forEach(count => {
      // If specific target sizes are defined, try to match the count to one of them
      if (level.targetSizes) {
        const matchingSize = level.targetSizes.find(s => count % (s * s) === 0 || count >= (s * s));
        if (matchingSize) {
          total += Math.floor(count / (matchingSize * matchingSize));
          return;
        }
      }
      
      const s = level.targetSize || Math.sqrt(count);
      if (s >= 2) {
        total += Math.floor(count / (s * s));
      }
    });
    return total;
  }, [level]);

  return (
    <div 
      className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center p-6 font-sans text-[#1A1A1A] select-none"
    >
      {/* Header */}
      <div className="w-full max-w-md mb-8 flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold tracking-tight">Square Matcher</h1>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-widest">
            Level {level.id} • {level.difficulty} • {moves} Moves <span className="text-indigo-600 font-bold ml-2 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">Target: {matchedSquaresCount}/{totalSquaresTarget} Squares</span>
          </p>
        </div>
        <div className="flex gap-2">
          {isAutoPlaying ? (
            <button 
              onClick={stopAutoPlay}
              className="p-2 bg-red-50 rounded-lg shadow-sm border border-red-200 hover:bg-red-100 transition-colors flex items-center gap-1"
              title="Stop Auto Play"
            >
              <X size={16} className="text-red-500" />
              <span className="text-[10px] font-bold text-red-500 uppercase">Stop</span>
            </button>
          ) : (
            <button 
              onClick={autoPlay}
              disabled={gameStatus !== 'playing'}
              className="p-2 bg-white rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
              title="Auto Play"
            >
              <Play size={16} className="text-slate-600" />
              <span className="text-[10px] font-bold text-slate-500 uppercase">Auto</span>
            </button>
          )}
          <button 
            onClick={() => setShowLevelSelect(true)}
            className="p-2 bg-white rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            <LayoutGrid size={20} className="text-slate-600" />
          </button>
          <button 
            onClick={resetLevel}
            className="p-2 bg-white rounded-lg shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            <RotateCcw size={20} className="text-slate-600" />
          </button>
        </div>
      </div>

      {/* Game Board Container */}
      <div className="relative p-8 bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100">
        <div 
          ref={boardRef}
          className="relative bg-black rounded-xl overflow-hidden border border-slate-200"
          style={{
            width: level.gridWidth * cellSize,
            height: level.gridHeight * cellSize,
          }}
        >
          {/* Grid Lines */}
          <div className="absolute inset-0 grid" style={{
            gridTemplateColumns: `repeat(${level.gridWidth}, 1fr)`,
            gridTemplateRows: `repeat(${level.gridHeight}, 1fr)`,
          }}>
            {Array.from({ length: level.gridWidth * level.gridHeight }).map((_, i) => {
              const x = i % level.gridWidth;
              const y = Math.floor(i / level.gridWidth);
              const isHole = holes.has(`${x},${y}`);
              return (
                <div 
                  key={i} 
                  className={`border-[0.5px] border-slate-200/50 ${isHole ? 'bg-transparent' : 'bg-slate-50'}`}
                />
              );
            })}
          </div>

          {/* Shadow Preview */}
          {draggingId && intendedGridPos && (
            <div 
              className="absolute pointer-events-none z-0"
              style={{
                left: intendedGridPos.x * cellSize,
                top: intendedGridPos.y * cellSize,
              }}
            >
              {(() => {
                const draggingBlock = blocks.find(b => b.id === draggingId);
                return draggingBlock?.cells.map((cell, i) => (
                  <div 
                    key={i}
                    className="absolute border-2 border-dashed"
                    style={{
                      width: cellSize,
                      height: cellSize,
                      left: cell.x * cellSize,
                      top: cell.y * cellSize,
                      borderRadius: '12px',
                      borderColor: draggingBlock.color,
                      backgroundColor: `${draggingBlock.color}20`, // 20 is hex for ~12% opacity
                    }}
                  />
                ));
              })()}
            </div>
          )}

          {/* Merging Square Animation */}
          <AnimatePresence>
            {mergingSquares.map(sq => (
              <motion.div
                key={sq.id}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.2, opacity: 0 }}
                className="absolute rounded-xl z-40 shadow-lg"
                style={{
                  left: sq.x * cellSize + 2,
                  top: sq.y * cellSize + 2,
                  width: sq.size * cellSize - 4,
                  height: sq.size * cellSize - 4,
                  backgroundColor: sq.color,
                  border: '2px solid white',
                }}
              />
            ))}
          </AnimatePresence>

          {/* Blocks */}
          {blocks.map(block => (
            <BlockComponent
              key={block.id}
              block={block}
              cellSize={cellSize}
              isDragging={draggingId === block.id}
              dragPos={dragPos}
              onPointerDown={handlePointerDown}
            />
          ))}
        </div>

        {/* Target Indicator */}
        <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 px-6 py-2 bg-indigo-600 text-white text-[11px] font-black uppercase tracking-[0.25em] rounded-full shadow-xl shadow-indigo-200 border-2 border-white whitespace-nowrap z-50 flex items-center gap-2">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
          Target: {totalSquaresTarget} {totalSquaresTarget > 1 ? 'Squares' : 'Square'} ({targetSizes.map(s => `${s}x${s}`).join(' & ')})
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-12 max-w-xs text-center">
        <div className="flex items-center justify-center gap-2 mb-2 text-slate-400">
          <Info size={14} />
          <span className="text-[10px] font-bold uppercase tracking-widest">How to play</span>
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          Drag blocks to form perfect <span className="font-bold text-slate-900">{targetSizes.map(s => `${s}x${s}`).join(' or ')} squares</span> using all pieces of the same color. Blocks cannot overlap.
        </p>
      </div>

      {/* Modals & Overlays */}
      <AnimatePresence>
        {showLevelSelect && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLevelSelect(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-bold">Select Level</h2>
                <button onClick={() => setShowLevelSelect(false)} className="p-1 hover:bg-slate-100 rounded-full">
                  <X size={20} className="text-slate-400" />
                </button>
              </div>
              <div className="p-6 grid grid-cols-4 gap-3">
                {LEVELS.map((l, idx) => (
                  <button
                    key={l.id}
                    onClick={() => {
                      setCurrentLevelIdx(idx);
                      setShowLevelSelect(false);
                    }}
                    className={`aspect-square rounded-xl flex flex-col items-center justify-center transition-all ${
                      currentLevelIdx === idx 
                        ? 'bg-slate-900 text-white shadow-lg' 
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-sm font-bold">{l.id}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}

        {gameStatus === 'won' && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-8 text-center"
            >
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={32} />
              </div>
              <h2 className="text-2xl font-bold mb-2">Level Complete!</h2>
              <p className="text-slate-500 text-sm mb-8">You've successfully formed the square.</p>
              <button 
                onClick={nextLevel}
                className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
              >
                Next Level <ChevronRight size={18} />
              </button>
            </motion.div>
          </div>
        )}

        {gameStatus === 'completed' && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-slate-900/90 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="relative text-center text-white max-w-xs"
            >
              <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-8">
                <Play size={40} className="fill-white" />
              </div>
              <h2 className="text-4xl font-bold mb-4">Mastered!</h2>
              <p className="text-slate-400 text-sm mb-12">You've completed all {LEVELS.length} levels of Square Matcher. You are a true puzzle architect.</p>
              <button 
                onClick={() => {
                  setCurrentLevelIdx(0);
                  setGameStatus('playing');
                }}
                className="w-full py-4 bg-white text-slate-900 font-bold rounded-xl hover:bg-slate-100 transition-colors"
              >
                Play Again
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
