# Smaller or greater

`<` asks whether a number is smaller than another, and `>` whether it is greater. A smaller `x` is further to the left, and a smaller `y` is higher up. A move never takes a number below zero, so the steps are the greater number minus the smaller, and an `if` with its `else` chooses the side.

```python try
my_x = 9
broom_x = 6
if broom_x < my_x:
    print("left", my_x - broom_x)
else:
    print("right", broom_x - my_x)
```
