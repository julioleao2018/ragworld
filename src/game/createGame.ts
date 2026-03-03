import Phaser from 'phaser';

import { MainScene } from '../scenes/MainScene';

export const GAME_WIDTH = 320;
export const GAME_HEIGHT = 180;
export const GAME_ZOOM = 4;

export function createGame(parent: string | HTMLElement = 'app'): Phaser.Game {
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#0b1020',
    pixelArt: true,
    roundPixels: true,
    render: {
      antialias: false,
      antialiasGL: false,
      pixelArt: true,
      roundPixels: true
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false
      }
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      zoom: GAME_ZOOM
    },
    scene: [MainScene]
  };

  return new Phaser.Game(config);
}
