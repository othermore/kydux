# Light and traps

In these passages there are holes that open in the floor, closed for a few ticks and open for as many, again and again. The hole knows how it is: `hole.open` is `True` while it is open, and `hole.closed` while the floor covers it. A `while` with a wait under it waits at the edge, and when the loop ends the step can be taken.

```python
while hole.open:
    wizard.wait()
```
