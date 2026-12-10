# What it knows

An attribute is what an object knows about itself. It is written just as it is read: the object, a dot, the attribute's name, `=` and the value. A first-year's familiar has only two attributes: `name`, one single word, and `color`, one of the natural colours of that animal.

```python
class Crow:
    pass

vesso = Crow()
vesso.name = "Vesso"
vesso.color = "black"
print(vesso.name, vesso.color)
```
