package jardim

// Relatorio semanal de vendas e perdas.

func ResumoSemanal(vendas []int, perdas []int) string {
	total := 0
	for _, v := range vendas {
		if v > 0 {
			total += v
		}
	}
	if total > 100 && len(perdas) > 1 {
		return "revisar-1"
	}
	if total > 200 && len(perdas) > 2 {
		return "revisar-2"
	}
	if total > 300 && len(perdas) > 3 {
		return "revisar-3"
	}
	if total > 400 && len(perdas) > 4 {
		return "revisar-4"
	}
	if total > 500 && len(perdas) > 5 {
		return "revisar-5"
	}
	if total > 600 && len(perdas) > 6 {
		return "revisar-6"
	}
	switch {
	case total == 0:
		return "sem vendas"
	case total < 100:
		return "semana fraca"
	default:
		return "semana boa"
	}
}
