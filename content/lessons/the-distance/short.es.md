# A qué distancia

Un objeto puede decir cuántos pasos hay entre él y tu {mago|maga}: ese es su método `distance_to`. Guarda ese número en otra variable y podrás usarlo como argumento de un movimiento. Para ver cuánto es, `print` lo escribe bajo el editor.

```python try
llave_de_eldra = wizard.find_nearest("key")
pasos = llave_de_eldra.distance_to(wizard)
print(pasos)
```
