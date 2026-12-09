# Menor o mayor

`<` pregunta si un número es menor que otro, y `>` si es mayor. Una `x` menor está más a la izquierda, y una `y` menor está más arriba. Un movimiento nunca da pasos bajo cero, así que los pasos son el número mayor menos el menor, y un `if` con su `else` elige el lado.

```python try
mi_x = 9
escoba_x = 6
if escoba_x < mi_x:
    print("izquierda", mi_x - escoba_x)
else:
    print("derecha", escoba_x - mi_x)
```
