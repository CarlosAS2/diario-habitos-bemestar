# 🌈 Equilíbrio 3º Ano — Diário de Hábitos e Bem-Estar (Sou Carlos Antônio e fiz o site sozinho).

Microaplicativo web interativo desenvolvido em **HTML5, CSS3 e JavaScript puro** para a disciplina de **Informática Aplicada a Web** — 3º Ano Técnico em Informática — IF Sertão Paraibano (Campus Cajazeiras).

## 🎯 Problema Orientador
> *Como equilibrar estudos, sono, hidratação e exercício na reta final?*

## ✨ Funcionalidades
- **Lançamento diário** de estudos (h), sono (h), hidratação (L), exercício (min), humor e resumo do dia.
- **Contagem de sequência (streak)** atual e recorde usando `Date` local (sem bug de GMT-3).
- **Média semanal (últimos 7 dias)** com calendário de constância, barras `<progress>`, melhor/pior dia e diagnóstico automático.
- **Busca em tempo real** (`input` + `Esc` via `keydown`) e **filtro por humor/destaques**.
- **Delegação de eventos + `event.stopPropagation()`** real ao excluir/destacar sem disparar a expansão do card.
- **Tema claro e tema escuro** persistido no `localStorage`, assim como registros, filtros e metas personalizadas.
- **Proteção contra XSS** com escape de HTML nos campos digitados.
