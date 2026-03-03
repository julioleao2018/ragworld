# ragworld (MVP 1)

Base jogável mínima: mapa + colisão + player (WASD) em Phaser 3 com Vite + TypeScript.

## Rodando via Docker

- `make dev` (sobe o Vite no container e expõe em http://localhost:5173)
- `make down`
- `make logs`
- `make shell`

## Estrutura

- `src/scenes`: cenas do Phaser
- `src/entities`: entidades (Player, NPCs futuros)
- `src/assets`: assets empacotados pelo Vite (PNG, etc)
- `src/maps`: tilemaps JSON exportados do Tiled

## Docs

- Lore inicial: [docs/lore.md](docs/lore.md)
- Catálogo de assets: [docs/assets.md](docs/assets.md)
