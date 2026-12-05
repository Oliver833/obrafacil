# Project memory

## Product intent & audience

- App usa conceito de "bairros conhecidos" como unidade de localização (seletor de bairro no header da home); usuário provavelmente no Brasil (conteúdo em pt-BR).
- Serviço de localização em tempo real (GPS) implementado: detecta posição do usuário, casa com o bairro conhecido mais próximo e mantém atualização contínua.

## Brand personality & voice

- Copy em português, tom amigável e claro; mensagens de status explicativas ("Buscando sua localização…", "Localização em tempo real ativa" com precisão em metros).

## Visual design & UX direction

- Header da home mostra bairro ativo com indicador de GPS quando rastreamento ativo.
- Seletor de bairro tem opção "Usar minha localização" no topo, com estados: buscando (spinner), ativo (precisão em m), erro (explicação + fallback manual).
- Erros de GPS/permissão não bloqueiam a escolha manual de bairros.
- Tema baseado em tokens de cor verificados no código (design system com tokens).

## Decisions, constraints & rationale

- Framework: Next.js; store dedicado para estado de localização GPS (tracking ao vivo) separado da escolha manual.
- GPS exige contexto seguro (https ou localhost) e consentimento do usuário; fallback manual sempre disponível.
- Matching de GPS feito por proximidade ao bairro conhecido mais próximo, não por endereço exato.

## Open questions & assumptions

- Quais bairros são cobertos e como são definidos (lista fixa?) ainda não está claro.
- Comportamento desejado quando o usuário se move para fora da área dos bairros conhecidos está indefinido.
- Assume-se que a precisão em metros é informação útil para o usuário final.