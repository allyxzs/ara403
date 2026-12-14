"""Cálculo de frete por peso e região."""


def frete(peso_kg, regiao):
    if peso_kg <= 0:
        raise ValueError("peso deve ser positivo")
    base = 12.0
    if peso_kg > 10:
        base += (peso_kg - 10) * 1.8
    elif peso_kg > 5:
        base += (peso_kg - 5) * 1.2
    if regiao in ("norte", "nordeste"):
        base *= 1.35
    elif regiao == "sul":
        base *= 1.1
    return round(base, 2)
