# Counting with variables

Variables can be used to count, exactly like a number. For example, if something was five steps away and you have already taken some, which you kept in `steps`, then with `5 - steps` you see the steps you still need to get there. You can keep that in a variable of its own, or write it straight inside a move's parentheses.

```python try
eldras_key = wizard.find_nearest("key")
steps = eldras_key.distance_to(wizard)
print(5 - steps)
```
