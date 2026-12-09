# Giving things

To look for something you carry, you use `wizard.find_item("book")`: it gives back the thing of that kind your wizard carries, and we keep it in a variable as before. With that variable between its parentheses, `wizard.give` hands it to whoever stands right beside you.

```python
eldras_book = wizard.find_item("book")
wizard.give(eldras_book)
```
