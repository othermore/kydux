# Un tipo de cosa

Una clase describe un tipo de cosa: se escribe con `class`, un nombre con mayúscula y dos puntos. Si queremos dejar la clase vacía, podemos poner `pass` debajo. La clase es como el molde de unas galletas, y los objetos son las galletas que salen de él. Un objeto se crea con el nombre de la clase y paréntesis, y se guarda en una variable. Para que tu clase sea un Familiar, debes poner `(Familiar)` justo después del nombre de la clase. Tras crear el objeto de un familiar, hace falta usar el hechizo *minka* para llamarlo al círculo, y hay que pasarle el objeto como segundo argumento de `cast`.

```python
class Crow(Familiar):
    pass
vesso = Crow()
wizard.cast("minka", vesso)
```
