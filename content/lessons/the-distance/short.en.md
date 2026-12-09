# How far

An object can say how many steps there are between it and your wizard: that is its method `distance_to`. Keep that number in another variable, and you can use it as a move's argument. To see how much it is, `print` writes it under the editor.

```python try
eldras_key = wizard.find_nearest("key")
steps = eldras_key.distance_to(wizard)
print(steps)
```
