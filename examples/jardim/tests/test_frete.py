from src.frete import frete


def test_frete_leve():
    assert frete(2, "sudeste") == 12.0


def test_frete_pesado_norte():
    assert frete(20, "norte") > 30
