# Lo que hace

Un método se escribe con `def` dentro de la clase, metido hacia dentro, y su primer argumento es `self`, el objeto que recibe la orden. Se usa con el punto. Lo que va antes del punto es lo que Python pone en `self`, así que entre los paréntesis solo van los demás argumentos.

```python try
class Crow:
    def __init__(self, name):
        self.name = name
        self.caws = 0

    def caw(self, times):
        for i in range(times):
            print("¡Grraaak!")
        self.caws = self.caws + times
        print("(y con eso van", self.caws, "graznidos)")

vesso = Crow("Vesso")
vesso.caw(3)
vesso.caw(2)
```
