# Las dos coordenadas

El hechizo *kirra*, lanzado con `wizard.cast("kirra")`, ilumina la habitación oscura en la que estás, para poder encontrar lo que hay allí. Además, la posición tiene dos números, sus atributos `x` e `y`. Los pasos de una casilla a otra se calculan restando esos números.

```python try
casilla = wizard.position
print(casilla.x)
print(casilla.y)
```
