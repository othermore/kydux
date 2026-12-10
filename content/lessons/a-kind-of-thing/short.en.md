# A kind of thing

A class describes a kind of thing: it is written with `class`, a name with a capital letter and a colon. If we want to leave the class empty, we can put `pass` under it. The class is like a biscuit mould, and the objects are the biscuits that come out of it. An object is created with the class's name and parentheses, and kept in a variable. For your class to be a Familiar, you must put `(Familiar)` right after the class's name. After creating a familiar's object, the spell *minka* is needed to call it into the circle, and the object has to be passed to it as `cast`'s second argument.

```python
class Crow(Familiar):
    pass
vesso = Crow()
wizard.cast("minka", vesso)
```
