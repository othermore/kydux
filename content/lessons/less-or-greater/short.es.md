# Menor o mayor

`<` comprueba si un número es menor que otro, y `>` si es mayor. Una `x` menor está más a la izquierda, y una `y` menor está más arriba. No podemos dar pasos negativos, así que tenemos que ver qué número es mayor antes de restarlos, y decidir la dirección del movimiento con un `if` con su `else`.

```python try
mi_x = 9
escoba_x = 6
if escoba_x < mi_x:
    print("izquierda", mi_x - escoba_x)
else:
    print("derecha", escoba_x - mi_x)
```
