import Phaser from 'phaser';

export type PlayerInput = {
  up: Phaser.Input.Keyboard.Key;
  down: Phaser.Input.Keyboard.Key;
  left: Phaser.Input.Keyboard.Key;
  right: Phaser.Input.Keyboard.Key;
};

export class Player extends Phaser.Physics.Arcade.Sprite {
  private readonly controls: PlayerInput;

  private readonly speed = 110;

  private facing: 'down' | 'up' | 'side' = 'down';
  private facingFlipX = false;

  constructor(params: {
    scene: Phaser.Scene;
    x: number;
    y: number;
    texture: string;
    frame?: number;
    input: PlayerInput;
  }) {
    const { scene, x, y, texture, frame } = params;
    super(scene, x, y, texture, frame);

    this.controls = params.input;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setOrigin(0.5, 0.5);
    this.setCollideWorldBounds(true);

    // Ajuste fino para colisão: menor que o sprite 32x32, para parecer natural.
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(16, 18, true);
  }

  update(): void {
    this.setDepth(Math.floor(this.y));

    const dx = (this.controls.right.isDown ? 1 : 0) - (this.controls.left.isDown ? 1 : 0);
    const dy = (this.controls.down.isDown ? 1 : 0) - (this.controls.up.isDown ? 1 : 0);

    const v = new Phaser.Math.Vector2(dx, dy);
    if (v.lengthSq() > 0) {
      v.normalize().scale(this.speed);
      this.setVelocity(v.x, v.y);

      // Determina direção predominante (top-down).
      if (Math.abs(v.x) > Math.abs(v.y)) {
        this.facing = 'side';
        this.facingFlipX = v.x < 0;
      } else {
        this.facing = v.y < 0 ? 'up' : 'down';
        this.facingFlipX = false;
      }

      this.applyFacing();
      this.anims.play(`player-walk-${this.facing}`, true);
    } else {
      this.setVelocity(0, 0);

      this.applyFacing();
      this.anims.play(`player-idle-${this.facing}`, true);
    }
  }

  private applyFacing(): void {
    // Spritesheet só tem uma direção lateral; reutiliza com flip para o outro lado.
    if (this.facing === 'side') {
      this.setFlipX(this.facingFlipX);
    } else {
      this.setFlipX(false);
    }
  }
}
