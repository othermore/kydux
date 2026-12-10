# Light and traps

In these passages there are holes that open and close in the floor. You can look whether a hole is open or closed: `hole.open` is `True` while it is open, and `hole.closed` while it is closed. A `while` with a wait under it makes your wizard wait at the edge until the hole is closed, before crossing.

```python
while hole.open:
    wizard.wait()
```
