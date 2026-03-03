import Phaser from 'phaser';

export type WanderNpcParams = {
  scene: Phaser.Scene;
  x: number;
  y: number;
  texture: string;
  frame?: string | number;
  speed?: number;
  changeDirMs?: number;
};

export class WanderNpc extends Phaser.Physics.Arcade.Sprite {
  private readonly speed: number;
  private readonly changeDirMs: number;

  private nextChangeAt = 0;
  private dir = new Phaser.Math.Vector2(0, 0);

  constructor(params: WanderNpcParams) {
    super(params.scene, params.x, params.y, params.texture, params.frame);

    this.speed = params.speed ?? 35;
    this.changeDirMs = params.changeDirMs ?? 900;

    params.scene.add.existing(this);
    params.scene.physics.add.existing(this);

    this.setOrigin(0.5, 1);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setCollideWorldBounds(true);

    // Corpo menor para colisão mais natural (sprite pode ter sombra/transparência).
    body.setSize(Math.min(16, this.width), Math.min(10, this.height), true);
  }

  update(time: number): void {
    this.setDepth(Math.floor(this.y));

    if (time >= this.nextChangeAt) {
      this.pickNewDirection(time);
    }

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(this.dir.x * this.speed, this.dir.y * this.speed);
  }

  private pickNewDirection(time: number): void {
    // 70% chance de se mover, 30% de ficar parado.
    const move = Math.random() < 0.7;
    if (!move) {
      this.dir.set(0, 0);
      this.nextChangeAt = time + this.changeDirMs;
      return;
    }

    // Escolhe uma direção cardinal aleatória.
    const roll = Phaser.Math.Between(0, 3);
    if (roll === 0) this.dir.set(1, 0);
    if (roll === 1) this.dir.set(-1, 0);
    if (roll === 2) this.dir.set(0, 1);
    if (roll === 3) this.dir.set(0, -1);

    this.nextChangeAt = time + Phaser.Math.Between(this.changeDirMs - 250, this.changeDirMs + 250);
  }
}
