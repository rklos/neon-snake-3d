import { tileKey, type Level, type Tile } from '../../game/board/board.ts';

const key = 'snake.editor.boards.v1';
type SavedBoard = Omit<Level, 'tiles'> & { tiles: Tile[] };

export function loadBoards(storage: Storage): Level[] {
  const boards: SavedBoard[] = JSON.parse(storage.getItem(key) ?? '[]');
  return boards.map(board => ({ ...board, tiles: new Map(board.tiles.map(tile => [tileKey(tile), tile])) }));
}

export function saveBoard(storage: Storage, level: Level): Level[] {
  const boards = loadBoards(storage).filter(board => board.name !== level.name);
  boards.push(level);
  storage.setItem(key, JSON.stringify(boards.map(board => ({ ...board, tiles: [...board.tiles.values()] }))));
  return loadBoards(storage);
}
