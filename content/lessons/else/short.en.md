# Else

An `if` can have a second part for when its expression is `False`: `else:`, written at the same place as its `if`, with its colon and its own lines moved in. Of the two parts, one always runs and never both.

```python try
if left_door.locked:
    print("We go through the right door")
else:
    print("We go through the left door")
```
