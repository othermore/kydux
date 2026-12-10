# True or false

`dask.facing` is an attribute that tells where Dask is looking, written as a string: `"up"`, `"down"`, `"left"` or `"right"`. You can compare two values with `==`, and the answer will be `True` or `False`. A piece of code that gives a value, like that one, is called an expression.

```python try
print(dask.facing)
print(dask.facing == "up")
```
