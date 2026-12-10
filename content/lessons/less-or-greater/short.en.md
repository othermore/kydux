# Smaller or greater

`<` checks whether a number is smaller than another, and `>` whether it is greater. A smaller `x` is further to the left, and a smaller `y` is higher up. We cannot take negative steps, so we have to see which number is greater before subtracting them, and decide the direction of the move with an `if` and its `else`.

```python try
my_x = 9
broom_x = 6
if broom_x < my_x:
    print("left", my_x - broom_x)
else:
    print("right", broom_x - my_x)
```
