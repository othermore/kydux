# An if inside the loop

An `if` can go inside a `for`: the `if` is moved in four spaces, like every line of the loop, and its own lines are moved in eight. So the program looks at each element and does something only with the ones it chooses.

```python try
names = ["Teku", "Nuri", "Bimo"]
for name in names:
    if name == "Bimo":
        print(name, "is a cat")
```
