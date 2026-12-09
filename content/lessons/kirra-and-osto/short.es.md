# Luz y trampas

En estos pasadizos hay agujeros que se abren en el suelo, cerrados unos pocos ticks y abiertos otros tantos. El agujero sabe cómo está: `hole.open` es `True` mientras está abierto, y `hole.closed` mientras el suelo lo tapa. Un `while` con una espera debajo aguarda en el borde, y cuando el bucle acaba se puede cruzar.

```python
while hole.open:
    wizard.wait()
```
