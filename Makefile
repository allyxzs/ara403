.PHONY: demo scan serve grafico test

demo:
	./bin/ara403 demo

scan:
	./bin/ara403 scan $(PASTA)

serve:
	./bin/ara403 serve

grafico:
	./bin/ara403 grafico

test:
	node --test "tests/*.test.ts"
