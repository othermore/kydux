# Finding things

Some methods give you something back, a value. `wizard.find_nearest("book")` gives back the nearest book, and we keep it in a variable with the name you choose. What was found is an object, and it has its own methods. For example, `reveal` makes it glow, so that it is seen wherever it lies.

```python
treasure = wizard.find_nearest("book")
treasure.reveal()
```
