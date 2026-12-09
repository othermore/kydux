# Mientras

Un `for` es adecuado cuando sabes cuántas veces. Cuando no lo sabes (nadie sabe por cuántos ticks mirará Dask hacia aquí), hay otro bucle. `while` repite sus líneas mientras su expresión se mantenga verdadera, y el programa continúa cuando se vuelve falsa.

```python
while dask.facing == "right":
    wizard.wait()
```
