import Phaser from 'phaser';

import { Player } from '../entities/Player';
import { WanderNpc } from '../entities/WanderNpc';
import {
  filterObjectsByType,
  findObjectByName,
  getObjectLayerObjects,
  objectToWorldPoint
} from '../maps/tiled';

const MAP_URL = new URL('../maps/level-spring.json', import.meta.url).href;
const TILESET_URL = new URL('../../assets/Tileset/Tileset Spring.png', import.meta.url).href;
const PLAYER_WALK_URL = new URL('../assets/characters/walk.png', import.meta.url).href;
const PLAYER_IDLE_URL = new URL('../assets/characters/idle.png', import.meta.url).href;

const CHEST_URL = new URL('../assets/objects/chest.png', import.meta.url).href;
const FENCE_URL = new URL('../assets/objects/fence.png', import.meta.url).href;
const MAPLE_TREE_URL = new URL('../assets/objects/maple-tree.png', import.meta.url).href;
const CHICKEN_URL = new URL('../assets/animals/chicken-red.png', import.meta.url).href;

export class MainScene extends Phaser.Scene {
  private player!: Player;
  private npcs: WanderNpc[] = [];
  private debugText?: Phaser.GameObjects.Text;
  private showDebug = false;

  constructor() {
    super({ key: 'MainScene' });
  }

  preload(): void {
    this.load.tilemapTiledJSON('map', MAP_URL);
    this.load.image('tiles', TILESET_URL);

    this.load.spritesheet('player', PLAYER_WALK_URL, {
      frameWidth: 32,
      frameHeight: 32
    });

    this.load.spritesheet('playerIdle', PLAYER_IDLE_URL, {
      frameWidth: 32,
      frameHeight: 32
    });

    // Props/NPCs (MVPs seguintes):
    this.load.image('prop-chest', CHEST_URL);
    this.load.image('prop-fence', FENCE_URL);
    this.load.image('prop-maple-tree', MAPLE_TREE_URL);
    // chicken-red.png = 64x32 => 4x2 frames de 16x16
    this.load.spritesheet('npc-chicken', CHICKEN_URL, {
      frameWidth: 16,
      frameHeight: 16
    });
  }

