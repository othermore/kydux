# Contar con variables

Las variables se pueden usar para contar, exactamente igual que un número. Por ejemplo, si algo estaba a cinco pasos y ya has dado algunos, que has guardado en `pasos`, entonces con `5 - pasos` ves los pasos que te faltan para llegar. Puedes guardarlo en su propia variable, o escribirlo directamente en los paréntesis de un movimiento.

```python try
llave_de_eldra = wizard.find_nearest("key")
pasos = llave_de_eldra.distance_to(wizard)
print(5 - pasos)
```
