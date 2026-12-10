# Verdadero o falso

`dask.facing` es un atributo que dice hacia dónde mira Dask, escrito como una cadena: `"up"`, `"down"`, `"left"` o `"right"`. Puedes comparar dos valores usando `==`, y la respuesta será `True` o `False`. Un trozo de código que da un valor así se llama expresión.

```python try
print(dask.facing)
print(dask.facing == "up")
```
