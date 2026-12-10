# Luz y trampas

En estos pasadizos hay agujeros que se abren y se cierran en el suelo. Puedes mirar si un agujero está abierto o cerrado: `hole.open` es `True` mientras está abierto, y `hole.closed` mientras está cerrado. Un `while` con una espera debajo hace que tu {mago|maga} espere en el borde a que el agujero esté cerrado, antes de cruzar.

```python
while hole.open:
    wizard.wait()
```
