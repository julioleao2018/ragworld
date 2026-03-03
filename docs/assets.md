# Assets — inventário atual

Este projeto mantém os PNGs originais em `assets/` e copia os que serão usados no jogo para `src/assets/`.

## Pastas em `src/assets/`

- `tiles/`: tilesets 16x16 (tilemap)
  - `tileset.png` (copiado de `assets/Tileset/Tileset Spring.png`)
- `characters/`: personagens 32x32
  - `walk.png` (spritesheet 32x32)
  - `idle.png` (spritesheet 32x32)
- `objects/`: props estáticos (casas, cercas, baú, árvores, interior, estradas, crops)
- `animals/`: sprites de animais (galinhas e vacas)

## Convenções sugeridas (para escalar sem virar caos)

- Spritesheets: `kebab-case` e metadados de frame documentados (ex.: 32x32)
- Tilesets: sempre 16x16, sem margin/spacing, PNG com transparência
- Tiled:
  - tileset name: `tileset`
  - layers: `ground` e `collision`

## Próximos usos (sem implementar ainda)

- `objects/chest.png`: primeiro "interagível" (apenas prompt/colisão, sem inventário)
- `objects/Fence's copiar.png`: obstáculos e delimitação de fazenda
- `animals/*.png`: NPCs simples (idle + wandering)
