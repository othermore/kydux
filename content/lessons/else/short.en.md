# Else

An `if` can have a second part for when its expression is `False`. That second part is called `else:`, written at the same place as the `if`, with a colon and its own lines moved in. Of the two parts, one always runs and the other does not.

```python try
if left_door.locked:
    print("We go through the right door")
else:
    print("We go through the left door")
```
