# Fórmulas

MaximUs entrega YTW y duration **ya calculados**, y no expone precio de mercado, Z-spread ni convexidad. Por eso el modelo trabaja a la par.

## DV01 (a la par)

```txt
DV01 por 100 de nominal = Duration modificada * (100 / 100) * 0.0001
```

## Nominal propuesto (DV01-neutral)

```txt
DV01 cartera        = DV01_actual * Nominal_actual / 100
Nominal propuesto   = DV01 cartera / DV01_propuesto * 100
```

Iguala el riesgo de tasa de la posición propuesta al de la actual.

## Ingreso anual

```txt
Ingreso = Cupón * Nominal / 100
```

## Pickup de YTW

```txt
Pickup (bps) = (YTW_propuesto - YTW_actual) * 100
```
(YTW viene en %, por eso se multiplica por 100 para pasar a bps.)

## Retorno por escenario de tasa (1 año)

```txt
Retorno aprox. = (YTW / 100) - Duration modificada * Delta Yield
```

Sin término de convexidad (no disponible en MaximUs).
