# Dar cosas

Para buscar algo que llevas, usas `wizard.find_item("book")`: devuelve la cosa de ese tipo que lleva tu {mago|maga}, y la guardamos en una variable como antes. Con esa variable entre sus paréntesis, `wizard.give` se la entrega a quien esté justo a tu lado.

```python
libro_de_eldra = wizard.find_item("book")
wizard.give(libro_de_eldra)
```
