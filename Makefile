.PHONY: api web test lint

api:
	cd apps/api && HTTP_ADDR=:8000 go run ./cmd/api

web:
	cd apps/web && npm start -- --port 3000 --proxy-config proxy.conf.json

test:
	cd apps/api && go test ./...

lint:
	cd apps/api && gofmt -w $$(find . -name '*.go' -type f)