  create(): void {
    this.showDebug =
      import.meta.env.DEV &&
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('debug') === '1';

    if (this.showDebug) {
      this.debugText = this.add
        .text(6, 6, 'create(): start', {
          fontSize: '12px',
          color: '#ffffff'
        })
        .setScrollFactor(0)
        .setDepth(1000);
    }

    try {
      const map = this.make.tilemap({ key: 'map' });

      const tileset = map.addTilesetImage('tileset', 'tiles', 16, 16, 0, 0);
      if (!tileset) {
        throw new Error('Tileset "tileset" não encontrado no tilemap.');
      }

      const groundLayer = map.createLayer('ground', tileset, 0, 0);
      const collisionLayer = map.createLayer('collision', tileset, 0, 0);

      if (!groundLayer || !collisionLayer) {
        throw new Error('Camadas "ground" e/ou "collision" não encontradas no tilemap.');
      }

      groundLayer.setDepth(0);
      collisionLayer.setDepth(1);

      // Regra simples de colisão: qualquer tile não-zero nessa layer colide.
      collisionLayer.setCollisionBetween(1, 9999);

      this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);

      // Animações básicas (sem combate/inventário ainda)
      // Walk.png: 6 colunas x 3 linhas (18 frames)
      // Idle.png: 4 colunas x 3 linhas (12 frames)
      // Ordem das linhas (row-major) neste pack:
      // - row 0: down (frente)
      // - row 1: up (costas)
      // - row 2: side (lateral)
      const walkFramesPerRow = 6;
      const idleFramesPerRow = 4;

      const ensureAnim = (config: Phaser.Types.Animations.Animation & { key: string }) => {
        if (!this.anims.exists(config.key)) this.anims.create(config);
      };

      ensureAnim({
        key: 'player-walk-down',
        frames: this.anims.generateFrameNumbers('player', {
          start: 0,
          end: walkFramesPerRow - 1
        }),
        frameRate: 10,
        repeat: -1
      });

      ensureAnim({
        key: 'player-walk-up',
        frames: this.anims.generateFrameNumbers('player', {
          start: walkFramesPerRow,
          end: walkFramesPerRow * 2 - 1
        }),
        frameRate: 10,
        repeat: -1
      });

      ensureAnim({
        key: 'player-walk-side',
        frames: this.anims.generateFrameNumbers('player', {
          start: walkFramesPerRow * 2,
          end: walkFramesPerRow * 3 - 1
        }),
        frameRate: 10,
        repeat: -1
      });

      ensureAnim({
        key: 'player-idle-down',
        frames: this.anims.generateFrameNumbers('playerIdle', {
          start: 0,
          end: idleFramesPerRow - 1
        }),
        frameRate: 6,
        repeat: -1
      });

      ensureAnim({
        key: 'player-idle-up',
        frames: this.anims.generateFrameNumbers('playerIdle', {
          start: idleFramesPerRow,
          end: idleFramesPerRow * 2 - 1
        }),
        frameRate: 6,
        repeat: -1
      });

      ensureAnim({
        key: 'player-idle-side',
        frames: this.anims.generateFrameNumbers('playerIdle', {
          start: idleFramesPerRow * 2,
          end: idleFramesPerRow * 3 - 1
        }),
        frameRate: 6,
        repeat: -1
      });

      // NPC chicken (simples): animação leve com frames 0..3
      ensureAnim({
        key: 'npc-chicken-walk',
        frames: this.anims.generateFrameNumbers('npc-chicken', { start: 0, end: 3 }),
        frameRate: 8,
        repeat: -1
      });

      // Teclado pode estar indisponível em alguns ambientes/configs; não deixe a cena quebrar por isso.
      const keyboard = this.input.keyboard;
      const stubKey = { isDown: false } as unknown as Phaser.Input.Keyboard.Key;
      const keys = (keyboard?.addKeys('W,A,S,D') as Record<string, Phaser.Input.Keyboard.Key> | undefined) ?? {
        W: stubKey,
        A: stubKey,
        S: stubKey,
        D: stubKey
      };

      const spawnObj = findObjectByName(map, 'objects', 'spawn_player');
      const spawnPoint = spawnObj ? objectToWorldPoint(spawnObj) : undefined;
      const spawnX = spawnPoint?.x ?? 48;
      const spawnY = spawnPoint?.y ?? 48;

      this.player = new Player({
      scene: this,
      x: spawnX,
      y: spawnY,
      texture: 'player',
      frame: 0,
      input: {
        up: keys.W,
        left: keys.A,
        down: keys.S,
        right: keys.D
      }
    });

      this.player.setDepth(Math.floor(this.player.y));

      this.physics.add.collider(this.player, collisionLayer);

    // Props / NPCs via Tiled object layer
    // Convenção: usar Object Layer chamada "objects" e tipos:
    // - prop_chest / prop_fence / prop_tree_maple
    // - npc_chicken
      const objects = getObjectLayerObjects(map, 'objects');

      const propBodies = this.physics.add.staticGroup();

      const spawnProp = (type: string, textureKey: string, origin: { x: number; y: number }) => {
        for (const obj of filterObjectsByType(objects, type)) {
          const point = obj.point ? new Phaser.Math.Vector2(obj.x, obj.y) : objectToWorldPoint(obj);
          if (!point) continue;

          const img = this.physics.add.staticImage(point.x, point.y, textureKey);
          img.setOrigin(origin.x, origin.y);
          img.setDepth(Math.floor(img.y));

          // Para top-down, colisão costuma ser só na base do sprite.
          const body = img.body as Phaser.Physics.Arcade.StaticBody;
          const w = Math.max(10, Math.min(24, img.width));
          const h = Math.max(8, Math.min(16, img.height));
          body.setSize(w, h);
          body.setOffset((img.width - w) / 2, img.height - h);

          propBodies.add(img);
        }
      };

      spawnProp('prop_chest', 'prop-chest', { x: 0.5, y: 1 });
      spawnProp('prop_fence', 'prop-fence', { x: 0.5, y: 1 });
      spawnProp('prop_tree_maple', 'prop-maple-tree', { x: 0.5, y: 1 });

      this.physics.add.collider(this.player, propBodies);

    // NPCs (simples): apenas andar aleatório + colisão com o mundo.
      for (const obj of filterObjectsByType(objects, 'npc_chicken')) {
        const point = obj.point ? new Phaser.Math.Vector2(obj.x, obj.y) : objectToWorldPoint(obj);
        if (!point) continue;

        const npc = new WanderNpc({
          scene: this,
          x: point.x,
          y: point.y,
          texture: 'npc-chicken',
          frame: 0,
          speed: 32,
          changeDirMs: 800
        });

        npc.setDepth(Math.floor(npc.y));
        npc.anims.play('npc-chicken-walk', true);

        this.physics.add.collider(npc, collisionLayer);
        this.physics.add.collider(npc, propBodies);
        this.physics.add.collider(npc, this.player);
        this.npcs.push(npc);
      }

      this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
      this.cameras.main.startFollow(this.player, true);
      this.cameras.main.roundPixels = true;

      if (this.debugText) {
        const layerNames = map.layers.map((l: Phaser.Tilemaps.LayerData) => l.name).join(', ') || '(none)';
        this.debugText.setText(
          [
            `layers: ${layerNames}`,
            `spawn: ${Math.round(spawnX)},${Math.round(spawnY)}`,
            `player: ${Math.round(this.player.x)},${Math.round(this.player.y)}`,
            `npcs: ${this.npcs.length}`
          ].join('\n')
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      // Sempre loga no console para quem estiver com DevTools aberto.
      // E também mostra na tela (DEV) para facilitar o diagnóstico.
      // eslint-disable-next-line no-console
      console.error(err);
      if (this.debugText) this.debugText.setText(`ERROR in create():\n${message}`);
    }
  }

  update(time: number): void {
    if (!this.player) return;

    this.player.update();

    if (this.debugText) {
      // Mantém a 3ª linha (player coords) atualizada.
      const lines = this.debugText.text.split('\n');
      lines[2] = `player: ${Math.round(this.player.x)},${Math.round(this.player.y)}`;
      this.debugText.setText(lines.join('\n'));
    }

    for (const npc of this.npcs) npc.update(time);
  }
}
