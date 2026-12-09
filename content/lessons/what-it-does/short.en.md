# What it does

A method is written with `def` inside the class, moved in under it, and its first argument is `self`, the object that receives the order. It is used with the dot, and what stands before the dot is what Python puts in `self`, so between the parentheses go only the other arguments.

```python try
class Crow:
    def __init__(self, name):
        self.name = name
        self.caws = 0

    def caw(self, times):
        for i in range(times):
            print("Craaak!")
        self.caws = self.caws + times
        print("(and that makes", self.caws, "caws)")

vesso = Crow("Vesso")
vesso.caw(3)
vesso.caw(2)
```
