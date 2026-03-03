.PHONY: dev down logs shell install lint format build test

dev:
	docker compose up --build

down:
	docker compose down

logs:
	docker compose logs -f --tail=200

shell:
	docker compose run --rm web sh

install:
	docker compose run --rm web npm ci

lint:
	docker compose run --rm web npm run lint

format:
	docker compose run --rm web npm run format

build:
	docker compose run --rm web npm run build

test:
	docker compose run --rm web npm run test
