# Las dos coordenadas

El hechizo *kirra*, lanzado con `wizard.cast("kirra")`, ilumina la habitación oscura en la que estás, para poder encontrar lo que hay allí. Además, una posición guarda dos números, sus atributos `x` e `y`, y los pasos de una casilla a otra son la diferencia de esos números.

```python try
casilla = wizard.position
print(casilla.x)
print(casilla.y)
```
