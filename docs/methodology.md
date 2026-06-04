# Metodología de recomendación

Cada bono candidato se compara con la posición actual y se puntúa de 0 a 100.

```txt
Score total =
  Pickup de YTW        * peso yield
+ Calidad crediticia   * peso credit
+ Ajuste de duration   * peso duration
+ Visión LATAM         * peso latam
+ Diversificación      * peso diversification
+ Liquidez             * peso liquidity
```

El score se normaliza por la suma de pesos activos. Los pesos se ajustan en el panel central.

## Criterios

- **Pickup de YTW**: favorece diferencial de yield-to-worst positivo (en bps).
- **Calidad crediticia**: convierte el rating derivado (AAA…CCC, NR) a una escala ordinal.
- **Ajuste de duration**: premia igualar, extender o acortar según la estrategia elegida.
- **Visión LATAM ConsultUs**: premia entrar a un BUY; penaliza salir hacia OTROS/NR.
- **Diversificación**: penaliza mismo emisor / sector / país.
- **Liquidez**: premia mayor monto en circulación y denominación mínima chica.

> Todos los criterios usan exclusivamente campos disponibles en la base de MaximUs. No hay spread ni convexidad porque la plataforma no los expone.
