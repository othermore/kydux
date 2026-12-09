# Born complete

`__init__`, with two underscores on each side, is a method the class runs by itself each time an object is made. Its first argument is always `self`, the object that is being born, and what is kept in `self.` stays in the object. The data go between the class's parentheses when the object is made.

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
