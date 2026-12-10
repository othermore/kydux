# Un si dentro del bucle

Un `if` puede ir dentro de un `for`: el `if` va metido cuatro espacios, como cada línea del bucle, y sus propias líneas van metidas ocho. Así el programa mira cada elemento y hace algo solo con los que elige.

```python try
nombres = ["Teku", "Nuri", "Bimo"]
for nombre in nombres:
    if nombre == "Bimo":
        print(nombre, "es un gato")
```
