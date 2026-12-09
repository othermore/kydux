# Nacer completo

`__init__`, con dos guiones bajos a cada lado, es un método que la clase ejecuta ella sola cada vez que se hace un objeto. Su primer argumento es siempre `self`, el objeto que está naciendo, y lo que se guarda en `self.` se queda en el objeto. Los datos van entre los paréntesis de la clase cuando se hace el objeto.

```python try
class Crow:
    def __init__(self, name, color):
        self.name = name
        self.color = color

vesso = Crow("Vesso", "black")
dalu = Crow("Dalu", "white")
print(vesso.name, vesso.color)
print(dalu.name, dalu.color)
```
