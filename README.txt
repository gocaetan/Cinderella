# Cinderella Quest — base inicial

## Como abrir
1. Extrai o ZIP.
2. Abre a pasta no VS Code.
3. Para testar o layout, abre `index.html` no navegador.
4. Para testar GPS no telemóvel, publica a pasta num alojamento HTTPS (por exemplo, GitHub Pages ou Netlify). A geolocalização exige contexto seguro (HTTPS, ou localhost).

## Antes de usar
- Substitui os `lat: null` e `lng: null` no `script.js` pelas coordenadas de cada etapa.
- Coloca as fotografias na pasta `images/` com os nomes já definidos no código.
- Ajusta o `radius` de cada capítulo (em metros). Começa por 80–120 m e testa no local.
- Faz testes com o teu próprio telemóvel antes do dia.

## Obter coordenadas
No Google Maps, mantém pressionado o ponto pretendido para colocar um marcador. Copia a latitude e longitude apresentadas e coloca-as no `script.js`.

## Notas importantes
- Esta é uma base de protótipo. A localização é pedida ao navegador e pode falhar por permissões, sinal GPS ou definições de poupança de bateria.
- O `localStorage` guarda o progresso no mesmo navegador/dispositivo. Se ela abrir noutro navegador ou limpar os dados, o progresso não acompanha.
- Como não há backend, as coordenadas e o código-fonte podem ser inspecionados por alguém com conhecimentos técnicos. É suficiente para uma surpresa informal, não para segurança forte.
- A página final aparece automaticamente depois de desbloquear o último capítulo e carregar em Continuar.
