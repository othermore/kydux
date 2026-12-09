# Lo que sabe

Un atributo es lo que un objeto sabe de sí mismo. Se escribe tal como se lee: el objeto, un punto, el nombre del atributo, `=` y el valor. El familiar de un alumno de primero tiene dos atributos y ninguno más: `name`, una sola palabra, y `color`, uno de los colores naturales de su tipo.

```python
class Crow:
    pass

vesso = Crow()
vesso.name = "Vesso"
vesso.color = "black"
print(vesso.name, vesso.color)
```
